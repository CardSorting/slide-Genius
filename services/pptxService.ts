import { PresentationData, PresentationStyle } from "../types";

// Styles derived from the provided Nekomimi prompts
const STYLES = {
  // Based on NEKOMIMI_PROMPT (General/Creative): "Soft Pink, Mint, Periwinkle, Cream"
  creative: {
    bg: "FDFBF7", // Cream/Warm White base
    titleColor: "5B21B6", // Dark Violet/Periwinkle-ish dark
    textColor: "334155", // Slate-700
    accent: "F472B6", // Soft Pink
    subColor: "4C1D95", // Deep Violet
    font: "Verdana",
    barColor: "F9A8D4", // Pink-300
    bulletColor: "2DD4BF" // Mint/Teal-400
  },
  // Based on NEKOMIMI_ELEMENTARY_PROMPT: "Pastel Pink, Mint, Baby Blue, Lavender"
  elementary: {
    bg: "FFF0F5", // LavenderBlush
    titleColor: "DB2777", // Pink-600
    textColor: "1E293B", // Slate-800
    accent: "A78BFA", // Lavender/Violet-400
    subColor: "9333EA", // Purple-600
    font: "Arial", // Simple, legible
    barColor: "6EE7B7", // Mint/Emerald-300
    bulletColor: "FB7185" // Rose-400
  },
  // Based on NEKOMIMI_PROFESSIONAL_PROMPT: "Dusty Rose, Sage Green, Slate Blue, Cream"
  professional: {
    bg: "FFFFF0", // Ivory/Cream
    titleColor: "475569", // Slate-600 (Corporate Blue/Grey)
    textColor: "374151", // Gray-700
    accent: "84A98C", // Sage Green (Hex approx)
    subColor: "C08497", // Dusty Rose (Hex approx)
    font: "Helvetica",
    barColor: "84A98C", // Sage Green
    bulletColor: "778899" // Light Slate Gray
  },
  // Based on NEKOMIMI_ACADEMIC_PROMPT: "Parchment Cream, Ink Blue, Highland Green, Dusty Gold"
  academic: {
    bg: "F5F5DC", // Beige/Parchment
    titleColor: "1A237E", // Ink Blue (Deep Indigo)
    textColor: "1B4D3E", // Highland Green (Deep Green)
    accent: "C5A009", // Dusty Gold
    subColor: "0F172A", // Slate-900
    font: "Times New Roman",
    barColor: "C5A009", // Dusty Gold
    bulletColor: "1A237E" // Ink Blue
  }
};

export const downloadPresentation = async (data: PresentationData, style: PresentationStyle = 'creative'): Promise<void> => {
  if (!window.PptxGenJS) {
    throw new Error("PowerPoint generator library not loaded. Please refresh the page.");
  }

  try {
    const pptx = new window.PptxGenJS();
    const theme = STYLES[style];

    // Set Presentation Properties
    pptx.layout = "LAYOUT_16x9";
    pptx.author = "William Cruz";
    pptx.company = "William Cruz";
    pptx.title = data.topic || "Generated Presentation";

    // Master Slide Definition
    pptx.defineSlideMaster({
      title: "MASTER_SLIDE",
      background: { color: theme.bg },
      objects: [
        {
          rect: { x: 0, y: 0, w: "100%", h: 0.15, fill: { color: theme.barColor } }, 
        },
        {
          text: {
            text: "William Cruz",
            options: {
              x: 0.2,
              y: 0.05,
              w: 3,
              h: 0.3,
              fontSize: 10,
              color: style === 'academic' ? "1A237E" : (style === 'elementary' ? "DB2777" : "334155"),
              bold: true,
              fontFace: theme.font,
            },
          },
        },
        {
           text: {
             text: "Designed by #MEOWACC",
             options: {
               x: 10,
               y: 0.05,
               w: 3,
               h: 0.3,
               fontSize: 8,
               align: "right",
               color: theme.subColor,
               fontFace: theme.font,
             }
           }
        }
      ],
      slideNumber: {
        x: 12.8,
        y: 0.05,
        w: 0.5,
        h: 0.3,
        fontSize: 10,
        color: theme.subColor,
        align: "right" as const, 
      },
    });

    // Title Slide
    const slide1 = pptx.addSlide();
    slide1.background = { color: theme.bg };
    
    // Add decorative element for title slide
    slide1.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: "100%", h: 0.3, fill: { color: theme.barColor } });

    slide1.addText(data.topic || "Presentation", {
      x: 1,
      y: 2.5,
      w: "80%",
      h: 1,
      fontSize: 36,
      bold: true,
      color: theme.titleColor,
      align: "center",
      fontFace: theme.font,
    });
    slide1.addText("Created by William Cruz", {
      x: 1,
      y: 3.8,
      w: "80%",
      h: 0.5,
      fontSize: 18,
      color: theme.subColor,
      align: "center",
      fontFace: theme.font,
    });
    
    // Add prompt specific footer
    slide1.addText("Designed by #MEOWACC", {
        x: 1,
        y: 6.5,
        w: "90%",
        h: 0.5,
        fontSize: 12,
        color: theme.textColor,
        align: "center",
        fontFace: theme.font,
        italic: true
    });


    // Content Slides
    data.slides.forEach((slideContent) => {
      const slide = pptx.addSlide({ masterName: "MASTER_SLIDE" });

      // Title
      slide.addText(slideContent.title, {
        x: 0.5,
        y: 0.5,
        w: "90%",
        h: 0.8,
        fontSize: 24,
        bold: true,
        color: theme.titleColor,
        fontFace: theme.font,
      });

      // Bullets
      if (slideContent.points && slideContent.points.length > 0) {
        slide.addText(
          slideContent.points.map((p) => ({ text: p, options: { breakLine: true } })),
          {
            x: 0.5,
            y: 1.5,
            w: "90%",
            h: 4.5,
            fontSize: 18,
            color: theme.textColor,
            bullet: { type: "number", color: theme.bulletColor },
            lineSpacing: 32,
            valign: "top",
            fontFace: theme.font,
          }
        );
      }

      // Speaker Notes
      if (slideContent.speakerNotes) {
        slide.addNotes(slideContent.speakerNotes);
      }
    });

    // Generate filename
    const safeTopic = (data.topic || "presentation").replace(/[^a-z0-9]/gi, '_').toLowerCase();
    const fileName = `${safeTopic}_${style}.pptx`;

    // Save the file
    await pptx.writeFile({ fileName });
    
  } catch (error) {
    console.error("Failed to generate PowerPoint:", error);
    throw new Error("Failed to generate PowerPoint file.");
  }
};