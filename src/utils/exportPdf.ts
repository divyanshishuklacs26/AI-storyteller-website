import { jsPDF } from 'jspdf';
import type { GeneratedStory } from '../types/story';

export function exportStoryAsPdf(story: GeneratedStory) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 52;
  const maxWidth = pageWidth - margin * 2;
  let y = 60;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 54) {
      doc.addPage();
      y = 56;
    }
  };

  // Kicker
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(109, 40, 217);
  doc.text(
    `STORYSPHERE AI  ·  ${story.config.mode.toUpperCase()}  ·  ${story.config.tone.toUpperCase()}`,
    margin,
    y
  );
  y += 22;

  // Title
  doc.setFont('times', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(24, 22, 37);
  const titleLines = doc.splitTextToSize(story.title, maxWidth);
  doc.text(titleLines, margin, y);
  y += titleLines.length * 26 + 6;

  // Subtitle
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(92, 88, 114);
  const subLines = doc.splitTextToSize(story.subtitle, maxWidth);
  doc.text(subLines, margin, y);
  y += subLines.length * 15 + 16;

  // Divider
  doc.setDrawColor(225, 221, 236);
  doc.line(margin, y, pageWidth - margin, y);
  y += 20;

  // Intro
  doc.setFont('times', 'italic');
  doc.setFontSize(12);
  doc.setTextColor(45, 42, 62);
  const introLines = doc.splitTextToSize(story.introduction, maxWidth);
  ensureSpace(introLines.length * 17 + 16);
  doc.text(introLines, margin, y);
  y += introLines.length * 17 + 18;

  // Sections
  for (const sec of story.sections) {
    ensureSpace(50);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(24, 22, 37);
    const headingLines = doc.splitTextToSize(sec.heading, maxWidth);
    doc.text(headingLines, margin, y);
    y += headingLines.length * 17 + 6;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    doc.setTextColor(48, 45, 65);
    const bodyLines = doc.splitTextToSize(sec.content, maxWidth);
    for (const line of bodyLines) {
      ensureSpace(18);
      doc.text(line, margin, y);
      y += 16;
    }
    y += 14;
  }

  // Takeaways
  if (story.keyTakeaways.length > 0) {
    ensureSpace(60);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(109, 40, 217);
    doc.text('Key Takeaways', margin, y);
    y += 18;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10.5);
    doc.setTextColor(48, 45, 65);
    for (const item of story.keyTakeaways) {
      const lines = doc.splitTextToSize(`•  ${item}`, maxWidth);
      ensureSpace(lines.length * 15 + 6);
      doc.text(lines, margin, y);
      y += lines.length * 15 + 4;
    }
    y += 10;
  }

  // Moral
  if (story.moralOrLesson) {
    const moralLines = doc.splitTextToSize(story.moralOrLesson, maxWidth);
    ensureSpace(moralLines.length * 15 + 30);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(190, 24, 93);
    doc.text('Moral & Core Lesson', margin, y);
    y += 16;
    doc.setFont('times', 'italic');
    doc.setFontSize(11.5);
    doc.setTextColor(35, 32, 49);
    doc.text(moralLines, margin, y);
    y += moralLines.length * 15 + 16;
  }

  // Facts
  if (story.extractedFacts.length > 0) {
    ensureSpace(50);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(30, 64, 175);
    doc.text('Grounded Source Facts', margin, y);
    y += 16;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(65, 62, 82);
    for (const f of story.extractedFacts) {
      const label = f.sourceValue ? `${f.fact}: ${f.sourceValue}` : f.fact;
      const lines = doc.splitTextToSize(`- ${label}`, maxWidth);
      ensureSpace(lines.length * 14 + 4);
      doc.text(lines, margin, y);
      y += lines.length * 14 + 4;
    }
  }

  const slug = story.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 48);
  doc.save(`${slug || 'storysphere-story'}.pdf`);
}
