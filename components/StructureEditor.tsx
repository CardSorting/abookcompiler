import React, { useState } from 'react';
import { LayoutList, Layers, Plus, Trash2, Import, X, Check, AlertCircle, BookOpen, Book, FileJson, Copy, ChevronRight, ChevronDown, FileText, Folder } from 'lucide-react';
import { WorkbookRegistry } from '../types';

interface StructureEditorProps {
  registry: WorkbookRegistry;
  onAddChapter: () => void;
  onDeleteChapter: (id: string) => void;
  onUpdateChapterTitle: (id: string, title: string) => void;
  onAddSection: (chapterId: string) => void;
  onDeleteSection: (id: string) => void;
  onUpdateSectionTitle: (id: string, title: string) => void;
  onAddSubsection: (sectionId: string) => void;
  onDeleteSubsection: (id: string) => void;
  onUpdateSubsectionTitle: (id: string, title: string) => void;
  onImportUnit: (json: string) => { success: boolean, message: string };
}

type TemplateCategory = {
  category: string;
  description: string;
  items: Record<string, any>;
};

const TEMPLATE_CATEGORIES: TemplateCategory[] = [
  {
    category: "Front Matter",
    description: "Standard Introductory Protocol",
    items: {
      "Introductory Protocol": {
        "front_matter": {
          "preface": "This workbook serves as a comprehensive guide to the subject matter, providing structured learning paths and interactive assessments.",
          "learning_objectives": [
            "Understand the core concepts of the subject.",
            "Apply theoretical knowledge to practical scenarios.",
            "Evaluate complex case studies using the provided frameworks."
          ],
          "usage_instructions": "Proceed through chapters sequentially. Complete all exercises before moving to the next section."
        }
      }
    }
  },
  {
    category: "Core Structure",
    description: "Hierarchical Units",
    items: {
      "Chapter Unit": {
        "chapter_unit": {
          "chapter_id": "ch_custom_id",
          "chapter_number": 1,
          "title": "New Chapter",
          "chapter_objectives": ["Objective 1", "Objective 2"],
          "section_order": [],
          "chapter_exercise_ids": [],
          "review_question_ids": [],
          "status": "draft"
        }
      },
      "Section Unit": {
        "section_unit": {
          "section_id": "sec_custom_id",
          "chapter_id": "ch_parent_id",
          "section_number": "1.1",
          "title": "New Section",
          "subsection_order": [],
          "summary": "Brief summary of the section."
        }
      },
      "Subsection Unit": {
        "subsection_unit": {
          "subsection_id": "sub_custom_id",
          "section_id": "sec_parent_id",
          "subsection_number": "1.1.1",
          "title": "New Subsection",
          "summary": "Contextual summary of subsection.",
          "pages": [
              {
                  "page_id": "page_1",
                  "content": "Content for page 1..."
              }
          ],
          "exercise_ids": []
        }
      }
    }
  },
  {
    category: "Learning Activities",
    description: "Interactive Assessments",
    items: {
      "Exercise Unit": {
        "exercise_unit": {
          "exercise_id": "ex_custom_id",
          "type": "essay",
          "prompt": "What is the answer?",
          "epistemic_intent": "recall"
        }
      },
      "Review Question Unit": {
        "review_question_unit": {
          "review_question_id": "rq_custom_id",
          "chapter_id": "ch_parent_id",
          "prompt": "Review question prompt?"
        }
      }
    }
  },
  {
    category: "Back Matter",
    description: "Supplementary Reference Protocol",
    items: {
      "Glossary Unit": {
        "glossary_unit": {
          "glossary_id": "gl_custom_id",
          "term": "Term Name",
          "definition": "Definition of the term."
        }
      },
      "Reference Unit": {
        "reference_unit": {
          "reference_id": "ref_custom_id",
          "citation": "Author, A. (Year). Title. City: Publisher.",
          "usage_note": "Recommended reading"
        }
      }
    }
  }
];

