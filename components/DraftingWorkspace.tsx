import React, { useState } from 'react';
import { Menu, Book, CheckCircle, RotateCcw, Sparkles, ArrowRight, Edit3, MessageSquare, Plus, Trash2 } from 'lucide-react';
import { WorkbookRegistry, ChapterUnit, Content, ExerciseUnit, WorkbookManifest } from '../types';
import { useAI } from '../hooks';

interface WorkspaceProps {
  registry: WorkbookRegistry;
  activeChapterId: string;
  isFrontMatter: boolean;
  isBackMatter: boolean;
  onNav: (target: string) => void;
  onUpdateContent: (id: string, c: Content) => void;
  onUpdateManifest: (field: string, value: any) => void;
}

export const DraftingWorkspace: React.FC<WorkspaceProps> = ({ 
  registry, activeChapterId, isFrontMatter, isBackMatter, onNav, onUpdateContent, onUpdateManifest 
}) => {
  const [showNav, setShowNav] = useState(true);
  const currentChapter = registry.chapters[activeChapterId];

  return (
    <div className="flex w-full h-full animate-fade-in">
      <aside className={`${showNav ? 'w-72' : 'w-0'} bg-white border-r border-gray-200 transition-all duration-300 overflow-y-auto flex-shrink-0 relative z-10`}>
        <div className="p-6">
          <div className="mb-6">
             <h3 className="font-bold text-gray-400 text-xs uppercase tracking-wider mb-2">Drafting Navigation</h3>
             <h2 className="font-serif font-bold text-academic-900 leading-tight">{registry.manifest.title}</h2>
          </div>
          
          <nav className="space-y-1">
             <button
               onClick={() => onNav('front')} 
               className={`w-full text-left px-3 py-2 text-sm rounded-md transition-colors ${isFrontMatter ? 'bg-academic-100 text-academic-900 font-semibold' : 'text-gray-600 hover:bg-gray-50'}`}
             >
               Front Matter
             </button>
             {registry.manifest.chapter_order.map((chapterId) => {
               const chapter = registry.chapters[chapterId];
               if (!chapter) return null;
               return (
                <button
                    key={chapterId}
                    onClick={() => onNav(chapterId)}
                    className={`w-full text-left px-3 py-2 text-sm rounded-md transition-colors flex items-start gap-2 ${activeChapterId === chapterId ? 'bg-academic-100 text-academic-900 font-semibold' : 'text-gray-600 hover:bg-gray-50'}`}
                >
                    <span className="opacity-50 font-mono mt-0.5">{chapter.chapter_number}.</span>
                    <span>{chapter.title}</span>
                </button>
               );
             })}
             <button
               onClick={() => onNav('back')} 
               className={`w-full text-left px-3 py-2 text-sm rounded-md transition-colors ${isBackMatter ? 'bg-academic-100 text-academic-900 font-semibold' : 'text-gray-600 hover:bg-gray-50'}`}
             >
               Back Matter
             </button>
          </nav>
        </div>
      </aside>

      <button 
        onClick={() => setShowNav(!showNav)}
        className="absolute left-4 top-4 z-20 p-2 bg-white rounded shadow border border-gray-200 text-gray-500 hover:text-academic-700"
      >
        <Menu size={16} />
      </button>

      <div className="flex-1 bg-gray-100 overflow-y-auto p-4 md:p-8 flex justify-center">
        <div className="max-w-4xl w-full bg-paper min-h-[90vh] p-8 md:p-16 workbook-shadow relative text-ink mb-20">
            {isFrontMatter && <FrontMatterView manifest={registry.manifest} onUpdateManifest={onUpdateManifest} />}
            {isBackMatter && <BackMatterView registry={registry} />}
            {!isFrontMatter && !isBackMatter && currentChapter && (
              <ChapterView 
                registry={registry}
                chapter={currentChapter} 
                onUpdateContent={onUpdateContent} 
              />
            )}
            {!isFrontMatter && !isBackMatter && !currentChapter && (
              <div className="flex items-center justify-center h-full text-gray-400 italic">Select a chapter to begin drafting</div>
            )}
        </div>
      </div>
    </div>
  );
};

