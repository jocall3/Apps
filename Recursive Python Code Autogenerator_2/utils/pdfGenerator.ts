
import jsPDF from 'jspdf';
import type { GeneratedApp } from '../types';

const FONT_SIZE_NORMAL = 10;
const FONT_SIZE_HEADING = 14;
const FONT_SIZE_SUBHEADING = 12;
const LINE_HEIGHT = 6; // approx for 10pt font
const MARGIN = 15; // mm
const CODE_FONT = 'Courier'; // Monospaced font for code

const addNewPageIfNeeded = (doc: jsPDF, currentY: number): number => {
  const pageHeight = doc.internal.pageSize.getHeight();
  if (currentY > pageHeight - MARGIN * 2) { // Leave bottom margin
    doc.addPage();
    return MARGIN;
  }
  return currentY;
};

const addWrappedText = (doc: jsPDF, text: string, x: number, y: number, maxWidth: number, options: { fontStyle?: string, fontSize?: number, fontName?: string } = {}): number => {
  const originalFont = doc.getFont();
  const originalFontSize = doc.getFontSize();

  if (options.fontName) doc.setFont(options.fontName, options.fontStyle || 'normal');
  if (options.fontSize) doc.setFontSize(options.fontSize);
  
  const lines = doc.splitTextToSize(text, maxWidth);
  doc.text(lines, x, y);
  
  const textHeight = lines.length * ( (options.fontSize || originalFontSize) * doc.getLineHeightFactor() * 0.352778); // mm approx.

  // Restore original font settings
  doc.setFont(originalFont.fontName, originalFont.fontStyle);
  doc.setFontSize(originalFontSize);
  
  return y + textHeight + 2; // Add a small buffer
};


export const exportAppsToPdf = (apps: GeneratedApp[]): void => {
  const doc = new jsPDF();
  let currentY = MARGIN;
  const pageWidth = doc.internal.pageSize.getWidth();
  const contentWidth = pageWidth - MARGIN * 2;

  // Title Page
  doc.setFontSize(22);
  doc.setFont("helvetica", "bold");
  doc.text("Recursive Python Code Autogeneration Output", pageWidth / 2, currentY, { align: 'center' });
  currentY += 15;
  doc.setFontSize(12);
  doc.setFont("helvetica", "normal");
  doc.text(`Generated ${apps.length} application modules.`, pageWidth / 2, currentY, { align: 'center' });
  currentY += 10;
  doc.text(`Date: ${new Date().toLocaleDateString()}`, pageWidth / 2, currentY, { align: 'center' });

  apps.forEach((app, index) => {
    doc.addPage();
    currentY = MARGIN;

    // App Title
    doc.setFontSize(FONT_SIZE_HEADING);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(52, 152, 219); // A nice blue
    currentY = addWrappedText(doc, `Module ${index + 1}: ${app.name}`, MARGIN, currentY, contentWidth, { fontSize: FONT_SIZE_HEADING, fontStyle: 'bold' });
    currentY += LINE_HEIGHT / 2;
    doc.setTextColor(0, 0, 0); // Reset text color

    // Manifest
    doc.setFontSize(FONT_SIZE_SUBHEADING);
    doc.setFont("helvetica", "bolditalic");
    currentY = addWrappedText(doc, "manifest.json", MARGIN, currentY, contentWidth, { fontSize: FONT_SIZE_SUBHEADING, fontStyle: 'bolditalic'});
    currentY = addNewPageIfNeeded(doc, currentY);
    
    doc.setFontSize(FONT_SIZE_NORMAL);
    doc.setFont(CODE_FONT, "normal");
    currentY = addWrappedText(doc, JSON.stringify(app.manifest, null, 2), MARGIN, currentY, contentWidth, { fontSize: FONT_SIZE_NORMAL -1 , fontName: CODE_FONT });
    currentY += LINE_HEIGHT;
    currentY = addNewPageIfNeeded(doc, currentY);
    doc.setFont("helvetica", "normal"); // Reset font


    // main.py
    doc.setFontSize(FONT_SIZE_SUBHEADING);
    doc.setFont("helvetica", "bolditalic");
    currentY = addWrappedText(doc, "main.py", MARGIN, currentY, contentWidth, { fontSize: FONT_SIZE_SUBHEADING, fontStyle: 'bolditalic' });
    currentY = addNewPageIfNeeded(doc, currentY);

    doc.setFontSize(FONT_SIZE_NORMAL);
    doc.setFont(CODE_FONT, "normal");
    currentY = addWrappedText(doc, app.mainPyContent, MARGIN, currentY, contentWidth, { fontSize: FONT_SIZE_NORMAL -1 , fontName: CODE_FONT });
    currentY += LINE_HEIGHT;
    currentY = addNewPageIfNeeded(doc, currentY);
    doc.setFont("helvetica", "normal"); // Reset font

    // feature_extractor.py
    doc.setFontSize(FONT_SIZE_SUBHEADING);
    doc.setFont("helvetica", "bolditalic");
    currentY = addWrappedText(doc, "activate/features/feature_extractor.py", MARGIN, currentY, contentWidth, { fontSize: FONT_SIZE_SUBHEADING, fontStyle: 'bolditalic' });
    currentY = addNewPageIfNeeded(doc, currentY);

    doc.setFontSize(FONT_SIZE_NORMAL);
    doc.setFont(CODE_FONT, "normal");
    currentY = addWrappedText(doc, app.featureExtractorPyContent, MARGIN, currentY, contentWidth, { fontSize: FONT_SIZE_NORMAL -1 , fontName: CODE_FONT });
    currentY += LINE_HEIGHT;
    doc.setFont("helvetica", "normal"); // Reset font
  });

  doc.save(`generated_python_apps_${new Date().toISOString().split('T')[0]}.pdf`);
};
