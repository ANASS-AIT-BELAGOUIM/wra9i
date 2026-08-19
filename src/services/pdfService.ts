import * as Print from 'expo-print';
import * as FileSystem from 'expo-file-system';
import { Platform } from 'react-native';

export type ScannedPage = {
  id: string;
  uri: string;
  filterMode: 'auto' | 'document' | 'bw' | 'original';
  rotation: number;
  width?: number;
  height?: number;
};

/**
 * Generates a clean, multipage PDF from an array of scanned image pages.
 * 100% local, no internet connection or backend required.
 */
export async function generatePdfFromPages(
  pages: ScannedPage[],
  documentTitle = 'Document_Scanne',
): Promise<{ uri: string; name: string }> {
  if (pages.length === 0) {
    throw new Error('Aucune page à inclure dans le PDF.');
  }

  // Build clean HTML template with each page as an A4 print sheet
  const pagesHtml = pages
    .map((page, index) => {
      let filterCss = '';
      if (page.filterMode === 'auto') {
        filterCss = 'contrast(1.2) brightness(1.05) saturate(1.1);';
      } else if (page.filterMode === 'document') {
        filterCss = 'contrast(1.35) brightness(1.1) saturate(1.25);';
      } else if (page.filterMode === 'bw') {
        filterCss = 'grayscale(1) contrast(1.7) brightness(1.15);';
      }

      return `
        <div class="page-container ${index > 0 ? 'page-break' : ''}">
          <img 
            src="${page.uri}" 
            style="width: 100%; height: 100%; object-fit: contain; transform: rotate(${page.rotation}deg); filter: ${filterCss}" 
            alt="Page ${index + 1}"
          />
        </div>
      `;
    })
    .join('\n');

  const htmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>${documentTitle}</title>
        <style>
          @page {
            size: A4 portrait;
            margin: 0;
          }
          * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
          }
          body {
            background-color: #ffffff;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          }
          .page-container {
            width: 100vw;
            height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            background-color: #ffffff;
            overflow: hidden;
            padding: 8mm;
          }
          .page-break {
            page-break-before: always;
            break-before: page;
          }
        </style>
      </head>
      <body>
        ${pagesHtml}
      </body>
    </html>
  `;

  const timestamp = Date.now();
  const fileName = `${documentTitle.replace(/\s+/g, '_')}_${timestamp}.pdf`;

  if (Platform.OS === 'web') {
    // Return first page uri on web as fallback
    return {
      uri: pages[0].uri,
      name: fileName,
    };
  }

  const { uri } = await Print.printToFileAsync({
    html: htmlContent,
    base64: false,
  });

  return {
    uri,
    name: fileName,
  };
}
