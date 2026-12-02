import path from 'path';
import crypto from 'crypto';
import * as XLSX from 'xlsx';
import mammoth from 'mammoth';
import { extractText as extractPdfText } from 'unpdf';
import type { ParsedFileResult, TablePreview } from '../src/types/story.ts';
import { extractPdfTextWithGemini } from './gemini.ts';

const ALLOWED_EXTENSIONS = new Set([
  '.xlsx',
  '.xls',
  '.csv',
  '.tsv',
  '.pdf',
  '.docx',
  '.txt',
  '.md',
  '.json',
]);

export function isSupportedFile(fileName: string): boolean {
  const ext = path.extname(fileName).toLowerCase();
  return ALLOWED_EXTENSIONS.has(ext);
}

export async function parseUploadedFile(
  buffer: Buffer,
  originalName: string
): Promise<ParsedFileResult> {
  const safeName = path.basename(originalName).replace(/[^\w.\- ()]/g, '_');
  const ext = path.extname(safeName).toLowerCase();

  if (!ALLOWED_EXTENSIONS.has(ext)) {
    throw new Error(
      `Unsupported file format "${ext}". Supported formats: .xlsx, .xls, .csv, .tsv, .pdf, .docx, .txt, .md, .json.`
    );
  }

  const id = crypto.randomUUID();

  if (ext === '.xlsx' || ext === '.xls' || ext === '.csv' || ext === '.tsv') {
    const workbook = XLSX.read(buffer, { type: 'buffer' });
    const firstSheetName = workbook.SheetNames[0];
    if (!firstSheetName) {
      throw new Error('The uploaded spreadsheet contains no sheets.');
    }

    const sheet = workbook.Sheets[firstSheetName];
    const rawRows = XLSX.utils.sheet_to_json<(string | number | boolean | null)[]>(
      sheet,
      {
        header: 1,
        defval: null,
        blankrows: false,
      }
    );

    if (rawRows.length === 0) {
      throw new Error('The uploaded spreadsheet is empty.');
    }

    const rawHeaders = rawRows[0] ?? [];
    const headers = rawHeaders.map((h, idx) =>
      h !== null && String(h).trim() !== '' ? String(h).trim() : `Column ${idx + 1}`
    );

    const dataRows = rawRows.slice(1).map((row) =>
      headers.map((_, colIdx) => {
        const val = row[colIdx];
        return val === undefined ? null : val;
      })
    );

    const previewTable: TablePreview = {
      sheetName: firstSheetName,
      headers,
      rows: dataRows.slice(0, 100),
      totalRows: dataRows.length,
    };

    const numericColumns = headers.filter((_, colIdx) => {
      let numCount = 0;
      let sampleCount = 0;
      for (const r of dataRows.slice(0, 25)) {
        const v = r[colIdx];
        if (v !== null && String(v).trim() !== '') {
          sampleCount++;
          if (typeof v === 'number' || (!Number.isNaN(Number(String(v).replace(/[,$%]/g, ''))) && String(v).trim() !== '')) {
            numCount++;
          }
        }
      }
      return sampleCount > 0 && numCount / sampleCount >= 0.6;
    });

    const textLines = [
      `Spreadsheet: ${safeName} (Sheet: ${firstSheetName}, ${dataRows.length} rows)`,
      `Columns: ${headers.join(', ')}`,
      ...dataRows.slice(0, 80).map((r) =>
        headers.map((h, i) => `${h}: ${r[i] ?? ''}`).join(' | ')
      ),
    ];

    return {
      id,
      fileName: safeName,
      fileType: ext.replace('.', '').toUpperCase(),
      fileSize: buffer.length,
      extractedText: textLines.join('\n'),
      previewTable,
      numericSummary: {
        numericColumns,
        rowCount: dataRows.length,
      },
    };
  }

  if (ext === '.docx') {
    const result = await mammoth.extractRawText({ buffer });
    const text = result.value.trim();
    if (!text) {
      throw new Error('Could not extract readable text from this Word document.');
    }
    return {
      id,
      fileName: safeName,
      fileType: 'DOCX',
      fileSize: buffer.length,
      extractedText: text,
    };
  }

  if (ext === '.pdf') {
    let text = '';
    try {
      const pdfResult = await extractPdfText(new Uint8Array(buffer), {
        mergePages: true,
      });
      text = Array.isArray(pdfResult.text)
        ? pdfResult.text.join('\n').trim()
        : String(pdfResult.text ?? '').trim();
    } catch {
      text = '';
    }

    if (!text) {
      try {
        text = await extractPdfTextWithGemini(
          buffer.toString('base64'),
          safeName
        );
      } catch {
        throw new Error(
          'This PDF appears image-based or encrypted. Configure GEMINI_API_KEY to enable multimodal PDF reading, or paste the text directly.'
        );
      }
    }

    if (!text) {
      throw new Error('No readable text could be extracted from the PDF.');
    }

    return {
      id,
      fileName: safeName,
      fileType: 'PDF',
      fileSize: buffer.length,
      extractedText: text,
    };
  }

  // .txt, .md, .json
  let text = buffer.toString('utf-8').trim();
  if (ext === '.json') {
    try {
      const parsed = JSON.parse(text);
      text = JSON.stringify(parsed, null, 2);
    } catch {
      // Keep raw text if invalid JSON
    }
  }

  if (!text) {
    throw new Error('The uploaded text file is empty.');
  }

  return {
    id,
    fileName: safeName,
    fileType: ext.replace('.', '').toUpperCase(),
    fileSize: buffer.length,
    extractedText: text,
  };
}
