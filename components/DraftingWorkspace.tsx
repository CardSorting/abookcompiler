import React, { useState, useMemo, useEffect } from 'react';
import { Menu, Book, RotateCcw, Sparkles, ArrowRight, Edit3, MessageSquare, Plus, Trash2, ChevronRight, ChevronDown, LayoutList, FileText, ChevronLeft, AlignLeft, Files, X } from 'lucide-react';
import { WorkbookRegistry, ChapterUnit, SectionUnit, SubsectionUnit, SubsectionPage, ExerciseUnit, WorkbookManifest } from '../types';
import { useAI } from '../hooks';

interface WorkspaceProps {
  registry: WorkbookRegistry;
  activeUnitId: string;
  isFrontMatter: boolean;
  isBackMatter: boolean;
  onNav: (target: string) => void;
  onUpdateContent: (subId: string, pageId: string, content: string) => void;
  onUpdateManifest: (field: string, value: any) => void;
  onUpdateSubsectionSummary: (id: string, s: string) => void;
  onAddPage: (subId: string) => void;
  onDeletePage: (subId: string, pageId: string) => void;
}

type NavItem = {
    id: string;
    title: string;
    type: 'front' | 'back' | 'chapter' | 'section' | 'subsection';
};

export const DraftingWorkspace: React.FC<WorkspaceProps> = ({ 
  registry, activeUnitId, isFrontMatter, isBackMatter, onNav, onUpdateContent, onUpdateManifest, onUpdateSubsectionSummary, onAddPage, onDeletePage 
}) => {
  const [showNav, setShowNav] = useState(true);

  // Flatten the hierarchy for linear navigation (Next/Prev)
  const flatNavigation = useMemo(() => {
    const list: NavItem[] = [];
    list.push({ id: 'front', title: 'Front Matter', type: 'front' });

    registry.manifest.chapter_order.forEach(chId => {
        const ch = registry.chapters[chId];
        if(!ch) return;
        list.push({ id: chId, title: `Chapter ${ch.chapter_number}`, type: 'chapter' });

        ch.section_order.forEach(secId => {
            const sec = registry.sections[secId];
            if(!sec) return;
            list.push({ id: secId, title: `${sec.section_number} ${sec.title}`, type: 'section' });

            sec.subsection_order.forEach(subId => {
                const sub = registry.subsections[subId];
                if(!sub) return;
                list.push({ id: subId, title: sub.title, type: 'subsection' });
            });
        });
    });

    list.push({ id: 'back', title: 'Back Matter', type: 'back' });
    return list;
  }, [registry]);

  const currentIndex = flatNavigation.findIndex(item => {
      if (isFrontMatter) return item.id === 'front';
      if (isBackMatter) return item.id === 'back';
      return item.id === activeUnitId;
  });

  const prevItem = currentIndex > 0 ? flatNavigation[currentIndex - 1] : null;
  const nextItem = currentIndex < flatNavigation.length - 1 ? flatNavigation[currentIndex + 1] : null;

  // Determine current view type and data
  let currentView = null;
  if (isFrontMatter) {
      currentView = <FrontMatterView manifest={registry.manifest} onUpdateManifest={onUpdateManifest} />;
  } else if (isBackMatter) {
      currentView = <BackMatterView registry={registry} />;
  } else {
      const ch = registry.chapters[activeUnitId];
      const sec = registry.sections[activeUnitId];
      const sub = registry.subsections[activeUnitId];

      if (ch) currentView = <ChapterDraftView chapter={ch} registry={registry} onNav={onNav} />;
      else if (sec) currentView = <SectionDraftView section={sec} registry={registry} onNav={onNav} />;
      else if (sub) {
          const parentSec = registry.sections[sub.section_id];
          const parentCh = registry.chapters[parentSec?.chapter_id || ''];
          currentView = (
            <SubsectionDraftView 
                subsection={sub} 
                section={parentSec}
                chapterTitle={parentCh?.title}
                registry={registry} 
                onUpdateContent={onUpdateContent}
                onUpdateSubsectionSummary={onUpdateSubsectionSummary}
                onAddPage={onAddPage}
                onDeletePage={onDeletePage}
            />
          );
      } else {
          currentView = <div className="flex items-center justify-center h-full text-gray-400 italic">Select a unit to begin drafting</div>;
      }
  }

  return (
    <div className="flex w-full h-full animate-fade-in">
      {/* Sidebar */}
      <aside className={`${showNav ? 'w-80' : 'w-0'} bg-white border-r border-gray-200 transition-all duration-300 overflow-y-auto flex-shrink-0 relative z-10`}>
        <div className="p-6 pb-20">
          <div className="mb-6">
             <h3 className="font-bold text-gray-400 text-xs uppercase tracking-wider mb-2">Protocol Outline</h3>
             <h2 className="font-serif font-bold text-academic-900 leading-tight truncate">{registry.manifest.title || "Untitled"}</h2>
          </div>
          
          <nav className="space-y-1">
             <NavItemButton 
                active={isFrontMatter} 
                onClick={() => onNav('front')} 
                label="Front Matter" 
                icon={<Book size={14} />} 
             />

             {registry.manifest.chapter_order.map((chapterId) => {
               const chapter = registry.chapters[chapterId];
               if (!chapter) return null;
               const isActiveCh = activeUnitId === chapterId;
               const isChildActive = flatNavigation.some(i => i.id === activeUnitId && (i.type === 'section' || i.type === 'subsection') && (registry.sections[activeUnitId]?.chapter_id === chapterId || registry.subsections[activeUnitId] && registry.sections[registry.subsections[activeUnitId].section_id]?.chapter_id === chapterId));
               const expanded = isActiveCh || isChildActive;

               return (
                <div key={chapterId} className="space-y-1">
                    <button
                        onClick={() => onNav(chapterId)}
                        className={`w-full text-left px-3 py-2 text-sm rounded-md transition-colors flex items-center gap-2 group ${isActiveCh ? 'bg-academic-100 text-academic-900 font-semibold' : 'text-gray-700 hover:bg-gray-50'}`}
                    >
                        <div className={`w-5 h-5 flex items-center justify-center rounded transition-colors ${isActiveCh ? 'bg-academic-200 text-academic-800' : 'bg-gray-100 text-gray-400 group-hover:bg-gray-200'}`}>
                           <span className="font-serif font-bold text-xs">{chapter.chapter_number}</span>
                        </div>
                        <span className="truncate">{chapter.title}</span>
                    </button>

                    {expanded && (
                        <div className="ml-3 pl-3 border-l border-gray-200 space-y-1">
                            {chapter.section_order.map(secId => {
                                const sec = registry.sections[secId];
                                if (!sec) return null;
                                const isActiveSec = activeUnitId === secId;
                                const isSubActive = flatNavigation.some(i => i.id === activeUnitId && i.type === 'subsection' && registry.subsections[activeUnitId]?.section_id === secId);
                                const secExpanded = isActiveSec || isSubActive;

                                return (
                                    <div key={secId}>
                                        <button
                                            onClick={() => onNav(secId)}
                                            className={`w-full text-left px-2 py-1.5 text-xs rounded-md transition-colors flex items-center gap-2 ${isActiveSec ? 'bg-blue-50 text-blue-800 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}
                                        >
                                            <LayoutList size={12} className={isActiveSec ? 'text-blue-500' : 'text-gray-400'} />
                                            <span className="truncate flex-1">{sec.section_number} {sec.title}</span>
                                        </button>

                                        {secExpanded && (
                                            <div className="ml-3 pl-2 border-l border-gray-100 space-y-0.5 mt-1 mb-1">
                                                {sec.subsection_order.map(subId => {
                                                    const sub = registry.subsections[subId];
                                                    if (!sub) return null;
                                                    const isActiveSub = activeUnitId === subId;
                                                    return (
                                                        <button
                                                            key={subId}
                                                            onClick={() => onNav(subId)}
                                                            className={`w-full text-left px-2 py-1 text-xs rounded-md transition-colors flex items-center gap-2 ${isActiveSub ? 'bg-academic-50 text-academic-700 font-medium' : 'text-gray-500 hover:text-gray-800'}`}
                                                        >
                                                            <div className={`w-1 h-1 rounded-full ${isActiveSub ? 'bg-academic-500' : 'bg-gray-300'}`} />
                                                            <span className="truncate">{sub.title}</span>
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
               );
             })}

             <NavItemButton 
                active={isBackMatter} 
                onClick={() => onNav('back')} 
                label="Back Matter" 
                icon={<Book size={14} />} 
             />
          </nav>
        </div>
      </aside>

      {/* Toggle Sidebar */}
      <button 
        onClick={() => setShowNav(!showNav)}
        className="absolute left-4 top-4 z-20 p-2 bg-white rounded shadow border border-gray-200 text-gray-500 hover:text-academic-700"
      >
        <Menu size={16} />
      </button>

      {/* Main Content Area */}
      <div className="flex-1 bg-gray-100 overflow-y-auto p-4 md:p-8 flex justify-center relative">
        <div className="max-w-4xl w-full bg-paper min-h-[85vh] p-8 md:p-16 workbook-shadow relative text-ink mb-24 flex flex-col">
            
            <div className="flex-1">
                {currentView}
            </div>

            {/* Pagination Controls */}
            <div className="mt-16 pt-8 border-t border-gray-200 flex justify-between items-center text-sm">
                {prevItem ? (
                    <button 
                        onClick={() => onNav(prevItem.id)}
                        className="flex items-center gap-2 text-gray-500 hover:text-academic-700 transition-colors group px-3 py-2 rounded hover:bg-gray-50"
                    >
                        <ArrowRight size={16} className="rotate-180 group-hover:-translate-x-1 transition-transform" />
                        <div className="text-left">
                            <div className="text-[10px] uppercase font-bold tracking-wider opacity-60">Previous</div>
                            <div className="font-serif font-medium">{prevItem.title}</div>
                        </div>
                    </button>
                ) : <div />}

                {nextItem ? (
                    <button 
                        onClick={() => onNav(nextItem.id)}
                        className="flex items-center gap-2 text-gray-500 hover:text-academic-700 transition-colors group px-3 py-2 rounded hover:bg-gray-50 text-right"
                    >
                        <div className="text-right">
                            <div className="text-[10px] uppercase font-bold tracking-wider opacity-60">Next</div>
                            <div className="font-serif font-medium">{nextItem.title}</div>
                        </div>
                        <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                    </button>
                ) : <div />}
            </div>
        </div>
      </div>
    </div>
  );
};

// --- Helper Components ---

const NavItemButton = ({ active, onClick, label, icon }: { active: boolean, onClick: () => void, label: string, icon: React.ReactNode }) => (
    <button
        onClick={onClick}
        className={`w-full text-left px-3 py-2 text-sm rounded-md transition-colors flex items-center gap-2 ${active ? 'bg-academic-100 text-academic-900 font-semibold' : 'text-gray-600 hover:bg-gray-50'}`}
    >
        <span className={active ? 'text-academic-700' : 'text-gray-400'}>{icon}</span>
        <span>{label}</span>
    </button>
);

const FrontMatterView: React.FC<{ manifest: WorkbookManifest, onUpdateManifest: (f: string, v: any) => void }> = ({ manifest, onUpdateManifest }) => {
  const fm = manifest.front_matter;
  const updateFM = (field: string, value: any) => onUpdateManifest('front_matter', { ...fm, [field]: value });

  const addObjective = () => updateFM('learning_objectives', [...fm.learning_objectives, "New Objective"]);
  const updateObjective = (idx: number, val: string) => {
    const newObjs = [...fm.learning_objectives];
    newObjs[idx] = val;
    updateFM('learning_objectives', newObjs);
  };
  const removeObjective = (idx: number) => updateFM('learning_objectives', fm.learning_objectives.filter((_, i) => i !== idx));

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="text-center border-b-2 border-black pb-8 mb-8">
        <h1 className="text-4xl font-serif font-bold mb-2">{manifest.title}</h1>
        <p className="text-xl italic text-gray-600">{manifest.subtitle}</p>
        <div className="mt-4 text-sm font-mono text-gray-500">
          {manifest.author.name} • {manifest.institution.name}
        </div>
      </div>

      <section>
        <h2 className="text-2xl font-serif font-bold mb-4">Preface</h2>
        <textarea 
          value={fm.preface}
          onChange={(e) => updateFM('preface', e.target.value)}
          className="w-full h-48 p-4 bg-gray-50 border border-transparent hover:bg-white hover:border-gray-300 focus:bg-white focus:border-academic-500 rounded outline-none text-justify leading-relaxed resize-y transition-colors"
          placeholder="Write your preface here..."
        />
      </section>

      <section className="bg-academic-50 p-6 rounded-lg border border-academic-100 group">
        <div className="flex justify-between items-center mb-3">
            <h3 className="font-bold text-academic-800 flex items-center gap-2"><Book size={18} /> Learning Objectives</h3>
            <button onClick={addObjective} className="text-xs bg-white border border-academic-200 text-academic-700 px-2 py-1 rounded hover:bg-academic-100 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Plus size={12} /> Add
            </button>
        </div>
        <ul className="space-y-2">
          {fm.learning_objectives.map((obj, i) => (
            <li key={i} className="flex gap-2 items-start group/item">
              <span className="font-bold text-academic-400 mt-1">•</span>
              <input 
                type="text"
                value={obj}
                onChange={(e) => updateObjective(i, e.target.value)}
                className="flex-1 bg-transparent border-b border-transparent hover:border-academic-300 focus:border-academic-500 outline-none"
              />
              <button onClick={() => removeObjective(i)} className="text-gray-400 hover:text-red-500 opacity-0 group-hover/item:opacity-100 transition-opacity">
                  <Trash2 size={14} />
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h3 className="font-bold text-gray-800 mb-2">Usage Instructions</h3>
        <textarea 
          value={fm.usage_instructions}
          onChange={(e) => updateFM('usage_instructions', e.target.value)}
          className="w-full p-4 bg-gray-50 border border-transparent hover:bg-white hover:border-gray-300 focus:bg-white focus:border-academic-500 rounded outline-none text-sm text-gray-600 italic resize-y transition-colors"
          placeholder="Instructions for students..."
        />
      </section>
    </div>
  );
};

const ChapterDraftView: React.FC<{ chapter: ChapterUnit, registry: WorkbookRegistry, onNav: (id: string) => void }> = ({ chapter, registry, onNav }) => (
    <div className="animate-fade-in space-y-8">
        <div className="border-b-4 border-academic-200 pb-6">
            <h1 className="text-5xl font-serif font-bold text-academic-900 mb-2">
                <span className="block text-xl text-academic-500 font-sans font-bold tracking-widest uppercase mb-1">Chapter {chapter.chapter_number}</span>
                {chapter.title}
            </h1>
        </div>
        <div className="bg-blue-50 p-6 rounded-lg border-l-4 border-blue-400">
            <h3 className="font-bold text-blue-900 mb-2">Chapter Objectives</h3>
            <ul className="list-disc pl-5 space-y-1 text-blue-800">
                {chapter.chapter_objectives.map((obj, i) => <li key={i}>{obj}</li>)}
            </ul>
        </div>
        <div>
            <h3 className="text-xl font-bold text-gray-800 mb-4">Table of Contents</h3>
            <div className="space-y-2">
                {chapter.section_order.map(secId => {
                    const sec = registry.sections[secId];
                    if(!sec) return null;
                    return (
                        <button 
                            key={secId} 
                            onClick={() => onNav(secId)}
                            className="w-full text-left p-4 bg-white border border-gray-200 rounded hover:border-academic-300 hover:shadow-sm transition-all flex justify-between items-center group"
                        >
                            <div>
                                <span className="font-bold text-academic-600 mr-2">{sec.section_number}</span>
                                <span className="font-serif text-gray-800 font-medium group-hover:text-academic-800">{sec.title}</span>
                            </div>
                            <ArrowRight size={16} className="text-gray-300 group-hover:text-academic-500 transform group-hover:translate-x-1 transition-all" />
                        </button>
                    )
                })}
            </div>
        </div>
    </div>
);

const SectionDraftView: React.FC<{ section: SectionUnit, registry: WorkbookRegistry, onNav: (id: string) => void }> = ({ section, registry, onNav }) => (
    <div className="animate-fade-in space-y-8">
        <div className="border-b border-gray-200 pb-4">
             <div className="text-academic-500 font-bold uppercase tracking-widest text-sm mb-1">Section {section.section_number}</div>
             <h2 className="text-3xl font-serif font-bold text-gray-900">{section.title}</h2>
        </div>
        <div className="prose max-w-none text-gray-600 italic border-l-4 border-gray-200 pl-4">
            {section.summary || "No summary provided for this section."}
        </div>
        <div className="grid gap-4 mt-8">
            {section.subsection_order.map(subId => {
                const sub = registry.subsections[subId];
                if(!sub) return null;
                // Preview first page content
                const previewText = sub.pages && sub.pages.length > 0 ? sub.pages[0].content : "";
                
                return (
                    <button 
                        key={subId}
                        onClick={() => onNav(subId)}
                        className="text-left p-5 bg-gray-50 rounded-lg hover:bg-white hover:shadow-md border border-transparent hover:border-gray-200 transition-all group"
                    >
                        <div className="text-xs font-mono text-gray-400 mb-1">{sub.subsection_number}</div>
                        <div className="font-bold text-gray-800 text-lg group-hover:text-academic-700">{sub.title}</div>
                        <div className="text-sm text-gray-500 mt-2 line-clamp-2">{previewText.substring(0, 150)}...</div>
                    </button>
                )
            })}
        </div>
    </div>
);

const SubsectionDraftView: React.FC<{ 
    subsection: SubsectionUnit, 
    section: SectionUnit, 
    chapterTitle: string, 
    registry: WorkbookRegistry, 
    onUpdateContent: (subId: string, pageId: string, content: string) => void,
    onUpdateSubsectionSummary: (id: string, s: string) => void,
    onAddPage: (subId: string) => void,
    onDeletePage: (subId: string, pageId: string) => void
}> = ({ subsection, section, chapterTitle, registry, onUpdateContent, onUpdateSubsectionSummary, onAddPage, onDeletePage }) => {
    const { expandContent, loadingId } = useAI();
    const isGenerating = loadingId === subsection.subsection_id;
    const [activePageId, setActivePageId] = useState<string>(subsection.pages[0]?.page_id || "");

    // Ensure active page is valid
    useEffect(() => {
        if (!subsection.pages.find(p => p.page_id === activePageId) && subsection.pages.length > 0) {
            setActivePageId(subsection.pages[0].page_id);
        }
    }, [subsection.pages, activePageId]);

    const activePage = subsection.pages.find(p => p.page_id === activePageId) || subsection.pages[0];

    const handleGenerate = () => {
        if(!activePage) return;
        expandContent(subsection.subsection_id, subsection.title, subsection.summary, `${chapterTitle} > ${section.title}`, (newContent) => {
            onUpdateContent(subsection.subsection_id, activePage.page_id, newContent);
        });
    };

    const handleContentChange = (text: string) => {
        if(!activePage) return;
        onUpdateContent(subsection.subsection_id, activePage.page_id, text);
    };
    
    const handleAddPage = () => {
        onAddPage(subsection.subsection_id);
        // We'll rely on the effect or next render to switch active page or user can click
        // But better UX to switch to it. Since ID is generated in hook, we can't switch immediately without predicting ID.
        // For simplicity, user adds then clicks. Or we can just let them add.
    };

    return (
        <div className="animate-fade-in space-y-8">
            <div className="flex justify-between items-start border-b border-gray-200 pb-4">
                <div>
                    <div className="text-xs font-mono text-gray-400 mb-1">{section.section_number} {section.title} &gt; {subsection.subsection_number}</div>
                    <h2 className="text-2xl font-serif font-bold text-gray-900">{subsection.title}</h2>
                </div>
            </div>

            <div className="grid gap-6">
                {/* Summary / Intent Field */}
                <div className="bg-academic-50 p-4 rounded-lg border border-academic-100">
                    <div className="flex justify-between items-center mb-2">
                        <label className="text-xs font-bold uppercase text-academic-700 tracking-wider flex items-center gap-2">
                            <AlignLeft size={14}/> Page Intent / Summary
                        </label>
                        <button 
                            onClick={handleGenerate}
                            disabled={isGenerating || !subsection.summary}
                            className="flex items-center gap-2 text-xs font-bold text-white bg-academic-600 px-3 py-1.5 rounded hover:bg-academic-700 disabled:opacity-50 transition-colors shadow-sm"
                        >
                            {isGenerating ? <RotateCcw className="animate-spin" size={14} /> : <Sparkles size={14} />}
                            {isGenerating ? "Drafting..." : "Generate Full Page"}
                        </button>
                    </div>
                    <textarea 
                        value={subsection.summary}
                        onChange={(e) => onUpdateSubsectionSummary(subsection.subsection_id, e.target.value)}
                        className="w-full h-24 p-3 bg-white border border-gray-300 rounded text-sm text-gray-700 focus:border-academic-500 focus:ring-1 focus:ring-academic-500 outline-none resize-none"
                        placeholder="Briefly describe what this subsection should cover..."
                    />
                </div>

                {/* Page Management */}
                <div className="flex items-center gap-2 border-b border-gray-200 pb-1 overflow-x-auto">
                    {subsection.pages.map((page, index) => (
                        <div key={page.page_id} className="relative group">
                            <button
                                onClick={() => setActivePageId(page.page_id)}
                                className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors relative top-px border-t border-r border-l ${
                                    activePageId === page.page_id 
                                    ? 'bg-white border-gray-200 text-academic-700 z-10' 
                                    : 'bg-gray-50 border-transparent text-gray-500 hover:bg-gray-100'
                                }`}
                            >
                                Page {index + 1}
                            </button>
                            {subsection.pages.length > 1 && (
                                <button 
                                    onClick={(e) => { e.stopPropagation(); onDeletePage(subsection.subsection_id, page.page_id); }}
                                    className="absolute -top-1 -right-1 bg-red-100 text-red-600 rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
                                    title="Delete Page"
                                >
                                    <X size={10} />
                                </button>
                            )}
                        </div>
                    ))}
                    <button 
                        onClick={handleAddPage}
                        className="px-3 py-2 text-gray-400 hover:text-academic-600 hover:bg-gray-50 rounded transition-colors"
                        title="Add Page"
                    >
                        <Plus size={16} />
                    </button>
                </div>

                {/* Main Content Editor */}
                <div className="space-y-2">
                    <div className="flex justify-between items-center">
                        <label className="text-xs font-bold uppercase text-gray-500 tracking-wider">
                            Page {subsection.pages.findIndex(p => p.page_id === activePageId) + 1} Content
                        </label>
                        <span className="text-xs text-gray-400 font-mono">{activePageId}</span>
                    </div>
                    
                    <textarea 
                        value={activePage?.content || ""}
                        onChange={(e) => handleContentChange(e.target.value)}
                        className="w-full min-h-[600px] p-8 bg-white border border-gray-200 rounded-lg shadow-sm outline-none focus:border-academic-400 focus:ring-4 focus:ring-academic-50 text-gray-800 leading-loose resize-y font-serif text-lg"
                        placeholder="The full text content will appear here..."
                    />
                </div>
                
            </div>

            {/* Exercises Section */}
            {subsection.exercise_ids.length > 0 && (
                <div className="mt-12 pt-8 border-t-2 border-dashed border-gray-200">
                    <h3 className="font-bold text-lg text-gray-800 mb-4 flex items-center gap-2">
                        <Edit3 size={18} /> Exercises
                    </h3>
                    {subsection.exercise_ids.map(exId => {
                        const ex = registry.exercises[exId];
                        return ex ? <ExerciseView key={exId} exercise={ex} /> : null;
                    })}
                </div>
            )}
        </div>
    );
};

const BackMatterView: React.FC<{ registry: WorkbookRegistry }> = ({ registry }) => (
  <div className="space-y-12 animate-fade-in">
    <section>
      <h2 className="text-3xl font-serif font-bold border-b border-gray-200 pb-2 mb-6">Glossary</h2>
      <div className="grid gap-4">
        {registry.manifest.glossary_ids.length === 0 ? (
           <div className="text-gray-400 italic">No glossary terms defined. Use the Import feature in the Skeleton view to add glossary units.</div>
        ) : (
          registry.manifest.glossary_ids.map(id => {
            const item = registry.glossary[id];
            if (!item) return null;
            return (
              <div key={id} className="grid grid-cols-[1fr_3fr] gap-4">
                <div className="font-bold text-academic-800 text-right">{item.term}</div>
                <div className="text-gray-700">{item.definition}</div>
              </div>
            );
          })
        )}
      </div>
    </section>
    <section>
      <h2 className="text-3xl font-serif font-bold border-b border-gray-200 pb-2 mb-6">References</h2>
      <div className="space-y-4">
        {registry.manifest.reference_ids.length === 0 ? (
           <div className="text-gray-400 italic">No references defined.</div>
        ) : (
            registry.manifest.reference_ids.map(id => {
            const ref = registry.references[id];
            if (!ref) return null;
            return (
                <div key={id} className="pl-8 -indent-8 text-gray-800">
                {ref.citation}
                <span className="ml-2 text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">{ref.usage_note}</span>
                </div>
            );
            })
        )}
      </div>
    </section>
  </div>
);

const ExerciseView: React.FC<{ exercise: ExerciseUnit }> = ({ exercise }) => {
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const { checkAnswer } = useAI();

  const handleCheck = async () => {
    if (!answer.trim()) return;
    setIsChecking(true);
    setFeedback(null);
    const resp = await checkAnswer(exercise.prompt, answer, exercise.epistemic_intent);
    setFeedback(resp);
    setIsChecking(false);
  };

  return (
    <div className="my-6 border border-academic-200 rounded-lg overflow-hidden shadow-sm bg-white">
      <div className="bg-academic-50 px-4 py-2 border-b border-academic-100 flex justify-between items-center">
        <span className="text-xs font-bold text-academic-800 uppercase tracking-widest flex items-center gap-2">
          <Edit3 size={12} /> {exercise.type === 'essay' ? 'Essay Prompt' : 'Exercise'}
        </span>
        <span className="text-xs text-academic-400 font-mono">[{exercise.epistemic_intent}]</span>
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