const FrontMatterView: React.FC<{ manifest: WorkbookManifest, onUpdateManifest: (f: string, v: any) => void }> = ({ manifest, onUpdateManifest }) => {
  const fm = manifest.front_matter;

  const updateFM = (field: string, value: any) => {
    onUpdateManifest('front_matter', {
      ...fm,
      [field]: value
    });
  };

  const addObjective = () => {
    updateFM('learning_objectives', [...fm.learning_objectives, "New Objective"]);
  };

  const updateObjective = (idx: number, val: string) => {
    const newObjs = [...fm.learning_objectives];
    newObjs[idx] = val;
    updateFM('learning_objectives', newObjs);
  };

  const removeObjective = (idx: number) => {
    const newObjs = fm.learning_objectives.filter((_, i) => i !== idx);
    updateFM('learning_objectives', newObjs);
  };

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

const ChapterView: React.FC<{ registry: WorkbookRegistry, chapter: ChapterUnit, onUpdateContent: (id: string, c: Content) => void }> = ({ registry, chapter, onUpdateContent }) => {
  const { expandContent, loadingId } = useAI();

  const handleExpand = (subId: string, topic: string) => {
    expandContent(subId, topic, chapter.title, (newContent) => {
      onUpdateContent(subId, newContent);
    });
  };

  return (
    <div className="space-y-12 animate-fade-in">
       <div className="border-b-4 border-academic-200 pb-4">
          <h1 className="text-5xl font-serif font-bold text-academic-900 mb-2">
            <span className="block text-xl text-academic-500 font-sans font-bold tracking-widest uppercase mb-1">Chapter {chapter.chapter_number}</span>
            {chapter.title}
          </h1>
       </div>
       <div className="bg-blue-50 p-6 rounded-lg border-l-4 border-blue-400">
         <h3 className="font-bold text-blue-900 mb-2">Objectives</h3>
         <ul className="list-disc pl-5 space-y-1 text-blue-800">
            {chapter.chapter_objectives.map((obj, i) => <li key={i}>{obj}</li>)}
         </ul>
       </div>
       <div className="space-y-10">
          {chapter.section_order.map(secId => {
              const section = registry.sections[secId];
              if (!section) return null;
              return (
                  <section key={secId}>
                      <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-baseline gap-3">
                         <span className="text-academic-300 text-lg">{section.section_number}</span>
                         {section.title}
                      </h2>
                      <p className="text-gray-600 italic mb-6 border-l-2 border-gray-200 pl-4">{section.summary}</p>
                      <div className="space-y-8 pl-4 border-l border-gray-100">
                          {section.subsection_order.map(subId => {
                              const sub = registry.subsections[subId];
                              if (!sub) return null;
                              const isExpanding = loadingId === subId;
                              return (
                                  <div key={subId} className="group">
                                      <div className="flex justify-between items-baseline mb-2">
                                         <h3 className="text-xl font-serif font-bold text-gray-900">
                                            <span className="text-sm font-sans text-gray-400 mr-2">{sub.subsection_number}</span>
                                            {sub.title}
                                         </h3>
                                         <button 
                                            onClick={() => handleExpand(subId, sub.title)}
                                            disabled={isExpanding}
                                            className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 text-xs font-bold text-academic-600 bg-academic-50 px-2 py-1 rounded hover:bg-academic-100 disabled:opacity-50"
                                         >
                                            {isExpanding ? <RotateCcw className="animate-spin" size={12} /> : <Sparkles size={12} />}
                                            {isExpanding ? "Generating..." : "Expand with AI"}
                                         </button>
                                      </div>
                                      <div className="prose prose-sm max-w-none text-gray-700">
                                          <p className="mb-4 whitespace-pre-line">{sub.content.explanation}</p>
                                          {sub.content.examples?.length > 0 && (
                                              <div className="bg-gray-50 p-4 rounded text-sm border border-gray-100">
                                                  <span className="font-bold text-gray-500 text-xs uppercase block mb-2">Examples</span>
                                                  <ul className="space-y-2">
                                                      {sub.content.examples.map((ex, k) => (
                                                          <li key={k} className="flex gap-2">
                                                              <ArrowRight size={14} className="mt-1 text-academic-400 flex-shrink-0" />
                                                              <span>{ex}</span>
                                                          </li>
                                                      ))}
                                                  </ul>
                                              </div>
                                          )}
                                      </div>
                                      {sub.exercise_ids?.map(exId => {
                                        const ex = registry.exercises[exId];
                                        return ex ? <ExerciseView key={exId} exercise={ex} /> : null;
                                      })}
                                  </div>
                              );
                          })}
                      </div>
                  </section>
              );
          })}
       </div>
    </div>
  );
};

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