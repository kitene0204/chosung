import * as pdfjsLib from 'pdfjs-dist';
// Import worker directly via Vite's bundled worker URL
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

if (typeof window !== 'undefined') {
  pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker || `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;
}

/**
 * Convert a File object to Base64 string
 */
export async function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const res = reader.result as string;
      // remove data:*/*;base64, prefix
      const base64 = res.includes(',') ? res.split(',')[1] : res;
      resolve(base64);
    };
    reader.onerror = (e) => reject(e);
    reader.readAsDataURL(file);
  });
}

/**
 * Extract plain text from a PDF file using pdfjs-dist
 */
export async function extractTextFromPDF(file: File): Promise<string> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = pdfjsLib.getDocument({
      data: arrayBuffer,
      cMapUrl: `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/cmaps/`,
      cMapPacked: true,
    });

    const pdf = await loadingTask.promise;
    let fullText = '';

    const maxPages = Math.min(pdf.numPages, 20); // Extract up to 20 pages
    for (let pageNum = 1; pageNum <= maxPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((item: any) => item.str || '')
        .join(' ');

      if (pageText.trim()) {
        fullText += `\n[${pageNum}페이지]\n` + pageText + '\n';
      }
    }

    return fullText.trim();
  } catch (err: any) {
    console.warn('Local PDF extraction warning:', err);
    throw err;
  }
}

/**
 * Universal file text extractor supporting PDF, TXT, MD, JSON, CSV
 */
export async function extractTextFromFile(file: File): Promise<{ text: string; base64?: string; isPdf?: boolean }> {
  const fileName = file.name.toLowerCase();
  const isPdf = fileName.endsWith('.pdf') || file.type === 'application/pdf';

  if (isPdf) {
    try {
      const text = await extractTextFromPDF(file);
      if (text && text.trim().length > 10) {
        return { text: text.trim(), isPdf: true };
      }
    } catch (e) {
      console.warn('PDF.js parse failed, falling back to Gemini native PDF upload...', e);
    }

    // Fallback: Return base64 for direct multimodal Gemini analysis
    const base64 = await fileToBase64(file);
    return {
      text: `[PDF 문서 첨부: ${file.name}] (Gemini AI가 PDF 원본 문서를 직접 분석합니다)`,
      base64,
      isPdf: true,
    };
  }

  // Plain text / markdown / json / csv
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        resolve({ text: content, isPdf: false });
      } else {
        reject(new Error('파일이 비어있습니다.'));
      }
    };
    reader.onerror = () => reject(new Error('파일을 읽지 못했습니다.'));
    reader.readAsText(file, 'UTF-8');
  });
}
