import * as pdfjsLib from 'pdfjs-dist';

// Configure pdfjs worker to use cdn for reliable bundle-free execution in Vite
if (typeof window !== 'undefined') {
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version || '3.11.174'}/pdf.worker.min.js`;
}

/**
 * Extract plain text from a PDF file using pdfjs-dist
 */
export async function extractTextFromPDF(file: File): Promise<string> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = pdfjsLib.getDocument({
      data: arrayBuffer,
      cMapUrl: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/cmaps/',
      cMapPacked: true,
    });

    const pdf = await loadingTask.promise;
    let fullText = '';

    const maxPages = Math.min(pdf.numPages, 15); // Extract up to first 15 pages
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

    if (!fullText.trim()) {
      throw new Error('PDF에서 텍스트를 추출할 수 없습니다. (스캔된 이미지 전용 PDF일 수 있습니다)');
    }

    return fullText.trim();
  } catch (err: any) {
    console.error('PDF extraction failed:', err);
    throw new Error(err.message || 'PDF 파일을 읽는 중 오류가 발생했습니다.');
  }
}

/**
 * Universal file text extractor supporting PDF, TXT, MD, JSON, CSV
 */
export async function extractTextFromFile(file: File): Promise<string> {
  const fileName = file.name.toLowerCase();

  if (fileName.endsWith('.pdf') || file.type === 'application/pdf') {
    return await extractTextFromPDF(file);
  }

  // Plain text / markdown / json / csv
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        resolve(content);
      } else {
        reject(new Error('파일이 비어있습니다.'));
      }
    };
    reader.onerror = () => reject(new Error('파일을 읽지 못했습니다.'));
    reader.readAsText(file, 'UTF-8');
  });
}
