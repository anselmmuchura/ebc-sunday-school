import { NextResponse } from 'next/server';
import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import mammoth from 'mammoth';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import {
  COORDINATOR_PIN,
  getDocumentBySlug,
} from '@/lib/ministry-documents';

const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse') as (
  buffer: Buffer
) => Promise<{ text?: string }>;

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&')
    .replaceAll('<', '<')
    .replaceAll('>', '>')
    .replaceAll('"', '"')
    .replaceAll("'", "'");
}

function sanitizeHtml(html: string): string {
  return html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '');
}

function pdfTextToHtml(rawText: string): string {
  const normalized = rawText.replace(/\r\n/g, '\n').trim();
  if (!normalized) {
    return `<p>No selectable text could be extracted from this PDF. It may be a scanned/image-based PDF. Use the <strong>Download</strong> button above to view the file directly.</p>`;
  }

  const blocks = normalized
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  const htmlParts: string[] = [];

  for (const block of blocks) {
    const lines = block
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    const isBulletList =
      lines.length > 0 &&
      lines.every((l) => /^([•●▪◦\-*]|\d+[.)])\s+/.test(l));

    if (isBulletList) {
      const items = lines
        .map((l) => l.replace(/^([•●▪◦\-*]|\d+[.)])\s+/, '').trim())
        .map((item) => `<li>${escapeHtml(item)}</li>`)
        .join('');
      htmlParts.push(`<ul>${items}</ul>`);
      continue;
    }

    const joined = lines.join(' ').trim();
    const isHeading =
      joined.length > 0 &&
      joined.length <= 90 &&
      !/[.!?]$/.test(joined) &&
      (joined === joined.toUpperCase() ||
        /^(section|part|chapter|article|\d+(\.\d+)*)\b/i.test(joined));

    if (isHeading) {
      htmlParts.push(`<h2>${escapeHtml(joined)}</h2>`);
    } else {
      const safeLines = lines.map((l) => escapeHtml(l)).join('<br />');
      htmlParts.push(`<p>${safeLines}</p>`);
    }
  }

  return htmlParts.join('\n');
}

function toSafePdfText(input: string): string {
  // WinAnsi standard PDF fonts do not support unsupported Unicode symbols
  return input
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/[^\x20-\x7E\n]/g, ' ');
}

function wrapLine(text: string, maxChars: number): string[] {
  const clean = toSafePdfText(text).trim();
  if (!clean) return [''];

  const words = clean.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    if (word.length > maxChars) {
      if (current) {
        lines.push(current);
        current = '';
      }
      for (let i = 0; i < word.length; i += maxChars) {
        lines.push(word.slice(i, i + maxChars));
      }
      continue;
    }

    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }

  if (current) lines.push(current);
  return lines;
}

async function buildPdfFromDocx(title: string, docxBuffer: Buffer): Promise<Uint8Array> {
  const extracted = await mammoth.extractRawText({ buffer: docxBuffer });
  const rawText = (extracted.value ?? '').replace(/\r\n/g, '\n');

  const pdfDoc = await PDFDocument.create();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const pageWidth = 595.28; // A4 width in pt
  const pageHeight = 841.89; // A4 height in pt
  const margin = 48;
  const maxWidth = pageWidth - margin * 2;
  const fontSize = 10.5;
  const lineHeight = 15;
  const maxChars = Math.max(40, Math.floor(maxWidth / (fontSize * 0.52)));

  let page = pdfDoc.addPage([pageWidth, pageHeight]);
  let y = pageHeight - margin;

  const ensureSpace = (needed: number) => {
    if (y - needed < margin) {
      page = pdfDoc.addPage([pageWidth, pageHeight]);
      y = pageHeight - margin;
    }
  };

  // Document Title Header
  const titleLines = wrapLine(title, 68);
  for (const tLine of titleLines) {
    ensureSpace(20);
    page.drawText(tLine, {
      x: margin,
      y,
      size: 14,
      font: boldFont,
      color: rgb(0.11, 0.11, 0.12),
    });
    y -= 19;
  }
  y -= 10;

  const paragraphs = rawText.split('\n');
  for (const para of paragraphs) {
    if (!para.trim()) {
      y -= lineHeight * 0.6;
      continue;
    }
    const wrapped = wrapLine(para, maxChars);
    for (const wLine of wrapped) {
      ensureSpace(lineHeight);
      page.drawText(wLine, {
        x: margin,
        y,
        size: fontSize,
        font,
        color: rgb(0.15, 0.15, 0.17),
      });
      y -= lineHeight;
    }
  }

  return pdfDoc.save();
}

export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const doc = getDocumentBySlug(slug);

  if (!doc) {
    return NextResponse.json({ error: 'Document not found.' }, { status: 404 });
  }

  if (doc.requiresCoordinatorPin) {
    const providedPin = (request.headers.get('x-coordinator-pin') ?? '').trim();
    if (providedPin !== COORDINATOR_PIN) {
      return NextResponse.json(
        { error: 'Coordinator PIN required to access this document.' },
        { status: 403 }
      );
    }
  }

  const filePath = path.join(
    process.cwd(),
    'public',
    'documents',
    path.basename(doc.fileName)
  );

  let fileBuffer: Buffer;
  try {
    fileBuffer = await fs.readFile(filePath);
  } catch {
    return NextResponse.json(
      {
        error: `File "${doc.fileName}" was not found in public/documents/.`,
      },
      { status: 404 }
    );
  }

  const downloadFileName = `${doc.slug}.pdf`;
  const url = new URL(request.url);

  if (url.searchParams.get('download') === '1') {
    try {
      const pdfBytes =
        doc.format === 'PDF'
          ? new Uint8Array(fileBuffer)
          : await buildPdfFromDocx(doc.title, fileBuffer);

      return new NextResponse(Buffer.from(pdfBytes), {
        status: 200,
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': `attachment; filename="${downloadFileName}"`,
          'Cache-Control': 'no-store',
        },
      });
    } catch (err) {
      console.error(`Error generating PDF download for "${doc.fileName}":`, err);
      return NextResponse.json(
        { error: `Failed to generate PDF download for "${doc.title}".` },
        { status: 500 }
      );
    }
  }

  try {
    let htmlContent = '';
    let textContent = '';

    if (doc.format === 'PDF') {
      const parsed = await pdfParse(fileBuffer);
      textContent = parsed.text ?? '';
      htmlContent = pdfTextToHtml(textContent);
    } else {
      const converted = await mammoth.convertToHtml({ buffer: fileBuffer });
      htmlContent = sanitizeHtml(converted.value ?? '');
      textContent = htmlContent.replace(/<[^>]+>/g, ' ').trim();
      if (!htmlContent.trim()) {
        htmlContent = `<p>No readable content found inside "${escapeHtml(doc.fileName)}".</p>`;
      }
    }

    return NextResponse.json({
      slug: doc.slug,
      title: doc.title,
      category: doc.category,
      format: doc.format,
      fileName: doc.fileName,
      downloadFileName,
      htmlContent,
      content: textContent.replace(/\r\n/g, '\n').trim(),
    });
  } catch (err) {
    console.error(`Error parsing ${doc.format} "${doc.fileName}":`, err);
    const detail = err instanceof Error ? err.message : 'Unknown parser error';
    return NextResponse.json(
      {
        error: `Failed to parse ${doc.format} document "${doc.fileName}" (${detail}). Try re-saving/exporting the file or using the Download button.`,
      },
      { status: 500 }
    );
  }
}