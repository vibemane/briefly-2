import mammoth from 'mammoth';
import * as pdfjsLib from 'pdfjs-dist';
import workerSrc from 'pdfjs-dist/build/pdf.worker.mjs?url';
import { normalizeWhitespace } from './text';

(pdfjsLib as any).GlobalWorkerOptions.workerSrc = workerSrc;

export type ParsedDoc = {
  title: string;
  text: string;
  pages?: { page: number; text: string }[];
};

async function parseTxt(file: File): Promise<ParsedDoc> {
  const text = normalizeWhitespace(await file.text());
  return { title: file.name, text };
}

async function parseDocx(file: File): Promise<ParsedDoc> {
  const arrayBuffer = await file.arrayBuffer();
  const res = await mammoth.extractRawText({ arrayBuffer });
  const text = normalizeWhitespace(res.value || '');
  return { title: file.name, text };
}

async function parsePdf(file: File): Promise<ParsedDoc> {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await (pdfjsLib as any).getDocument({ data: arrayBuffer }).promise;
  const pages: { page: number; text: string }[] = [];
  const chunks: string[] = [];

  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p);
    const content = await page.getTextContent();
    const strings = content.items.map((it: any) => it.str).filter(Boolean);
    const pageText = normalizeWhitespace(strings.join(' '));
    pages.push({ page: p, text: pageText });
    chunks.push(pageText);
  }

  return { title: file.name, text: normalizeWhitespace(chunks.join('\n\n')), pages };
}

export async function parseFile(file: File): Promise<ParsedDoc> {
  const name = file.name.toLowerCase();
  if (name.endsWith('.pdf')) return parsePdf(file);
  if (name.endsWith('.docx')) return parseDocx(file);
  if (name.endsWith('.txt')) return parseTxt(file);

  // Try based on MIME
  if (file.type === 'application/pdf') return parsePdf(file);
  if (file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') return parseDocx(file);
  if (file.type.startsWith('text/')) return parseTxt(file);

  throw new Error('Unsupported file type. Please upload PDF, DOCX, or TXT.');
}