export const StructureEditor: React.FC<StructureEditorProps> = ({ 
    registry, 
    onAddChapter, 
    onDeleteChapter,
    onUpdateChapterTitle,
    onAddSection, 
    onDeleteSection,
    onUpdateSectionTitle,
    onAddSubsection,
    onDeleteSubsection,
    onUpdateSubsectionTitle,
    onImportUnit
}) => {
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const [importText, setImportText] = useState("");
  const [importResult, setImportResult] = useState<{ success: boolean, message: string } | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [expandedChapters, setExpandedChapters] = useState<Set<string>>(new Set(registry.manifest.chapter_order));
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());

  const toggleChapter = (id: string) => {
      const next = new Set(expandedChapters);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      setExpandedChapters(next);
  };

  const toggleSection = (id: string) => {
      const next = new Set(expandedSections);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      setExpandedSections(next);
  };

  const handleImport = () => {
      const result = onImportUnit(importText);
      setImportResult(result);
      if (result.success) {
          setTimeout(() => {
              setIsImportModalOpen(false);
              setImportText("");
              setImportResult(null);
          }, 1500);
      }
  };

  const handleCopyTemplate = (key: string, template: any) => {
      navigator.clipboard.writeText(JSON.stringify(template, null, 2));
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div className="max-w-6xl mx-auto animate-fade-in p-6 relative pb-20">
      <div className="flex justify-between items-end mb-6">
        <div>
          <h2 className="text-2xl font-serif font-bold text-academic-900">Workbook Skeleton</h2>
          <p className="text-gray-500 text-sm mt-1">Design the structural hierarchy and organize your units.</p>
        </div>
        <div className="flex items-center gap-4">
            <button 
               onClick={() => setIsTemplateModalOpen(true)}
               className="flex items-center gap-2 px-3 py-1.5 bg-white border border-gray-300 text-gray-700 rounded text-sm font-medium hover:bg-gray-50 transition-colors shadow-sm"
            >
               <FileJson size={16} /> JSON Templates
            </button>
            <button 
               onClick={() => setIsImportModalOpen(true)}
               className="flex items-center gap-2 px-3 py-1.5 bg-white border border-gray-300 text-gray-700 rounded text-sm font-medium hover:bg-gray-50 transition-colors shadow-sm"
            >
               <Import size={16} /> Import Unit JSON
            </button>
        </div>
      </div>

      <div className="grid gap-6">
        
        {/* Front Matter Block */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
             <div className="p-4 bg-academic-50 border-b border-gray-200 flex items-center gap-3">
                <BookOpen size={20} className="text-academic-700" />
                <h3 className="font-bold text-academic-900">Front Matter</h3>
             </div>
             <div className="p-4 flex gap-2 flex-wrap">
                <div className={`px-2 py-1 border rounded text-xs font-medium shadow-sm flex items-center gap-1 ${registry.manifest.title && registry.manifest.title !== "Untitled Workbook" ? "bg-white border-academic-200 text-academic-700" : "bg-gray-50 border-gray-200 text-gray-400"}`}>
                    <span className={registry.manifest.title && registry.manifest.title !== "Untitled Workbook" ? "text-green-600" : ""}>
                         {registry.manifest.title && registry.manifest.title !== "Untitled Workbook" ? <Check size={10} /> : <AlertCircle size={10} />}
                    </span>
                    Title Page
                </div>
                <div className={`px-2 py-1 border rounded text-xs font-medium shadow-sm flex items-center gap-1 ${registry.manifest.front_matter.preface ? "bg-white border-academic-200 text-academic-700" : "bg-gray-50 border-gray-200 text-gray-400"}`}>
                    {registry.manifest.front_matter.preface ? <Check size={10} className="text-green-600" /> : null}
                    Preface {registry.manifest.front_matter.preface ? `(${registry.manifest.front_matter.preface.length} chars)` : ''}
                </div>
                <div className={`px-2 py-1 border rounded text-xs font-medium shadow-sm flex items-center gap-1 ${registry.manifest.front_matter.learning_objectives.length > 0 ? "bg-white border-academic-200 text-academic-700" : "bg-gray-50 border-gray-200 text-gray-400"}`}>
                    {registry.manifest.front_matter.learning_objectives.length > 0 ? <Check size={10} className="text-green-600" /> : null}
                    Objectives ({registry.manifest.front_matter.learning_objectives.length})
                </div>
                <div className={`px-2 py-1 border rounded text-xs font-medium shadow-sm flex items-center gap-1 ${registry.manifest.front_matter.usage_instructions ? "bg-white border-academic-200 text-academic-700" : "bg-gray-50 border-gray-200 text-gray-400"}`}>
                    {registry.manifest.front_matter.usage_instructions ? <Check size={10} className="text-green-600" /> : null}
                    Instructions
                </div>
             </div>
        </div>

        {/* Chapters */}
        <div className="space-y-4">
        {registry.manifest.chapter_order.map((chId) => {
           const ch = registry.chapters[chId];
           if (!ch) return null;
           const isExpanded = expandedChapters.has(chId);

           return (
             <div key={chId} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden group">
                {/* Chapter Header */}
                <div 
                    className="bg-gray-50 hover:bg-white p-4 border-b border-gray-200 flex justify-between items-center cursor-pointer transition-colors"
                    onClick={() => toggleChapter(chId)}
                >
                   <div className="flex items-center gap-3 flex-1">
                      <button className="text-gray-400 hover:text-academic-600">
                          {isExpanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                      </button>
                      <div className="w-8 h-8 rounded bg-academic-200 flex items-center justify-center text-academic-800 font-bold font-serif shrink-0">
                        {ch.chapter_number}
                      </div>
                      <div className="flex-1 mr-4">
                        <input 
                            type="text"
                            value={ch.title}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) => onUpdateChapterTitle(chId, e.target.value)}
                            className="font-bold text-gray-800 bg-transparent border-b border-transparent hover:border-academic-300 focus:border-academic-500 outline-none w-full text-lg"
                        />
                      </div>
                   </div>
                   <div className="flex items-center gap-3">
                     <span className="text-xs font-mono text-gray-400">{ch.section_order.length} Sections</span>
                     <button 
                       onClick={(e) => {
                           e.stopPropagation();
                           if(confirm("Delete this chapter?")) onDeleteChapter(chId);
                       }}
                       className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                     >
                        <Trash2 size={16} />
                     </button>
                   </div>
                </div>

                {/* Sections List */}
                {isExpanded && (
                <div className="p-4 bg-gray-50/50">
                   <div className="space-y-3 relative pl-4">
                       {/* Connector Line for sections */}
                       {ch.section_order.length > 0 && <div className="absolute left-[29px] top-0 bottom-6 w-px bg-gray-200" />}

                       {ch.section_order.map((secId) => {
                         const sec = registry.sections[secId];
                         if(!sec) return null;
                         const isSecExpanded = expandedSections.has(secId);

                         return (
                           <div key={secId} className="relative group/section">
                              <div className="flex items-start gap-2">
                                  {/* Tree Lines */}
                                  <div className="w-8 h-8 flex items-center justify-center shrink-0 z-10 relative">
                                      <div className="w-4 h-px bg-gray-200 absolute right-0" />
                                      <LayoutList size={16} className="text-gray-400 bg-gray-50 relative z-10" />
                                  </div>
                                  
                                  <div className="flex-1 bg-white border border-gray-200 rounded-md overflow-hidden shadow-sm">
                                      <div 
                                        className="p-3 flex items-center gap-3 hover:bg-gray-50 cursor-pointer"
                                        onClick={() => toggleSection(secId)}
                                      >
                                          <button className="text-gray-400 hover:text-academic-600 shrink-0">
                                            {isSecExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                          </button>
                                          <span className="text-sm font-bold text-academic-600 shrink-0 min-w-[30px]">{sec.section_number}</span>
                                          <input 
                                            type="text"
                                            value={sec.title}
                                            onClick={(e) => e.stopPropagation()}
                                            onChange={(e) => onUpdateSectionTitle(secId, e.target.value)}
                                            className="text-sm font-medium text-gray-700 bg-transparent border-b border-transparent hover:border-academic-300 focus:border-academic-500 outline-none flex-1"
                                          />
                                          <div className="flex items-center gap-2">
                                            <span className="text-[10px] text-gray-400 font-mono">{sec.subsection_order.length} Sub</span>
                                            <button 
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    onDeleteSection(secId);
                                                }}
                                                className="opacity-0 group-hover/section:opacity-100 p-1 text-gray-300 hover:text-red-500 rounded transition-all"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                          </div>
                                      </div>

                                      {/* Subsections List */}
                                      {isSecExpanded && (
                                          <div className="border-t border-gray-100 bg-gray-50 p-2 space-y-1 pl-8">
                                              {sec.subsection_order.map((subId) => {
                                                  const sub = registry.subsections[subId];
                                                  if(!sub) return null;
                                                  return (
                                                      <div key={subId} className="flex items-center gap-2 p-1.5 rounded hover:bg-white group/sub">
                                                          <FileText size={12} className="text-gray-400 shrink-0" />
                                                          <span className="text-xs font-mono text-gray-500 shrink-0">{sub.subsection_number}</span>
                                                          <input 
                                                              type="text"
                                                              value={sub.title}
                                                              onChange={(e) => onUpdateSubsectionTitle(subId, e.target.value)}
                                                              className="text-xs text-gray-700 bg-transparent border-b border-transparent hover:border-gray-300 focus:border-academic-500 outline-none flex-1"
                                                          />
                                                          <button 
                                                            onClick={() => onDeleteSubsection(subId)}
                                                            className="opacity-0 group-hover/sub:opacity-100 text-gray-400 hover:text-red-500"
                                                          >
                                                              <Trash2 size={12} />
                                                          </button>
                                                      </div>
                                                  );
                                              })}
                                              <button 
                                                onClick={() => onAddSubsection(secId)}
                                                className="w-full py-1 text-xs text-academic-600 hover:bg-academic-50 rounded border border-dashed border-transparent hover:border-academic-200 flex items-center justify-center gap-1 mt-1"
                                              >
                                                <Plus size={12} /> Add Subsection
                                              </button>
                                          </div>
                                      )}
                                  </div>
                              </div>
                           </div>
                         );
                       })}
                       <button 
                          onClick={() => onAddSection(chId)}
                          className="ml-10 w-[calc(100%-2.5rem)] py-2 border-2 border-dashed border-gray-200 rounded text-gray-400 text-sm font-medium hover:border-academic-300 hover:text-academic-600 transition-colors flex items-center justify-center gap-2 bg-white"
                       >
                          <Plus size={14} /> Add Section
                       </button>
                   </div>
                </div>
                )}
             </div>
           );
        })}
        </div>
        
        <button 
           onClick={onAddChapter}
           className="py-4 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 font-bold hover:bg-gray-50 hover:border-academic-400 hover:text-academic-700 transition-colors flex flex-col items-center justify-center gap-2 bg-white/50"
        >
           <Layers size={24} />
           <span>Add New Chapter Unit</span>
        </button>

        {/* Back Matter Block */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-4 bg-academic-50 border-b border-gray-200 flex items-center gap-3">
                <Book size={20} className="text-academic-700" />
                <h3 className="font-bold text-academic-900">Back Matter</h3>
            </div>
            <div className="p-4 flex gap-2 flex-wrap">
                 <span className="px-2 py-1 bg-white border border-academic-200 rounded text-xs text-academic-700 font-medium shadow-sm">
                    Glossary ({registry.manifest.glossary_ids.length} terms)
                 </span>
                 <span className="px-2 py-1 bg-white border border-academic-200 rounded text-xs text-academic-700 font-medium shadow-sm">
                    References ({registry.manifest.reference_ids.length} items)
                 </span>
            </div>
        </div>

      </div>

      {/* Import Modal */}
      {isImportModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full flex flex-col max-h-[90vh]">
                <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50 rounded-t-xl">
                    <h3 className="font-bold text-lg flex items-center gap-2 text-academic-900">
                        <Import size={18} /> Import Protocol Unit
                    </h3>
                    <button onClick={() => setIsImportModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                        <X size={20} />
                    </button>
                </div>
                <div className="p-6 flex-1 flex flex-col gap-4 overflow-hidden">
                    <p className="text-sm text-gray-600">
                        Paste the JSON for a Chapter, Section, Subsection, Exercise, Review Question, or Glossary Unit. 
                        The compiler will automatically link it to the existing structure if IDs match.
                    </p>
                    <textarea 
                        value={importText}
                        onChange={(e) => setImportText(e.target.value)}
                        placeholder='{"chapter_unit": { ... }}'
                        className="flex-1 w-full border border-gray-300 rounded-lg p-4 font-mono text-xs text-gray-700 bg-gray-50 focus:bg-white focus:border-academic-500 outline-none resize-none"
                    />
                    {importResult && !importResult.success && (
                        <div className="text-red-600 text-sm font-medium bg-red-50 p-2 rounded border border-red-100 flex items-center gap-2">
                            <AlertCircle size={16} /> {importResult.message}
                        </div>
                    )}
                    {importResult && importResult.success && (
                         <div className="text-green-600 text-sm font-medium bg-green-50 p-2 rounded border border-green-100 flex items-center gap-2">
                             <Check size={14} /> {importResult.message}
                         </div>
                    )}
                </div>
                <div className="p-4 border-t border-gray-200 flex justify-end gap-3 bg-gray-50 rounded-b-xl">
                    <button 
                        onClick={() => setIsImportModalOpen(false)}
                        className="px-4 py-2 text-gray-600 font-medium hover:bg-gray-200 rounded transition-colors"
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={handleImport}
                        disabled={!importText.trim()}
                        className="px-6 py-2 bg-academic-700 text-white font-medium rounded shadow hover:bg-academic-800 disabled:opacity-50 transition-colors"
                    >
                        Import Unit
                    </button>
                </div>
            </div>
        </div>
      )}

      {/* Templates Modal */}
      {isTemplateModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-5xl w-full flex flex-col max-h-[90vh]">
                <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50 rounded-t-xl">
                    <div className="flex items-center gap-2">
                         <FileJson size={20} className="text-academic-700"/>
                         <div>
                            <h3 className="font-bold text-lg text-academic-900 leading-none">Unit JSON Templates</h3>
                            <p className="text-xs text-gray-500 mt-0.5">Copy these structures to import content.</p>
                         </div>
                    </div>
                    <button onClick={() => setIsTemplateModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                        <X size={20} />
                    </button>
                </div>
                <div className="flex-1 overflow-y-auto bg-gray-50 p-6 space-y-8">
                    {TEMPLATE_CATEGORIES.map((cat) => (
                        <section key={cat.category}>
                            <div className="flex items-center gap-3 mb-4">
                                <div className="h-px bg-gray-300 flex-1" />
                                <h4 className="font-serif font-bold text-academic-800 flex flex-col items-center">
                                    <span className="text-lg">{cat.category}</span>
                                    <span className="text-[10px] text-gray-400 font-sans uppercase tracking-widest">{cat.description}</span>
                                </h4>
                                <div className="h-px bg-gray-300 flex-1" />
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {Object.entries(cat.items).map(([name, template]) => (
                                    <div key={name} className="bg-white border border-gray-200 rounded-lg p-3 shadow-sm hover:shadow-md transition-shadow flex flex-col group">
                                        <div className="flex justify-between items-center mb-2">
                                            <h5 className="font-bold text-academic-700 text-xs uppercase tracking-wide">{name}</h5>
                                            <button
                                                onClick={() => handleCopyTemplate(name, template)}
                                                className={`flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded border transition-all ${
                                                    copiedKey === name
                                                        ? 'bg-green-100 border-green-200 text-green-700'
                                                        : 'bg-gray-50 border-gray-200 text-gray-500 group-hover:border-academic-300 group-hover:text-academic-700'
                                                }`}
                                            >
                                                {copiedKey === name ? <Check size={12} /> : <Copy size={12} />}
                                                {copiedKey === name ? 'COPIED' : 'COPY'}
                                            </button>
                                        </div>
                                        <div className="relative flex-1 bg-gray-50 rounded border border-gray-100 overflow-hidden">
                                            <pre className="absolute inset-0 p-3 text-[9px] leading-relaxed font-mono text-gray-600 overflow-auto">
                                                {JSON.stringify(template, null, 2)}
                                            </pre>
                                            <div className="invisible">
                                                <pre className="p-3 text-[9px] opacity-0">{JSON.stringify(template, null, 2)}</pre>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    ))}
                </div>
                <div className="p-4 border-t border-gray-200 flex justify-end bg-gray-50 rounded-b-xl">
                    <button
                        onClick={() => setIsTemplateModalOpen(false)}
                        className="px-6 py-2 bg-white border border-gray-300 text-gray-700 font-medium rounded shadow-sm hover:bg-gray-50 transition-colors"
                    >
                        Close Templates
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};