import { PresentationData } from "../types";

export const downloadPresentation = async (data: PresentationData): Promise<void> => {
  if (!window.PptxGenJS) {
    throw new Error("PowerPoint generator library not loaded. Please refresh the page.");
  }

  try {
    const pptx = new window.PptxGenJS();

    // Set Presentation Properties
    pptx.layout = "LAYOUT_16x9";
    pptx.author = "William Cruz";
    pptx.company = "William Cruz";
    pptx.title = data.topic || "Generated Presentation";

    // Master Slide Definition (Theme)
    pptx.defineSlideMaster({
      title: "MASTER_SLIDE",
      background: { color: "FFFFFF" },
      objects: [
        {
          rect: { x: 0, y: 0, w: "100%", h: 0.15, fill: { color: "4F46E5" } }, // Top bar Indigo-600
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
              color: "FFFFFF",
              bold: true,
              fontFace: "Arial",
            },
          },
        },
      ],
      slideNumber: {
        x: 12.5,
        y: 0.05,
        w: 0.5,
        h: 0.3,
        fontSize: 10,
        color: "FFFFFF",
        align: "right" as const, 
      },
    });

    // Title Slide
    const slide1 = pptx.addSlide();
    slide1.background = { color: "F8FAFC" }; // Slate-50
    slide1.addText(data.topic || "Presentation", {
      x: 1,
      y: 2.5,
      w: "80%",
      h: 1,
      fontSize: 36,
      bold: true,
      color: "1E293B", // Slate-800
      align: "center",
      fontFace: "Arial",
    });
    slide1.addText("Created by William Cruz", {
      x: 1,
      y: 3.8,
      w: "80%",
      h: 0.5,
      fontSize: 18,
      color: "64748B", // Slate-500
      align: "center",
      fontFace: "Arial",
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
        color: "1E293B",
        fontFace: "Arial",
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
            color: "334155",
            bullet: { type: "number", color: "4F46E5" },
            lineSpacing: 32,
            valign: "top",
            fontFace: "Arial",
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
    const fileName = `${safeTopic}.pptx`;

    // Save the file
    await pptx.writeFile({ fileName });
    
  } catch (error) {
    console.error("Failed to generate PowerPoint:", error);
    throw new Error("Failed to generate PowerPoint file.");
  }
};