import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { GoogleGenAI } from "@google/genai";
import { Book, Edit3, Eye, Save, RotateCcw, Sparkles, MessageSquare, CheckCircle, Menu, Download } from "lucide-react";
import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, SectionType } from "docx";
import saveAs from "file-saver";

// --- Types based on the User's JSON Structure ---

interface Exercise {
  type: string;
  prompt: string;
}

interface Content {
  explanation: string;
  examples: string[];
  figures: any[];
}

interface Subsection {
  subsection_number: string;
  title: string;
  content: Content;
  exercises: Exercise[];
}

interface Section {
  section_number: string;
  title: string;
  subsections: Subsection[];
  section_summary: string;
}

interface Chapter {
  chapter_number: number;
  title: string;
  chapter_objectives: string[];
  sections: Section[];
  chapter_exercises: Exercise[];
  review_questions: string[];
}

interface FrontMatter {
  preface: string;
  learning_objectives: string[];
  usage_instructions: string;
}

interface BackMatter {
  glossary: { term: string; definition: string }[];
  references: string[];
  answer_key: string;
}

interface Metadata {
  title: string;
  subtitle: string;
  author: string;
  institution: string;
  edition: string;
  year: number;
}

interface WorkbookData {
  workbook: {
    metadata: Metadata;
    front_matter: FrontMatter;
    chapters: Chapter[];
    back_matter: BackMatter;
  };
}

// --- Default Data ---

const DEFAULT_WORKBOOK: WorkbookData = {
  "workbook": {
    "metadata": {
      "title": "Foundations of Cognitive Systems",
      "subtitle": "An Applied Academic Workbook",
      "author": "Dr. Elena Vance",
      "institution": "Polytechnic Institute of Technology",
      "edition": "1st Edition",
      "year": 2026
    },
    "front_matter": {
      "preface": "This workbook is designed to bridge the gap between theoretical models of cognition and practical system design.",
      "learning_objectives": [
        "Understand foundational terminology in cognitive science",
        "Apply concepts through structured exercises",
        "Develop analytical reasoning skills for system evaluation"
      ],
      "usage_instructions": "Each chapter builds on the previous. Complete exercises sequentially."
    },
    "chapters": [
      {
        "chapter_number": 1,
        "title": "Introduction to Cognitive Systems",
        "chapter_objectives": [
          "Define cognitive systems within the context of AI and Psychology",
          "Explain the historical context of the cognitive revolution"
        ],
        "sections": [
          {
            "section_number": "1.1",
            "title": "What Is a Cognitive System?",
            "subsections": [
              {
                "subsection_number": "1.1.1",
                "title": "Formal Definitions",
                "content": {
                  "explanation": "A cognitive system is an agentive system that perceives its environment, reasons about it to build models, and acts to achieve goals. Unlike purely reactive systems, cognitive systems maintain internal states that represent the world.",
                  "examples": [
                    "Human decision-making under uncertainty",
                    "Artificial neural networks identifying patterns in data"
                  ],
                  "figures": []
                },
                "exercises": [
                  {
                    "type": "short_answer",
                    "prompt": "Define a cognitive system in your own words, distinguishing it from a standard computer program."
                  }
                ]
              }
            ],
            "section_summary": "This section introduced the core definition of cognitive systems, emphasizing the perceive-reason-act cycle."
          }
        ],
        "chapter_exercises": [
          {
            "type": "essay",
            "prompt": "Discuss the evolution of cognitive systems from early cybernetics to modern generative AI."
          }
        ],
        "review_questions": [
          "What distinguishes natural vs artificial cognition?",
          "Why is internal state maintenance crucial for cognition?"
        ]
      }
    ],
    "back_matter": {
      "glossary": [
        {
          "term": "Cognition",
          "definition": "The mental action or process of acquiring knowledge and understanding through thought, experience, and the senses."
        }
      ],
      "references": [
        "Vance, E. (2025). Architectures of Mind. Academic Press.",
        "Turing, A. (1950). Computing Machinery and Intelligence. Mind."
      ],
      "answer_key": "Available in the instructor's portal."
    }
  }
};

// --- Docx Export Logic ---

