import { GoogleGenAI } from "@google/genai";
import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, SectionType, BorderStyle } from "docx";
import saveAs from "file-saver";
import { WorkbookRegistry } from "./types";

// --- AI Service ---

export class AIService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  async expandSubsection(topic: string, summary: string, context: string): Promise<string | null> {
    try {
      const prompt = `
      You are an academic author. Your task is to write a comprehensive, full-length educational text for a specific page within a workbook subsection.
      
      Topic/Subsection Title: "${topic}"
      Structural Context: ${context}
      
      Subsection Summary/Brief: "${summary}"
      
      Instructions:
      1. Write a detailed academic explanation (approx 300-500 words).
      2. Ensure the tone is academic yet accessible.
      3. Integrate specific examples naturally into the text.
      4. Do not return JSON. Return formatted text (Markdown style is acceptable but plain text preferred).
      `;

      const response = await this.ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt
      });

      return response.text || null;
    } catch (e) {
      console.error("AI Service Error:", e);
      throw new Error("Failed to expand content via AI.");
    }
  }

  async checkAnswer(question: string, answer: string, intent: string): Promise<string> {
    try {
      const prompt = `
        You are a teaching assistant. Evaluate the student's answer to the following workbook exercise.
        
        Question: ${question}
        Epistemic Intent: ${intent}
        Student Answer: ${answer}
        
        Provide constructive feedback in 2-3 sentences. Start with "Correct" or "Incorrect" or "Partially Correct".
      `;

      const response = await this.ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt
      });
      return response.text || "No feedback received.";
    } catch (e) {
      console.error("AI Check Answer Error:", e);
      return "Error connecting to AI tutor.";
    }
  }
}

// --- DOCX Export Service ---

export class DocxService {
  static async export(registry: WorkbookRegistry) {
    const { manifest } = registry;
    const children: any[] = [];

    // Title Page
    this.addTitlePage(children, manifest);
    // Front Matter
    this.addFrontMatter(children, manifest);
    // Chapters
    this.addChapters(children, registry);
    // Back Matter
    this.addBackMatter(children, registry);

    const doc = new Document({
      sections: [{
        properties: { type: SectionType.NEXT_PAGE },
        children: children,
      }],
    });

    const blob = await Packer.toBlob(doc);
    const filename = `${manifest.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.docx`;
    saveAs(blob, filename);
  }

  private static addTitlePage(children: any[], manifest: any) {
    children.push(
      new Paragraph({
        text: manifest.title,
        heading: HeadingLevel.HEADING_1,
        alignment: AlignmentType.CENTER,
        spacing: { before: 4000, after: 300 },
      }),
      new Paragraph({
        text: manifest.subtitle,
        heading: HeadingLevel.HEADING_3,
        alignment: AlignmentType.CENTER,
        spacing: { after: 2000 },
      }),
      new Paragraph({
        text: `${manifest.author.name} • ${manifest.institution.name}`,
        alignment: AlignmentType.CENTER,
        spacing: { after: 200 },
      }),
      new Paragraph({
        text: `${manifest.edition} • ${manifest.year}`,
        alignment: AlignmentType.CENTER,
        pageBreakBefore: false,
      }),
      new Paragraph({
        children: [
          new TextRun({
            text: `Status: ${manifest.epistemic_status.disclaimer}`,
            italics: true,
          }),
        ],
        alignment: AlignmentType.CENTER,
        spacing: { before: 2000 },
      })
    );
  }

  private static addFrontMatter(children: any[], manifest: any) {
    children.push(
      new Paragraph({ text: "Preface", heading: HeadingLevel.HEADING_1, pageBreakBefore: true }),
      new Paragraph({ text: manifest.front_matter.preface, spacing: { after: 400 } }),
      new Paragraph({ text: "Learning Objectives", heading: HeadingLevel.HEADING_2 })
    );

    manifest.front_matter.learning_objectives.forEach((obj: string) => {
      children.push(new Paragraph({ text: obj, bullet: { level: 0 } }));
    });

    children.push(
      new Paragraph({ text: "Usage Instructions", heading: HeadingLevel.HEADING_2, spacing: { before: 400 } }),
      new Paragraph({ text: manifest.front_matter.usage_instructions })
    );
  }

