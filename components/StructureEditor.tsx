import React, { useState } from 'react';
import { LayoutList, Layers, Plus, Trash2, Import, X, Check, AlertCircle, BookOpen, Book } from 'lucide-react';
import { WorkbookRegistry } from '../types';

interface StructureEditorProps {
  registry: WorkbookRegistry;
  onAddChapter: () => void;
  onDeleteChapter: (id: string) => void;
  onUpdateChapterTitle: (id: string, title: string) => void;
  onAddSection: (chapterId: string) => void;
  onDeleteSection: (id: string) => void;
  onUpdateSectionTitle: (id: string, title: string) => void;
  onImportUnit: (json: string) => { success: boolean, message: string };
}

export const StructureEditor: React.FC<StructureEditorProps> = ({ 
    registry, 
    onAddChapter, 
    onDeleteChapter,
    onUpdateChapterTitle,
    onAddSection,
    onDeleteSection,
    onUpdateSectionTitle,
    onImportUnit
}) => {
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [importText, setImportText] = useState("");
  const [importResult, setImportResult] = useState<{ success: boolean, message: string } | null>(null);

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

  return (
    <div className="max-w-5xl mx-auto animate-fade-in p-6 relative pb-20">
      <div className="flex justify-between items-end mb-6">
        <div>
          <h2 className="text-2xl font-serif font-bold text-academic-900">Workbook Skeleton</h2>
          <p className="text-gray-500 text-sm mt-1">Visualize the structural hierarchy of your protocol units.</p>
        </div>
        <div className="flex items-center gap-4">
            <button 
               onClick={() => setIsImportModalOpen(true)}
               className="flex items-center gap-2 px-3 py-1.5 bg-white border border-gray-300 text-gray-700 rounded text-sm font-medium hover:bg-gray-50 transition-colors shadow-sm"
            >
               <Import size={16} /> Import Unit JSON
            </button>
            <div className="text-xs bg-academic-100 text-academic-700 px-3 py-1 rounded-full font-mono">
                {registry.manifest.chapter_order.length} Chapters • {Object.keys(registry.sections).length} Sections
            </div>
        </div>
      </div>

      <div className="grid gap-6">
        
        {/* Front Matter Block */}
        <div className="bg-academic-50 rounded-lg shadow-sm border border-academic-100 overflow-hidden opacity-90 hover:opacity-100 transition-opacity">
            <div className="p-4 flex items-center gap-3 border-b border-academic-100">
                <div className="w-8 h-8 rounded bg-academic-200 flex items-center justify-center text-academic-800 shrink-0">
                    <BookOpen size={18} />
                </div>
                <div>
                    <h3 className="font-bold text-academic-900">Front Matter</h3>
                    <p className="text-xs text-academic-600">Standard Introductory Protocol</p>
                </div>
            </div>
            <div className="p-4 flex gap-2 flex-wrap">
                {['Title Page', 'Preface', 'Learning Objectives', 'Usage Instructions'].map((item) => (
                    <span key={item} className="px-2 py-1 bg-white border border-academic-200 rounded text-xs text-academic-700 font-medium shadow-sm">
                        {item}
                    </span>
                ))}
            </div>
        </div>

        {/* Chapters */}
        {registry.manifest.chapter_order.map((chId) => {
           const ch = registry.chapters[chId];
           if (!ch) return null;
           return (
             <div key={chId} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden group">
                <div className="bg-academic-50 p-4 border-b border-gray-200 flex justify-between items-center">
                   <div className="flex items-center gap-3 flex-1">
                      <div className="w-8 h-8 rounded bg-academic-200 flex items-center justify-center text-academic-800 font-bold font-serif shrink-0">
                        {ch.chapter_number}
                      </div>
                      <input 
                        type="text"
                        value={ch.title}
                        onChange={(e) => onUpdateChapterTitle(chId, e.target.value)}
                        className="font-bold text-gray-800 bg-transparent border-b border-transparent hover:border-academic-300 focus:border-academic-500 outline-none w-full mr-4"
                      />
                   </div>
                   <div className="flex items-center gap-3">
                     <span className="text-xs font-mono text-gray-400">{ch.chapter_id}</span>
                     <button 
                       onClick={(e) => {
                           e.stopPropagation();
                           if(confirm("Are you sure you want to delete this chapter? All contained sections will be lost.")) {
                               onDeleteChapter(chId);
                           }
                       }}
                       className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                     >
                        <Trash2 size={16} />
                     </button>
                   </div>
                </div>
                <div className="p-4 space-y-3">
                   {ch.section_order.map(secId => {
                     const sec = registry.sections[secId];
                     if(!sec) return null;
                     return (
                       <div key={secId} className="flex items-center gap-3 p-3 rounded hover:bg-gray-50 border border-transparent hover:border-gray-200 transition-colors group/item">
                          <LayoutList size={16} className="text-gray-400 shrink-0" />
                          <div className="flex-1 min-w-0">
                             <div className="flex items-center gap-2">
                               <span className="text-sm font-bold text-academic-600 shrink-0">{sec.section_number}</span>
                               <input 
                                 type="text"
                                 value={sec.title}
                                 onChange={(e) => onUpdateSectionTitle(secId, e.target.value)}
                                 className="text-sm font-medium text-gray-700 bg-transparent border-b border-transparent hover:border-academic-300 focus:border-academic-500 outline-none w-full"
                               />
                             </div>
                             <div className="text-xs text-gray-400 mt-0.5 pl-6 font-mono flex gap-2">
                                <span>{sec.subsection_order.length} Subsections</span>
                                <span>•</span>
                                <span>{sec.section_id}</span>
                             </div>
                          </div>
                          <button 
                             onClick={(e) => {
                                 e.stopPropagation();
                                 onDeleteSection(secId);
                             }}
                             className="opacity-0 group-hover/item:opacity-100 p-1.5 text-gray-300 hover:text-red-500 rounded transition-all"
                          >
                             <Trash2 size={14} />
                          </button>
                       </div>
                     );
                   })}
                   <button 
                      onClick={() => onAddSection(chId)}
                      className="w-full py-2 border-2 border-dashed border-gray-200 rounded text-gray-400 text-sm font-medium hover:border-academic-300 hover:text-academic-600 transition-colors flex items-center justify-center gap-2"
                   >
                      <Plus size={14} /> Add Section
                   </button>
                </div>
             </div>
           );
        })}
        
        <button 
           onClick={onAddChapter}
           className="py-4 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 font-bold hover:bg-gray-50 hover:border-academic-400 hover:text-academic-700 transition-colors flex flex-col items-center justify-center gap-2"
        >
           <Layers size={24} />
           <span>Add New Chapter Unit</span>
        </button>

        {/* Back Matter Block */}
        <div className="bg-academic-50 rounded-lg shadow-sm border border-academic-100 overflow-hidden opacity-90 hover:opacity-100 transition-opacity">
            <div className="p-4 flex items-center gap-3 border-b border-academic-100">
                <div className="w-8 h-8 rounded bg-academic-200 flex items-center justify-center text-academic-800 shrink-0">
                    <Book size={18} />
                </div>
                <div>
                    <h3 className="font-bold text-academic-900">Back Matter</h3>
                    <p className="text-xs text-academic-600">Supplementary Reference Protocol</p>
                </div>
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
    </div>
  );
};