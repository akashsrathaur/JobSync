import { TailoredResume } from '@/shared/types/resume';
import {
  AlignmentType,
  BorderStyle,
  Document,
  ExternalHyperlink,
  Packer,
  Paragraph,
  TabStopPosition,
  TabStopType,
  TextRun,
} from 'docx';
import { jsPDF } from 'jspdf';

const FONT = 'Times New Roman';
const PDF_MARGIN = 40;
const PDF_BODY_SIZE = 11;
const PDF_LINE_HEIGHT = 14;
const WORD_MARGIN = 800;
const WORD_CONTENT_WIDTH = 11906 - WORD_MARGIN * 2;

function experienceDateRange(experience: TailoredResume['experience'][number]): string {
  return [
    experience.startDate,
    experience.endDate || (experience.isCurrent ? 'Present' : ''),
  ].filter(Boolean).join(' – ');
}

function displayUrl(value: string): string {
  return value.replace(/^https?:\/\//i, '').replace(/\/$/, '');
}

function webUrl(value: string): string | undefined {
  return /^https?:\/\//i.test(value) ? value : undefined;
}

function additionalItems(resume: TailoredResume): string[] {
  return (resume.additionalSections ?? []).flatMap((section) => {
    const title = section.title.trim();
    if (!title) return [];

    return section.items
      .filter((item) => item.trim())
      .map((item) => (
        title.toLowerCase() === 'certifications & extracurriculars'
          ? item
          : `${title}: ${item}`
      ));
  });
}

export async function generateAtsFriendlyPdf(
  resume: TailoredResume,
  options?: { watermarked?: boolean }
): Promise<Buffer> {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const contentWidth = pageWidth - PDF_MARGIN * 2;
  const rightEdge = pageWidth - PDF_MARGIN;
  let currentY = 34;

  const ensureSpace = (height: number) => {
    if (currentY + height > pageHeight - PDF_MARGIN) {
      doc.addPage();
      currentY = PDF_MARGIN;
    }
  };

  const drawCenteredLine = (text: string, fontSize: number, bold = false) => {
    if (!text) return;
    doc.setFont('times', bold ? 'bold' : 'normal');
    doc.setFontSize(fontSize);
    doc.setTextColor(25, 25, 25);
    const lines = doc.splitTextToSize(text, contentWidth);
    ensureSpace(lines.length * PDF_LINE_HEIGHT);
    doc.text(lines, pageWidth / 2, currentY, { align: 'center' });
    currentY += lines.length * PDF_LINE_HEIGHT;
  };

  const drawLinkLine = (parts: Array<{ label: string; url?: string }>) => {
    if (parts.length === 0) return;
    doc.setFont('times', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(25, 25, 25);
    const separator = '  |  ';
    const widths = parts.map((part) => doc.getTextWidth(part.label));
    const totalWidth = widths.reduce((sum, width) => sum + width, 0)
      + doc.getTextWidth(separator) * (parts.length - 1);
    if (totalWidth > contentWidth) {
      drawCenteredLine(parts.map((part) => part.label).join(separator), 9.5);
      return;
    }

    let x = (pageWidth - totalWidth) / 2;
    for (const [index, part] of parts.entries()) {
      if (index > 0) {
        doc.text(separator, x, currentY);
        x += doc.getTextWidth(separator);
      }
      const width = widths[index];
      doc.text(part.label, x, currentY);
      if (part.url) doc.link(x, currentY - 8, width, 11, { url: part.url });
      x += width;
    }
    currentY += PDF_LINE_HEIGHT;
  };

  const drawSectionHeading = (title: string) => {
    ensureSpace(26);
    doc.setFont('times', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(20, 20, 20);
    doc.text(title, PDF_MARGIN, currentY);
    currentY += 4;
    doc.setDrawColor(85, 85, 85);
    doc.setLineWidth(0.55);
    doc.line(PDF_MARGIN, currentY, rightEdge, currentY);
    currentY += 13;
  };

  const drawWrapped = (
    text: string,
    options: { indent?: number; fontStyle?: 'normal' | 'bold' | 'italic'; after?: number } = {}
  ) => {
    if (!text.trim()) return;
    const indent = options.indent ?? 0;
    doc.setFont('times', options.fontStyle ?? 'normal');
    doc.setFontSize(PDF_BODY_SIZE);
    doc.setTextColor(25, 25, 25);
    const lines = doc.splitTextToSize(text, contentWidth - indent);
    ensureSpace(lines.length * PDF_LINE_HEIGHT + (options.after ?? 0));
    doc.text(lines, PDF_MARGIN + indent, currentY);
    currentY += lines.length * PDF_LINE_HEIGHT + (options.after ?? 0);
  };

  const drawRow = (
    left: string,
    right: string,
    options: { bold?: boolean; italic?: boolean; fontSize?: number; after?: number; url?: string } = {}
  ) => {
    if (!left && !right) return;
    const fontStyle = options.bold ? 'bold' : options.italic ? 'italic' : 'normal';
    const fontSize = options.fontSize ?? PDF_BODY_SIZE;
    doc.setFont('times', fontStyle);
    doc.setFontSize(fontSize);
    doc.setTextColor(25, 25, 25);
    const rightWidth = right ? doc.getTextWidth(right) : 0;
    const canShareLine = Boolean(
      right
      && rightWidth < contentWidth * 0.42
      && doc.getTextWidth(left) <= contentWidth - rightWidth - 12
    );
    const leftWidth = canShareLine ? contentWidth - rightWidth - 12 : contentWidth;
    const leftLines = left ? doc.splitTextToSize(left, leftWidth) : [];
    const rightLines = right && !canShareLine ? doc.splitTextToSize(right, contentWidth) : [];
    const lineCount = canShareLine
      ? Math.max(leftLines.length, 1)
      : leftLines.length + rightLines.length;
    ensureSpace(lineCount * PDF_LINE_HEIGHT + (options.after ?? 0));

    if (leftLines.length > 0) doc.text(leftLines, PDF_MARGIN, currentY);
    if (right && canShareLine) {
      doc.text(right, rightEdge, currentY, { align: 'right' });
      if (options.url) doc.link(rightEdge - rightWidth, currentY - 8, rightWidth, 11, { url: options.url });
    } else if (rightLines.length > 0) {
      const rightStartY = currentY + leftLines.length * PDF_LINE_HEIGHT;
      doc.text(rightLines, rightEdge, rightStartY, { align: 'right' });
      const targetUrl = options.url;
      if (targetUrl) {
        rightLines.forEach((line: string, index: number) => {
          const lineWidth = doc.getTextWidth(line);
          doc.link(
            rightEdge - lineWidth,
            rightStartY + index * PDF_LINE_HEIGHT - 8,
            lineWidth,
            11,
            { url: targetUrl }
          );
        });
      }
    }
    currentY += lineCount * PDF_LINE_HEIGHT + (options.after ?? 0);
  };

  const drawBullet = (text: string, after = 1) => {
    if (!text.trim()) return;
    doc.setFont('times', 'normal');
    doc.setFontSize(PDF_BODY_SIZE);
    doc.setTextColor(25, 25, 25);
    const indent = 11;
    const lines = doc.splitTextToSize(text, contentWidth - indent);
    ensureSpace(lines.length * PDF_LINE_HEIGHT + after);
    doc.text(`•  ${lines[0]}`, PDF_MARGIN, currentY);
    for (const [index, line] of lines.slice(1).entries()) {
      doc.text(line, PDF_MARGIN + indent, currentY + (index + 1) * PDF_LINE_HEIGHT);
    }
    currentY += lines.length * PDF_LINE_HEIGHT + after;
  };

  doc.setFont('times', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(20, 20, 20);
  doc.text(resume.contactInfo.fullName || 'Candidate Name', pageWidth / 2, currentY, { align: 'center' });
  currentY += 20;

  drawCenteredLine([
    resume.contactInfo.location,
    resume.contactInfo.phone,
    resume.contactInfo.email,
  ].filter(Boolean).join('  |  '), 10);

  drawLinkLine([
    ...(resume.contactInfo.portfolioUrl ? [{
      label: 'Portfolio',
      url: webUrl(resume.contactInfo.portfolioUrl),
    }] : []),
    ...(resume.contactInfo.githubUrl ? [{
      label: displayUrl(resume.contactInfo.githubUrl),
      url: webUrl(resume.contactInfo.githubUrl),
    }] : []),
    ...(resume.contactInfo.linkedinUrl ? [{
      label: displayUrl(resume.contactInfo.linkedinUrl),
      url: webUrl(resume.contactInfo.linkedinUrl),
    }] : []),
  ]);
  currentY += 9;

  if (resume.professionalSummary) {
    drawSectionHeading('Summary');
    drawWrapped(resume.professionalSummary, { after: 3 });
  }

  if (resume.education.length > 0) {
    drawSectionHeading('Education');
    for (const education of resume.education) {
      drawRow(education.institution, education.location ?? '', { bold: true });
      const degree = [education.degree, education.fieldOfStudy].filter(Boolean).join(' in ');
      drawRow(degree, education.graduationYear, { after: 3 });
      if (education.scoreOrGpa) drawWrapped(education.scoreOrGpa, { after: 2 });
    }
  }

  if (resume.skills.length > 0) {
    drawSectionHeading('Technical Skills');
    for (const category of resume.skills) {
      doc.setFont('times', 'bold');
      doc.setFontSize(PDF_BODY_SIZE);
      const categoryLabel = `${category.category}: `;
      const labelWidth = doc.getTextWidth(categoryLabel);
      const skillsLines = doc.splitTextToSize(
        category.skills.join(', '),
        Math.max(40, contentWidth - labelWidth)
      );
      ensureSpace(skillsLines.length * PDF_LINE_HEIGHT + 1);
      doc.setTextColor(25, 25, 25);
      doc.text(categoryLabel, PDF_MARGIN, currentY);
      doc.setFont('times', 'normal');
      doc.text(skillsLines, PDF_MARGIN + labelWidth, currentY);
      currentY += skillsLines.length * PDF_LINE_HEIGHT + 1;
    }
    currentY += 2;
  }

  if (resume.experience.length > 0) {
    drawSectionHeading('Experience & Leadership');
    for (const experience of resume.experience) {
      const dates = experienceDateRange(experience);
      drawRow(`${experience.role} — ${experience.company}`, dates, { bold: true });
      if (experience.location) drawWrapped(experience.location, { fontStyle: 'italic' });
      for (const bullet of experience.bullets) drawBullet(bullet, 2);
      currentY += 5;
    }
  }

  if (resume.projects.length > 0) {
    drawSectionHeading('Projects');
    for (const project of resume.projects) {
      const title = [
        project.title,
        project.role,
      ].filter(Boolean).join(' — ');
      const details = project.technologies.length > 0
        ? `${title} | ${project.technologies.join(', ')}`
        : title;
      const linkLabel = project.link
        ? (/github/i.test(project.link) ? 'GitHub' : displayUrl(project.link))
        : '';
      drawRow(details, linkLabel, { bold: true, url: webUrl(project.link ?? '') });
      for (const bullet of project.bullets) drawBullet(bullet);
      currentY += 4;
    }
  }

  const extraItems = additionalItems(resume);
  if ((resume.certifications?.length ?? 0) > 0 || extraItems.length > 0) {
    drawSectionHeading('Certifications & Extracurriculars');
    for (const certification of resume.certifications ?? []) {
      const label = [certification.name, certification.issuer].filter(Boolean).join(' — ');
      drawRow(`•  ${label}`, certification.year ?? '');
    }
    for (const item of extraItems) drawBullet(item);
  }

  if (options?.watermarked) {
    doc.setFont('times', 'italic');
    doc.setFontSize(8);
    doc.setTextColor(145, 145, 145);
    doc.text(
      'Diagnosed & Tailored via JobSync',
      pageWidth / 2,
      pageHeight - 18,
      { align: 'center' }
    );
  }

  return Buffer.from(doc.output('arraybuffer'));
}

function wordRun(
  text: string,
  options: { bold?: boolean; italics?: boolean; size?: number } = {}
): TextRun {
  return new TextRun({
    text,
    font: FONT,
    size: options.size ?? 21,
    bold: options.bold,
    italics: options.italics,
  });
}

export async function generateAtsFriendlyDocx(resume: TailoredResume): Promise<Buffer> {
  const paragraphs: Paragraph[] = [];

  paragraphs.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [wordRun(resume.contactInfo.fullName || 'Candidate Name', { bold: true, size: 36 })],
    spacing: { after: 60 },
  }));

  const contactLine = [
    resume.contactInfo.location,
    resume.contactInfo.phone,
    resume.contactInfo.email,
  ].filter(Boolean).join('  |  ');
  if (contactLine) {
    paragraphs.push(new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [wordRun(contactLine, { size: 18 })],
      spacing: { after: 20 },
    }));
  }

  const links = [
    ...(resume.contactInfo.portfolioUrl ? [{
      label: 'Portfolio',
      url: webUrl(resume.contactInfo.portfolioUrl),
    }] : []),
    ...(resume.contactInfo.githubUrl ? [{
      label: displayUrl(resume.contactInfo.githubUrl),
      url: webUrl(resume.contactInfo.githubUrl),
    }] : []),
    ...(resume.contactInfo.linkedinUrl ? [{
      label: displayUrl(resume.contactInfo.linkedinUrl),
      url: webUrl(resume.contactInfo.linkedinUrl),
    }] : []),
  ];
  if (links.length > 0) {
    const linkRuns = links.flatMap((link, index) => {
      const url = link.url ? webUrl(link.url) : undefined;
      return [
        ...(index > 0 ? [wordRun('  |  ')] : []),
        ...(url
          ? [new ExternalHyperlink({ link: url, children: [wordRun(link.label)] })]
          : [wordRun(link.label)]),
      ];
    });
    paragraphs.push(new Paragraph({
      alignment: AlignmentType.CENTER,
      children: linkRuns,
      spacing: { after: 120 },
    }));
  }

  const addSectionHeading = (title: string) => {
    paragraphs.push(new Paragraph({
      children: [wordRun(title, { bold: true, size: 23 })],
      border: {
        bottom: { style: BorderStyle.SINGLE, size: 4, color: '555555', space: 1 },
      },
      spacing: { before: 180, after: 90, line: 250, lineRule: 'exact' },
      keepNext: true,
    }));
  };

  const addText = (text: string, options: { bold?: boolean; italics?: boolean; after?: number } = {}) => {
    paragraphs.push(new Paragraph({
      children: [wordRun(text, { bold: options.bold, italics: options.italics })],
      spacing: { after: options.after ?? 50, line: 250, lineRule: 'exact' },
      keepLines: true,
    }));
  };

  const addRightAlignedRow = (
    left: string,
    right: string,
    options: { bold?: boolean; italics?: boolean; after?: number; rightUrl?: string } = {}
  ) => {
    const rightRun = options.rightUrl && webUrl(options.rightUrl)
      ? new ExternalHyperlink({
          link: options.rightUrl,
          children: [wordRun(right)],
        })
      : wordRun(right, { italics: options.italics });
    paragraphs.push(new Paragraph({
      children: [
        wordRun(left, { bold: options.bold, italics: options.italics }),
        ...(right ? [wordRun('\t'), rightRun] : []),
      ],
      tabStops: [{ type: TabStopType.RIGHT, position: WORD_CONTENT_WIDTH }],
      spacing: { after: options.after ?? 50, line: 250, lineRule: 'exact' },
      keepLines: true,
    }));
  };

  const addBullet = (text: string) => {
    paragraphs.push(new Paragraph({
      children: [wordRun(text)],
      bullet: { level: 0 },
      spacing: { after: 40, line: 250, lineRule: 'exact' },
      keepLines: true,
    }));
  };

  if (resume.professionalSummary) {
    addSectionHeading('Summary');
    addText(resume.professionalSummary, { after: 30 });
  }

  if (resume.education.length > 0) {
    addSectionHeading('Education');
    for (const education of resume.education) {
      addRightAlignedRow(education.institution, education.location ?? '', { bold: true, after: 15 });
      const degree = [education.degree, education.fieldOfStudy].filter(Boolean).join(' in ');
      addRightAlignedRow(degree, education.graduationYear, { after: 50 });
      if (education.scoreOrGpa) addText(education.scoreOrGpa);
    }
  }

  if (resume.skills.length > 0) {
    addSectionHeading('Technical Skills');
    for (const category of resume.skills) {
      paragraphs.push(new Paragraph({
        children: [
          wordRun(`${category.category}: `, { bold: true }),
          wordRun(category.skills.join(', ')),
        ],
        spacing: { after: 40, line: 250, lineRule: 'exact' },
        keepLines: true,
      }));
    }
  }

  if (resume.experience.length > 0) {
    addSectionHeading('Experience & Leadership');
    for (const experience of resume.experience) {
      const dates = experienceDateRange(experience);
      addRightAlignedRow(`${experience.role} — ${experience.company}`, dates, { bold: true, after: 15 });
      if (experience.location) addText(experience.location, { italics: true, after: 20 });
      for (const bullet of experience.bullets) addBullet(bullet);
      paragraphs.push(new Paragraph({ text: '', spacing: { after: 35 } }));
    }
  }

  if (resume.projects.length > 0) {
    addSectionHeading('Projects');
    for (const project of resume.projects) {
      const title = [project.title, project.role].filter(Boolean).join(' — ');
      const details = project.technologies.length > 0
        ? `${title} | ${project.technologies.join(', ')}`
        : title;
      const linkLabel = project.link
        ? (/github/i.test(project.link) ? 'GitHub' : displayUrl(project.link))
        : '';
      addRightAlignedRow(details, linkLabel, {
        bold: true,
        after: 25,
        rightUrl: webUrl(project.link ?? ''),
      });
      for (const bullet of project.bullets) addBullet(bullet);
      paragraphs.push(new Paragraph({ text: '', spacing: { after: 20 } }));
    }
  }

  const extraItems = additionalItems(resume);
  if ((resume.certifications?.length ?? 0) > 0 || extraItems.length > 0) {
    addSectionHeading('Certifications & Extracurriculars');
    for (const certification of resume.certifications ?? []) {
      const label = [certification.name, certification.issuer].filter(Boolean).join(' — ');
      addRightAlignedRow(`•  ${label}`, certification.year ?? '', { after: 25 });
    }
    for (const item of extraItems) addBullet(item);
  }

  const doc = new Document({
    styles: {
      default: {
        document: {
          run: { font: FONT, size: 18 },
        },
      },
    },
    sections: [{
      properties: {
        page: {
          size: { width: 11906, height: 16838 },
          margin: { top: 620, right: WORD_MARGIN, bottom: 620, left: WORD_MARGIN },
        },
      },
      children: paragraphs,
    }],
  });

  return Packer.toBuffer(doc);
}