  private static addChapters(children: any[], registry: WorkbookRegistry) {
    registry.manifest.chapter_order.forEach(chapterId => {
      const chapter = registry.chapters[chapterId];
      if (!chapter) return;

      children.push(
        new Paragraph({
          text: `Chapter ${chapter.chapter_number}: ${chapter.title}`,
          heading: HeadingLevel.HEADING_1,
          pageBreakBefore: true,
        }),
        new Paragraph({ text: "Chapter Objectives", heading: HeadingLevel.HEADING_3 })
      );

      chapter.chapter_objectives.forEach(obj => {
        children.push(new Paragraph({ text: obj, bullet: { level: 0 } }));
      });

      chapter.section_order.forEach(sectionId => {
        const section = registry.sections[sectionId];
        if (!section) return;

        children.push(
          new Paragraph({
            text: `${section.section_number} ${section.title}`,
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 400 },
          })
        );

        section.subsection_order.forEach(subId => {
          const sub = registry.subsections[subId];
          if (!sub) return;

          children.push(
            new Paragraph({
              text: `${sub.subsection_number} ${sub.title}`,
              heading: HeadingLevel.HEADING_3,
              spacing: { before: 200 },
            })
          );
          
          sub.pages.forEach((page, index) => {
              children.push(new Paragraph({ text: page.content, spacing: { after: 200 } }));
              // Optional: Add a visual separator for pages within the docx
              if (index < sub.pages.length - 1) {
                  children.push(new Paragraph({ 
                      children: [new TextRun({ text: "--- Page Break ---", color: "888888", italics: true })], 
                      alignment: AlignmentType.CENTER,
                      spacing: { before: 200, after: 200 }
                  }));
              }
          });

          if (sub.exercise_ids?.length > 0) {
            children.push(new Paragraph({
              children: [new TextRun({ text: "Exercises", bold: true })],
              spacing: { before: 200 }
            }));
            sub.exercise_ids.forEach(exId => {
              const ex = registry.exercises[exId];
              if (ex) {
                children.push(
                  new Paragraph({
                    children: [
                      new TextRun({ text: `[${ex.type}] `, italics: true }),
                      new TextRun({ text: ex.prompt })
                    ],
                    spacing: { after: 200 },
                    border: { bottom: { color: "cccccc", space: 1, style: BorderStyle.SINGLE, size: 6 } }
                  })
                );
              }
            });
          }
        });

        children.push(
          new Paragraph({
            children: [
              new TextRun({ text: "Summary: ", bold: true }),
              new TextRun({ text: section.summary, italics: true })
            ],
            spacing: { before: 200, after: 200 },
            indent: { left: 400 },
          })
        );
      });

      // Chapter Review
      children.push(
        new Paragraph({ text: "Chapter Review", heading: HeadingLevel.HEADING_2, spacing: { before: 600 } })
      );

      chapter.chapter_exercise_ids.forEach(exId => {
        const ex = registry.exercises[exId];
        if (ex) {
          children.push(
            new Paragraph({
              children: [
                new TextRun({ text: "Activity: ", bold: true }),
                new TextRun(ex.prompt)
              ],
              spacing: { after: 200 }
            })
          );
        }
      });

      children.push(new Paragraph({ text: "Review Questions", heading: HeadingLevel.HEADING_3 }));
      chapter.review_question_ids.forEach((qId, i) => {
        const q = registry.review_questions[qId];
        if (q) {
          children.push(new Paragraph({ text: `${i + 1}. ${q.prompt}`, spacing: { after: 100 } }));
        }
      });
    });
  }

  private static addBackMatter(children: any[], registry: WorkbookRegistry) {
    children.push(new Paragraph({ text: "Glossary", heading: HeadingLevel.HEADING_1, pageBreakBefore: true }));

    registry.manifest.glossary_ids.forEach(gId => {
      const item = registry.glossary[gId];
      if (item) {
        children.push(
          new Paragraph({
            children: [
              new TextRun({ text: item.term, bold: true }),
              new TextRun({ text: `: ${item.definition}` })
            ],
            spacing: { after: 100 }
          })
        );
      }
    });

    children.push(new Paragraph({ text: "References", heading: HeadingLevel.HEADING_1, spacing: { before: 400 } }));

    registry.manifest.reference_ids.forEach(rId => {
      const ref = registry.references[rId];
      if (ref) {
        children.push(new Paragraph({ text: ref.citation, bullet: { level: 0 } }));
      }
    });
  }
}