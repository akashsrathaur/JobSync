import { readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { jsPDF } from 'jspdf';

const projectDirectory = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const sourcePath = resolve(projectDirectory, 'docs/deployment-guide.md');
const outputPath = resolve(projectDirectory, 'docs/JobSync-Deployment-Guide.pdf');
const markdown = await readFile(sourcePath, 'utf8');

const pdf = new jsPDF({ unit: 'pt', format: 'a4' });
pdf.setProperties({
  title: 'JobSync From-Scratch Setup and Deployment Guide',
  subject: 'Local setup, PostgreSQL, Vercel deployment, and security limitations',
  author: 'JobSync',
});

const pageWidth = pdf.internal.pageSize.getWidth();
const pageHeight = pdf.internal.pageSize.getHeight();
const margin = 52;
const contentWidth = pageWidth - margin * 2;
const bottom = pageHeight - 58;
let y = margin;

function stripMarkdown(text) {
  return text
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1: $2')
    .replace(/[*`~]/g, '')
    .trim();
}

function ensureSpace(height) {
  if (y + height > bottom) {
    pdf.addPage();
    y = margin;
  }
}

function drawLines(lines, {
  x = margin,
  width = contentWidth,
  fontSize = 10,
  lineHeight = 14,
  fontStyle = 'normal',
  color = [47, 55, 66],
  gapAfter = 0,
} = {}) {
  pdf.setFont('helvetica', fontStyle);
  pdf.setFontSize(fontSize);
  pdf.setTextColor(...color);

  for (const text of lines) {
    const wrapped = pdf.splitTextToSize(text || ' ', width);
    for (const line of wrapped) {
      ensureSpace(lineHeight);
      pdf.text(line, x, y);
      y += lineHeight;
    }
  }
  y += gapAfter;
}

function drawCodeBlock(lines) {
  pdf.setFont('courier', 'normal');
  pdf.setFontSize(8.5);
  const wrapped = lines.flatMap((line) => pdf.splitTextToSize(line || ' ', contentWidth - 22));
  const lineHeight = 11.5;
  const blockHeight = wrapped.length * lineHeight + 18;
  ensureSpace(blockHeight);
  pdf.setFillColor(244, 247, 250);
  pdf.roundedRect(margin, y, contentWidth, blockHeight, 4, 4, 'F');
  pdf.setTextColor(36, 47, 61);
  pdf.text(wrapped, margin + 11, y + 13);
  y += blockHeight + 9;
}

function drawHeading(text, level) {
  const sizes = { 1: 23, 2: 16, 3: 12 };
  const gaps = { 1: 10, 2: 14, 3: 9 };
  const size = sizes[level] || 12;
  y += gaps[level] || 8;
  ensureSpace(size + 10);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(size);
  pdf.setTextColor(level === 1 ? 25 : 36, level === 1 ? 61 : 75, level === 1 ? 96 : 100);
  const lines = pdf.splitTextToSize(stripMarkdown(text), contentWidth);
  pdf.text(lines, margin, y);
  y += lines.length * (size + 3) + 5;
  if (level === 1) {
    pdf.setDrawColor(53, 111, 153);
    pdf.setLineWidth(1.3);
    pdf.line(margin, y, pageWidth - margin, y);
    y += 8;
  }
}

function drawQuote(text) {
  const lines = pdf.splitTextToSize(stripMarkdown(text), contentWidth - 22);
  const lineHeight = 13;
  const blockHeight = lines.length * lineHeight + 16;
  ensureSpace(blockHeight);
  pdf.setFillColor(255, 247, 230);
  pdf.roundedRect(margin, y, contentWidth, blockHeight, 4, 4, 'F');
  pdf.setFillColor(212, 130, 45);
  pdf.rect(margin, y, 3, blockHeight, 'F');
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(9.5);
  pdf.setTextColor(91, 62, 31);
  pdf.text(lines, margin + 12, y + 13);
  y += blockHeight + 8;
}

let codeLines = null;
for (const sourceLine of markdown.split(/\r?\n/)) {
  if (sourceLine.trim().startsWith('```')) {
    if (codeLines === null) codeLines = [];
    else {
      drawCodeBlock(codeLines);
      codeLines = null;
    }
    continue;
  }

  if (codeLines !== null) {
    codeLines.push(sourceLine);
    continue;
  }

  const heading = sourceLine.match(/^(#{1,3})\s+(.+)$/);
  if (heading) {
    drawHeading(heading[2], heading[1].length);
    continue;
  }

  if (/^---+$/.test(sourceLine.trim())) {
    y += 4;
    pdf.setDrawColor(205, 213, 221);
    pdf.setLineWidth(0.6);
    pdf.line(margin, y, pageWidth - margin, y);
    y += 10;
    continue;
  }

  const quote = sourceLine.match(/^>\s?(.*)$/);
  if (quote) {
    drawQuote(quote[1]);
    continue;
  }

  const listItem = sourceLine.match(/^(\s*)(-|\d+\.)\s+(.+)$/);
  if (listItem) {
    drawLines([`${listItem[2]}  ${stripMarkdown(listItem[3])}`], {
      x: margin + 10,
      width: contentWidth - 10,
      fontSize: 9.5,
      lineHeight: 13,
      gapAfter: 2,
    });
    continue;
  }

  if (!sourceLine.trim()) {
    y += 4;
    continue;
  }

  drawLines([stripMarkdown(sourceLine)], { gapAfter: 3 });
}

if (codeLines !== null) drawCodeBlock(codeLines);

const pageCount = pdf.getNumberOfPages();
for (let page = 1; page <= pageCount; page += 1) {
  pdf.setPage(page);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8);
  pdf.setTextColor(115, 124, 134);
  pdf.text('JobSync Deployment Guide | Private testing only', margin, pageHeight - 28);
  pdf.text(`Page ${page} of ${pageCount}`, pageWidth - margin, pageHeight - 28, { align: 'right' });
}

await writeFile(outputPath, Buffer.from(pdf.output('arraybuffer')));
process.stdout.write(`Created ${outputPath}\n`);
