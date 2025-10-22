
import { jsPDF } from 'jspdf';
import { StoryTurn } from '../types';

// Helper to add text with auto page breaks
const addTextWithBreaks = (doc: jsPDF, text: string, x: number, y: number, maxWidth: number, lineHeight: number): number => {
  const lines = doc.splitTextToSize(text, maxWidth);
  let currentY = y;
  lines.forEach((line: string) => {
    if (currentY + lineHeight > doc.internal.pageSize.height - 20) { // 20 for bottom margin
      doc.addPage();
      currentY = 20; // Reset Y to top margin
    }
    doc.text(line, x, currentY);
    currentY += lineHeight;
  });
  return currentY;
};


const generateStoryPdf = async (storyTurns: StoryTurn[]): Promise<void> => {
  const doc = new jsPDF({
    orientation: 'p',
    unit: 'mm',
    format: 'a4'
  });

  const pageMargin = 15;
  const pageWidth = doc.internal.pageSize.getWidth() - 2 * pageMargin;
  const pageHeight = doc.internal.pageSize.getHeight();
  let currentY = pageMargin;
  const lineHeight = 7; // For 12pt font approx
  const imageMaxHeight = 80; 

  doc.setFont('Lora', 'bold');
  doc.setFontSize(24);
  doc.setTextColor(50, 50, 50); // Dark Gray
  currentY = addTextWithBreaks(doc, "Forbidden Truth: Your Story", pageMargin, currentY, pageWidth, 10);
  currentY += lineHeight * 2;


  for (let i = 0; i < storyTurns.length; i++) {
    const turn = storyTurns[i];

    if (currentY + lineHeight * 5 > pageHeight - pageMargin) { // Check for space before adding new turn content
        doc.addPage();
        currentY = pageMargin;
    }

    doc.setFont('Lora', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(124, 58, 237); // brand-primary (approx)
    currentY = addTextWithBreaks(doc, `Chapter ${i + 1}`, pageMargin, currentY, pageWidth, 8);
    currentY += lineHeight / 2;

    if (turn.image) {
      try {
        const imgData = turn.image.startsWith('data:image') ? turn.image : `data:image/jpeg;base64,${turn.image}`;
        
        const imgProps = doc.getImageProperties(imgData);
        let imgWidth = imgProps.width;
        let imgHeight = imgProps.height;
        const aspectRatio = imgWidth / imgHeight;

        if (imgHeight > imageMaxHeight) {
            imgHeight = imageMaxHeight;
            imgWidth = imgHeight * aspectRatio;
        }
        if (imgWidth > pageWidth) {
            imgWidth = pageWidth;
            imgHeight = imgWidth / aspectRatio;
        }
        
        if (currentY + imgHeight > pageHeight - pageMargin) {
            doc.addPage();
            currentY = pageMargin;
        }
        
        const xOffset = (pageWidth - imgWidth) / 2 + pageMargin; // Center image
        doc.addImage(imgData, imgProps.fileType.toUpperCase(), xOffset, currentY, imgWidth, imgHeight);
        currentY += imgHeight + lineHeight;
      } catch (e) {
        console.error("Error adding image to PDF:", e);
        doc.setFont('Inter', 'italic');
        doc.setFontSize(10);
        doc.setTextColor(150, 0, 0); // Red for error
        currentY = addTextWithBreaks(doc, "[Image could not be rendered in PDF]", pageMargin, currentY, pageWidth, 5);
      }
    }

    doc.setFont('Lora', 'normal');
    doc.setFontSize(12);
    doc.setTextColor(30, 30, 30); // Almost black
    currentY = addTextWithBreaks(doc, turn.text, pageMargin, currentY, pageWidth, lineHeight);
    currentY += lineHeight / 2;

    if (turn.choiceMade) {
      doc.setFont('Inter', 'italic');
      doc.setFontSize(10);
      doc.setTextColor(80, 80, 80); // Medium gray
      currentY = addTextWithBreaks(doc, `You chose: ${turn.choiceMade}`, pageMargin, currentY, pageWidth, 5);
      currentY += lineHeight;
    }
     currentY += lineHeight; // Extra space between turns
  }

  doc.save('forbidden-truth-story.pdf');
};

export const pdfService = {
  generateStoryPdf,
};