const exportToDocx = async (workbookData: WorkbookData) => {
  const { metadata, front_matter, chapters, back_matter } = workbookData.workbook;

  const children: any[] = [];

  // --- Title Page ---
  children.push(
    new Paragraph({
      text: metadata.title,
      heading: HeadingLevel.HEADING_1,
      alignment: AlignmentType.CENTER,
      spacing: { before: 4000, after: 300 },
    }),
    new Paragraph({
      text: metadata.subtitle,
      heading: HeadingLevel.HEADING_3,
      alignment: AlignmentType.CENTER,
      spacing: { after: 2000 },
    }),
    new Paragraph({
      text: `${metadata.author} • ${metadata.institution}`,
      alignment: AlignmentType.CENTER,
      spacing: { after: 200 },
    }),
    new Paragraph({
      text: `${metadata.edition} • ${metadata.year}`,
      alignment: AlignmentType.CENTER,
      pageBreakBefore: false,
    })
  );

  // --- Front Matter ---
  children.push(
    new Paragraph({
      text: "Preface",
      heading: HeadingLevel.HEADING_1,
      pageBreakBefore: true,
    }),
    new Paragraph({
      text: front_matter.preface,
      spacing: { after: 400 },
    }),
    new Paragraph({
      text: "Learning Objectives",
      heading: HeadingLevel.HEADING_2,
    })
  );

  front_matter.learning_objectives.forEach(obj => {
    children.push(
      new Paragraph({
        text: obj,
        bullet: { level: 0 },
      })
    );
  });

  children.push(
    new Paragraph({
      text: "Usage Instructions",
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 400 },
    }),
    new Paragraph({
      text: front_matter.usage_instructions,
    })
  );

  // --- Chapters ---
  chapters.forEach(chapter => {
    children.push(
      new Paragraph({
        text: `Chapter ${chapter.chapter_number}: ${chapter.title}`,
        heading: HeadingLevel.HEADING_1,
        pageBreakBefore: true,
      }),
      new Paragraph({
        text: "Chapter Objectives",
        heading: HeadingLevel.HEADING_3,
      })
    );

    chapter.chapter_objectives.forEach(obj => {
      children.push(
        new Paragraph({
          text: obj,
          bullet: { level: 0 },
        })
      );
    });

    chapter.sections.forEach(section => {
      children.push(
        new Paragraph({
          text: `${section.section_number} ${section.title}`,
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 400 },
        })
      );

      section.subsections.forEach(sub => {
        children.push(
          new Paragraph({
            text: `${sub.subsection_number} ${sub.title}`,
            heading: HeadingLevel.HEADING_3,
            spacing: { before: 200 },
          }),
          new Paragraph({
            text: sub.content.explanation,
            spacing: { after: 200 },
          })
        );

        if (sub.content.examples.length > 0) {
           children.push(new Paragraph({ text: "Examples:", bold: true }));
           sub.content.examples.forEach(ex => {
             children.push(new Paragraph({ text: ex, bullet: { level: 0 } }));
           });
        }

        if (sub.exercises.length > 0) {
          children.push(
             new Paragraph({ 
               text: "Exercises", 
               bold: true,
               spacing: { before: 200 }
             })
          );
          sub.exercises.forEach(ex => {
            children.push(
              new Paragraph({
                children: [
                   new TextRun({ text: `[${ex.type}] `, italics: true }),
                   new TextRun({ text: ex.prompt })
                ],
                spacing: { after: 200 },
                border: {
                  bottom: { color: "cccccc", space: 1, value: "single", size: 6 }
                }
              })
            );
          });
        }
      });
      
      // Section Summary
      children.push(
        new Paragraph({
          children: [
            new TextRun({ text: "Summary: ", bold: true }),
            new TextRun({ text: section.section_summary, italics: true })
          ],
          spacing: { before: 200, after: 200 },
          indent: { left: 400 },
        })
      );
    });

    // Chapter Review
    children.push(
      new Paragraph({
        text: "Chapter Review",
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 600 },
      })
    );
    
    chapter.chapter_exercises.forEach(ex => {
       children.push(
         new Paragraph({
            children: [
               new TextRun({ text: "Activity: ", bold: true }),
               new TextRun(ex.prompt)
            ],
            spacing: { after: 200 }
         })
       );
    });

    children.push(new Paragraph({ text: "Review Questions", heading: HeadingLevel.HEADING_3 }));
    chapter.review_questions.forEach((q, i) => {
      children.push(
        new Paragraph({
          text: `${i + 1}. ${q}`,
          spacing: { after: 100 },
        })
      );
    });
  });

  // --- Back Matter ---
  children.push(
    new Paragraph({
      text: "Glossary",
      heading: HeadingLevel.HEADING_1,
      pageBreakBefore: true,
    })
  );

  back_matter.glossary.forEach(item => {
    children.push(
      new Paragraph({
        children: [
          new TextRun({ text: item.term, bold: true }),
          new TextRun({ text: `: ${item.definition}` })
        ],
        spacing: { after: 100 }
      })
    );
  });

  children.push(
    new Paragraph({
      text: "References",
      heading: HeadingLevel.HEADING_1,
      spacing: { before: 400 }
    })
  );

  back_matter.references.forEach(ref => {
    children.push(
      new Paragraph({
        text: ref,
        bullet: { level: 0 },
      })
    );
  });


  const doc = new Document({
    sections: [
      {
        properties: { type: SectionType.NEXT_PAGE },
        children: children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, `${metadata.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.docx`);
};


// --- Components ---

const App = () => {
  const [workbook, setWorkbook] = useState<WorkbookData>(DEFAULT_WORKBOOK);
  const [jsonInput, setJsonInput] = useState<string>(JSON.stringify(DEFAULT_WORKBOOK, null, 2));
  const [viewMode, setViewMode] = useState<'editor' | 'preview'>('preview');
  const [activeChapterIndex, setActiveChapterIndex] = useState<number>(0);

  // Effect to sync JSON input with workbook state when switching to editor
  useEffect(() => {
    setJsonInput(JSON.stringify(workbook, null, 2));
  }, [workbook]);

  const handleJsonChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setJsonInput(e.target.value);
  };

  const handleSaveJson = () => {
    try {
      const parsed = JSON.parse(jsonInput);
      setWorkbook(parsed);
      setViewMode('preview');
    } catch (err) {
      alert("Invalid JSON format. Please check your syntax.");
    }
  };
  
  const handleExport = () => {
     try {
       exportToDocx(workbook);
     } catch(e) {
       console.error("Export failed", e);
       alert("Failed to generate DOCX file.");
     }
  };

  return (
    <div className="min-h-screen bg-gray-200 flex flex-col font-sans">
      {/* Header */}
      <header className="bg-academic-900 text-white p-4 shadow-md flex justify-between items-center z-10 sticky top-0">
        <div className="flex items-center gap-3">
          <Book className="w-6 h-6 text-academic-300" />
          <h1 className="text-xl font-semibold tracking-wide hidden md:block">Academic Workbook Compiler</h1>
          <h1 className="text-xl font-semibold tracking-wide md:hidden">AWC</h1>
        </div>
        <div className="flex items-center gap-4">
          <button
             onClick={handleExport}
             className="flex items-center gap-2 bg-academic-700 hover:bg-academic-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium transition-colors border border-academic-600"
          >
             <Download size={16} /> <span className="hidden sm:inline">Export .DOCX</span>
          </button>
          
          <div className="flex bg-academic-800 rounded-lg p-1">
            <button
              onClick={() => setViewMode('editor')}
              className={`px-3 md:px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${viewMode === 'editor' ? 'bg-academic-600 text-white' : 'text-academic-300 hover:text-white'}`}
            >
              <div className="flex items-center gap-2">
                <Edit3 size={16} /> <span className="hidden sm:inline">Source</span>
              </div>
            </button>
            <button
              onClick={() => setViewMode('preview')}
              className={`px-3 md:px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${viewMode === 'preview' ? 'bg-academic-600 text-white' : 'text-academic-300 hover:text-white'}`}
            >
              <div className="flex items-center gap-2">
                <Eye size={16} /> <span className="hidden sm:inline">Workbook</span>
              </div>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex overflow-hidden">
        {viewMode === 'editor' ? (
          <div className="w-full h-full p-4 flex flex-col">
             <div className="bg-white rounded-lg shadow-lg flex-1 flex flex-col overflow-hidden border border-gray-300">
                <div className="bg-gray-100 p-2 border-b border-gray-300 flex justify-between items-center">
                  <span className="text-sm text-gray-600 font-mono ml-2">workbook.json</span>
                  <button onClick={handleSaveJson} className="flex items-center gap-2 bg-academic-700 text-white px-3 py-1 rounded hover:bg-academic-800 text-sm">
                    <Save size={14} /> Parse & Render
                  </button>
                </div>
                <textarea
                  className="flex-1 p-4 font-mono text-sm resize-none outline-none focus:bg-gray-50"
                  value={jsonInput}
                  onChange={handleJsonChange}
                  spellCheck={false}
                />
             </div>
          </div>
        ) : (
          <WorkbookRenderer workbook={workbook} activeChapterIndex={activeChapterIndex} setActiveChapterIndex={setActiveChapterIndex} setWorkbook={setWorkbook} />
        )}
      </main>
    </div>
  );
};

// --- Workbook Renderer ---

interface WorkbookRendererProps {
  workbook: WorkbookData;
  activeChapterIndex: number;
  setActiveChapterIndex: (index: number) => void;
  setWorkbook: React.Dispatch<React.SetStateAction<WorkbookData>>;
}

const WorkbookRenderer: React.FC<WorkbookRendererProps> = ({ workbook, activeChapterIndex, setActiveChapterIndex, setWorkbook }) => {
  const [showNav, setShowNav] = useState(true);

  // Helper to update specific subsection content (AI expansion)
  const updateSubsectionContent = (chapterIdx: number, sectionIdx: number, subIdx: number, newContent: Content) => {
    const newWorkbook = { ...workbook };
    newWorkbook.workbook.chapters[chapterIdx].sections[sectionIdx].subsections[subIdx].content = newContent;
    setWorkbook(newWorkbook);
  };

  const currentChapter = workbook.workbook.chapters[activeChapterIndex];

  return (
    <div className="flex w-full h-full">
      {/* Sidebar Navigation */}
      <aside className={`${showNav ? 'w-72' : 'w-0'} bg-academic-50 border-r border-gray-300 transition-all duration-300 overflow-y-auto flex-shrink-0 relative`}>
        <div className="p-6">
          <div className="mb-6">
             <h2 className="font-serif font-bold text-academic-900 leading-tight">{workbook.workbook.metadata.title}</h2>
             <p className="text-xs uppercase tracking-wider text-academic-500 mt-1">{workbook.workbook.metadata.edition}</p>
          </div>
          
          <nav className="space-y-1">
             <button
               onClick={() => setActiveChapterIndex(-1)} // -1 for Front Matter
               className={`w-full text-left px-3 py-2 text-sm rounded-md transition-colors ${activeChapterIndex === -1 ? 'bg-academic-200 text-academic-900 font-semibold' : 'text-gray-600 hover:bg-gray-100'}`}
             >
               Front Matter
             </button>
             {workbook.workbook.chapters.map((chapter, idx) => (
               <button
                 key={idx}
                 onClick={() => setActiveChapterIndex(idx)}
                 className={`w-full text-left px-3 py-2 text-sm rounded-md transition-colors flex items-start gap-2 ${activeChapterIndex === idx ? 'bg-academic-200 text-academic-900 font-semibold' : 'text-gray-600 hover:bg-gray-100'}`}
               >
                 <span className="opacity-50 font-mono mt-0.5">{chapter.chapter_number}.</span>
                 <span>{chapter.title}</span>
               </button>
             ))}
             <button
               onClick={() => setActiveChapterIndex(-2)} // -2 for Back Matter
               className={`w-full text-left px-3 py-2 text-sm rounded-md transition-colors ${activeChapterIndex === -2 ? 'bg-academic-200 text-academic-900 font-semibold' : 'text-gray-600 hover:bg-gray-100'}`}
             >
               Back Matter
             </button>
          </nav>
        </div>
      </aside>

      {/* Toggle Nav Button (Floating or Layout) */}
      <button 
        onClick={() => setShowNav(!showNav)}
        className="absolute left-2 top-20 z-20 p-2 bg-white rounded-full shadow-md text-gray-500 hover:text-academic-700 hidden md:block"
        style={{ left: showNav ? '17rem' : '1rem' }}
      >
        {showNav ? <Menu size={16} /> : <Menu size={16} />}
      </button>

      {/* Pages Container */}
      <div className="flex-1 bg-gray-200 overflow-y-auto p-4 md:p-8 flex justify-center">
        <div className="max-w-4xl w-full bg-paper min-h-[90vh] p-8 md:p-16 workbook-shadow relative text-ink">
            {activeChapterIndex === -1 && <FrontMatterView data={workbook.workbook.front_matter} metadata={workbook.workbook.metadata} />}
            {activeChapterIndex === -2 && <BackMatterView data={workbook.workbook.back_matter} />}
            {activeChapterIndex >= 0 && currentChapter && (
              <ChapterView 
                chapter={currentChapter} 
                chapterIndex={activeChapterIndex} 
                onUpdateContent={updateSubsectionContent} 
              />
            )}
        </div>
      </div>
    </div>
  );
};

// --- Views ---

const FrontMatterView = ({ data, metadata }: { data: FrontMatter, metadata: Metadata }) => (
  <div className="space-y-12 animate-fade-in">
    <div className="text-center border-b-2 border-academic-900 pb-12 mb-12">
      <h1 className="text-4xl md:text-5xl font-serif font-black text-academic-900 mb-4">{metadata.title}</h1>
      <h2 className="text-2xl text-academic-600 font-serif italic mb-8">{metadata.subtitle}</h2>
      <div className="text-sm font-sans uppercase tracking-widest text-gray-500">
        <p>{metadata.author} • {metadata.institution}</p>
        <p className="mt-2">{metadata.edition} • {metadata.year}</p>
      </div>
    </div>

    <section>
      <h3 className="text-xl font-bold font-sans uppercase tracking-wider text-academic-800 border-b border-academic-200 pb-2 mb-4">Preface</h3>
      <p className="font-serif text-lg leading-relaxed text-gray-800">{data.preface}</p>
    </section>

    <section className="bg-academic-50 p-6 rounded-lg border-l-4 border-academic-500">
      <h3 className="text-lg font-bold font-sans text-academic-800 mb-4 flex items-center gap-2">
        <Book size={20} /> Learning Objectives
      </h3>
      <ul className="list-disc list-inside space-y-2 font-serif text-gray-700">
        {data.learning_objectives.map((obj, i) => <li key={i}>{obj}</li>)}
      </ul>
    </section>

    <section>
      <h3 className="text-lg font-bold font-sans text-academic-800 mb-2">How to use this workbook</h3>
      <p className="font-serif italic text-gray-600">{data.usage_instructions}</p>
    </section>
  </div>
);

const BackMatterView = ({ data }: { data: BackMatter }) => (
  <div className="space-y-12 animate-fade-in">
    <div className="border-b border-gray-300 pb-4">
      <h2 className="text-3xl font-serif font-bold text-academic-900">Reference Material</h2>
    </div>

    <section>
      <h3 className="text-xl font-bold font-sans uppercase tracking-wider text-academic-800 mb-6">Glossary</h3>
      <div className="grid gap-6">
        {data.glossary.map((item, i) => (
          <div key={i} className="flex flex-col md:flex-row gap-2 md:gap-8">
            <dt className="font-bold text-academic-700 w-48 font-sans">{item.term}</dt>
            <dd className="font-serif text-gray-800 flex-1">{item.definition}</dd>
          </div>
        ))}
      </div>
    </section>

    <section>
      <h3 className="text-xl font-bold font-sans uppercase tracking-wider text-academic-800 mb-6">References</h3>
      <ul className="space-y-3 font-serif text-sm text-gray-700">
        {data.references.map((ref, i) => (
          <li key={i} className="pl-4 border-l-2 border-gray-200">{ref}</li>
        ))}
      </ul>
    </section>
  </div>
);

const ChapterView: React.FC<{ chapter: Chapter, chapterIndex: number, onUpdateContent: (cIdx: number, sIdx: number, subIdx: number, content: Content) => void }> = ({ chapter, chapterIndex, onUpdateContent }) => {
  return (
    <div className="space-y-10 animate-fade-in">
      <header className="pb-8 border-b border-gray-200">
        <div className="text-6xl font-serif font-black text-gray-100 absolute top-8 right-8 select-none z-0">
          {chapter.chapter_number}
        </div>
        <div className="relative z-10">
          <span className="text-academic-600 font-bold tracking-widest uppercase text-sm font-sans">Chapter {chapter.chapter_number}</span>
          <h1 className="text-4xl font-serif font-bold text-academic-900 mt-2 mb-6">{chapter.title}</h1>
          <div className="bg-white/80 backdrop-blur-sm p-4 rounded border border-gray-200 shadow-sm">
             <h4 className="font-bold text-gray-900 text-sm uppercase tracking-wide mb-2 font-sans">Chapter Objectives</h4>
             <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
               {chapter.chapter_objectives.map((obj, i) => (
                 <li key={i} className="flex items-start gap-2 text-sm font-serif text-gray-700">
                   <CheckCircle size={14} className="mt-1 text-green-600 flex-shrink-0" />
                   {obj}
                 </li>
               ))}
             </ul>
          </div>
        </div>
      </header>

      {chapter.sections.map((section, sIdx) => (
        <section key={sIdx} className="space-y-8">
          <div className="flex items-baseline gap-3 border-b border-gray-200 pb-2">
            <span className="text-2xl font-bold text-academic-300 font-sans">{section.section_number}</span>
            <h2 className="text-2xl font-serif font-bold text-academic-800">{section.title}</h2>
          </div>
          
          {section.subsections.map((sub, subIdx) => (
            <SubsectionView 
              key={subIdx} 
              subsection={sub} 
              onExpand={(newContent) => onUpdateContent(chapterIndex, sIdx, subIdx, newContent)} 
              chapterContext={chapter.title}
            />
          ))}

          <div className="bg-academic-50 p-4 rounded text-sm font-serif italic text-academic-800 border-l-4 border-academic-300">
            <strong>Summary:</strong> {section.section_summary}
          </div>
        </section>
      ))}

      <section className="pt-10 border-t-4 border-double border-gray-300 mt-16">
        <h2 className="text-2xl font-serif font-bold text-academic-900 mb-6 flex items-center gap-3">
          <Edit3 className="text-accent" /> Chapter Review
        </h2>
        <div className="space-y-8">
          {chapter.chapter_exercises.map((ex, i) => (
            <ExerciseView key={`ch-ex-${i}`} exercise={ex} id={`ch-${chapter.chapter_number}-ex-${i}`} />
          ))}
          
          <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
            <h3 className="font-bold font-sans text-gray-700 mb-4">Review Questions</h3>
            <ul className="space-y-3">
              {chapter.review_questions.map((q, i) => (
                <li key={i} className="font-serif text-gray-800 flex gap-3">
                  <span className="font-bold text-academic-400 font-sans">{i + 1}.</span>
                  {q}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
};

interface SubsectionViewProps {
  subsection: Subsection;
  onExpand: (content: Content) => void;
  chapterContext: string;
}

const SubsectionView: React.FC<SubsectionViewProps> = ({ subsection, onExpand, chapterContext }) => {
  const [isExpanding, setIsExpanding] = useState(false);

  const handleExpand = async () => {
    setIsExpanding(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const prompt = `
        You are an expert academic textbook author. 
        Write detailed content for a workbook subsection.
        
        Workbook Context: ${chapterContext}
        Subsection Title: ${subsection.title}
        Current Content (draft): ${subsection.content.explanation}
        
        Output valid JSON exactly matching this schema:
        {
          "explanation": "Detailed explanation (approx 150-200 words). Use academic but accessible tone.",
          "examples": ["Example 1", "Example 2", "Example 3"],
          "figures": [] 
        }
      `;

      const result = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });
      
      const text = result.text;
      if (text) {
        const generatedContent = JSON.parse(text);
        onExpand(generatedContent);
      }
    } catch (e) {
      console.error("Expansion failed", e);
      alert("Failed to expand content via AI. Check console.");
    } finally {
      setIsExpanding(false);
    }
  };

  const isContentSparse = subsection.content.explanation.length < 50;

  return (
    <div className="group">
       <div className="flex items-center gap-2 mb-3">
         <h3 className="text-lg font-bold font-sans text-academic-700">{subsection.subsection_number} {subsection.title}</h3>
         {isContentSparse && (
           <button 
             onClick={handleExpand}
             disabled={isExpanding}
             className="opacity-0 group-hover:opacity-100 transition-opacity ml-2 bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded text-xs font-medium flex items-center gap-1 hover:bg-indigo-100"
           >
             {isExpanding ? <RotateCcw className="animate-spin" size={12} /> : <Sparkles size={12} />}
             Expand with Gemini
           </button>
         )}
       </div>

       <div className="font-serif text-gray-800 leading-relaxed mb-4 text-lg">
         {subsection.content.explanation}
       </div>

       {subsection.content.examples.length > 0 && (
         <div className="bg-gray-50 border border-gray-200 rounded p-4 mb-6">
           <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-2">Examples</span>
           <ul className="space-y-2">
             {subsection.content.examples.map((ex, i) => (
               <li key={i} className="text-sm font-serif text-gray-700 flex gap-2">
                 <span className="text-academic-400">•</span> {ex}
               </li>
             ))}
           </ul>
         </div>
       )}

       {subsection.exercises.map((ex, i) => (
         <ExerciseView key={`sub-ex-${i}`} exercise={ex} id={`sub-${subsection.subsection_number}-ex-${i}`} />
       ))}
    </div>
  );
};

interface ExerciseViewProps {
  exercise: Exercise;
  id: string;
}

const ExerciseView: React.FC<ExerciseViewProps> = ({ exercise, id }) => {
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(false);

  const handleCheck = async () => {
    if (!answer.trim()) return;
    setIsChecking(true);
    setFeedback(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `
        You are a teaching assistant. Evaluate the student's answer to the following workbook exercise.
        
        Question: ${exercise.prompt}
        Student Answer: ${answer}
        
        Provide constructive feedback in 2-3 sentences. Start with "Correct" or "Incorrect" or "Partially Correct".
      `;

      const result = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt
      });
      
      setFeedback(result.text || "No feedback received.");
    } catch (e) {
      console.error(e);
      setFeedback("Error connecting to AI tutor.");
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <div className="my-6 border border-academic-200 rounded-lg overflow-hidden shadow-sm bg-white">
      <div className="bg-academic-50 px-4 py-2 border-b border-academic-100 flex justify-between items-center">
        <span className="text-xs font-bold text-academic-800 uppercase tracking-widest flex items-center gap-2">
          <Edit3 size={12} /> {exercise.type === 'essay' ? 'Essay Prompt' : 'Exercise'}
        </span>
      </div>
      <div className="p-5">
        <p className="font-serif font-medium text-gray-900 mb-4">{exercise.prompt}</p>
        
        <textarea
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder="Write your answer here..."
          className="w-full p-3 border border-gray-300 rounded font-serif text-gray-700 text-sm focus:border-academic-500 focus:ring-1 focus:ring-academic-500 outline-none min-h-[100px] resize-y bg-paper"
        />

        <div className="mt-3 flex justify-between items-start">
           <button
             onClick={handleCheck}
             disabled={isChecking || !answer}
             className={`flex items-center gap-2 px-4 py-2 rounded text-sm font-medium transition-colors ${
                !answer ? 'bg-gray-100 text-gray-400 cursor-not-allowed' :
                'bg-academic-600 text-white hover:bg-academic-700 shadow-sm'
             }`}
           >
             {isChecking ? <RotateCcw className="animate-spin" size={16} /> : <MessageSquare size={16} />}
             Check Answer
           </button>
           
           {feedback && (
             <div className={`flex-1 ml-4 p-3 rounded text-sm font-serif border ${feedback.toLowerCase().includes('incorrect') ? 'bg-red-50 border-red-200 text-red-800' : 'bg-green-50 border-green-200 text-green-800'}`}>
               <strong>Feedback:</strong> {feedback}
             </div>
           )}
        </div>
      </div>
    </div>
  );
};

const root = createRoot(document.getElementById("root")!);
root.render(<App />);