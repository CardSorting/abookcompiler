import { useState } from 'react';
import { WorkbookRegistry, Content, ChapterUnit, SectionUnit } from './types';
import { DEFAULT_REGISTRY } from './constants';
import { AIService } from './services';

// --- Hook for Registry Management ---

export const useWorkbookRegistry = () => {
  const [registry, setRegistry] = useState<WorkbookRegistry>(DEFAULT_REGISTRY);

  const updateManifest = (field: string, value: any) => {
    setRegistry(prev => ({
      ...prev,
      manifest: { ...prev.manifest, [field]: value }
    }));
  };

  const updateAuthor = (field: string, value: string) => {
    setRegistry(prev => ({
      ...prev,
      manifest: { ...prev.manifest, author: { ...prev.manifest.author, [field]: value } }
    }));
  };

  const updateInstitution = (field: string, value: string) => {
    setRegistry(prev => ({
      ...prev,
      manifest: { ...prev.manifest, institution: { ...prev.manifest.institution, [field]: value } }
    }));
  };

  const updateEpistemicStatus = (field: string, value: string) => {
    setRegistry(prev => ({
      ...prev,
      manifest: { ...prev.manifest, epistemic_status: { ...prev.manifest.epistemic_status, [field]: value } }
    }));
  };

  const updateSubsectionContent = (subsectionId: string, newContent: Content) => {
    setRegistry(prev => ({
      ...prev,
      subsections: {
        ...prev.subsections,
        [subsectionId]: {
          ...prev.subsections[subsectionId],
          content: newContent
        }
      }
    }));
  };

  // --- Structural Editing ---

  const addChapter = () => {
    const newId = `ch_${Date.now()}`;
    const nextNum = registry.manifest.chapter_order.length + 1;
    
    const newChapter: ChapterUnit = {
      chapter_id: newId,
      chapter_number: nextNum,
      title: "New Untitled Chapter",
      chapter_objectives: ["Define chapter objectives"],
      section_order: [],
      chapter_exercise_ids: [],
      review_question_ids: [],
      status: "draft"
    };

    setRegistry(prev => ({
      ...prev,
      chapters: { ...prev.chapters, [newId]: newChapter },
      manifest: {
        ...prev.manifest,
        chapter_order: [...prev.manifest.chapter_order, newId]
      }
    }));
  };

  const deleteChapter = (chapterId: string) => {
    setRegistry(prev => {
        // 1. Remove chapter from manifest order
        const newChapterOrder = prev.manifest.chapter_order.filter(id => id !== chapterId);
        
        // 2. Clone maps to mutate
        const newChapters = { ...prev.chapters };
        delete newChapters[chapterId];
        const newSections = { ...prev.sections };

        // 3. Cleanup sections belonging to deleted chapter
        const deletedChapter = prev.chapters[chapterId];
        if (deletedChapter) {
            deletedChapter.section_order.forEach(sid => {
                delete newSections[sid];
                // Note: ideally we also delete subsections, but sections are the primary link here
            });
        }

        // 4. Re-index remaining chapters and their section numbers
        newChapterOrder.forEach((cid, index) => {
            const newChNum = index + 1;
            const ch = newChapters[cid];
            
            // Update Chapter Number
            newChapters[cid] = { ...ch, chapter_number: newChNum };
            
            // Update Section Numbers for this chapter (e.g. 2.1 -> 1.1)
            newChapters[cid].section_order.forEach((sid, sIndex) => {
                const sec = newSections[sid];
                if (sec) {
                    newSections[sid] = {
                        ...sec,
                        section_number: `${newChNum}.${sIndex + 1}`
                    };
                }
            });
        });

        return {
            ...prev,
            manifest: {
                ...prev.manifest,
                chapter_order: newChapterOrder
            },
            chapters: newChapters,
            sections: newSections
        };
    });
  };

  const updateChapterTitle = (chapterId: string, title: string) => {
      setRegistry(prev => ({
          ...prev,
          chapters: {
              ...prev.chapters,
              [chapterId]: {
                  ...prev.chapters[chapterId],
                  title
              }
          }
      }));
  };

  const addSection = (chapterId: string) => {
    const chapter = registry.chapters[chapterId];
    if (!chapter) return;

    const newId = `sec_${Date.now()}`;
    const nextNum = `${chapter.chapter_number}.${chapter.section_order.length + 1}`;

    const newSection: SectionUnit = {
      section_id: newId,
      chapter_id: chapterId,
      section_number: nextNum,
      title: "New Untitled Section",
      subsection_order: [],
      summary: "Section summary placeholder."
    };

    setRegistry(prev => ({
      ...prev,
      sections: { ...prev.sections, [newId]: newSection },
      chapters: {
        ...prev.chapters,
        [chapterId]: {
          ...prev.chapters[chapterId],
          section_order: [...prev.chapters[chapterId].section_order, newId]
        }
      }
    }));
  };

  const deleteSection = (sectionId: string) => {
      setRegistry(prev => {
          const section = prev.sections[sectionId];
          if (!section) return prev;
          
          const chapterId = section.chapter_id;
          const chapter = prev.chapters[chapterId];
          
          // 1. Remove from chapter's section_order
          const newSectionOrder = chapter.section_order.filter(id => id !== sectionId);
          
          // 2. Update chapter with new order
          const newChapters = {
              ...prev.chapters,
              [chapterId]: {
                  ...chapter,
                  section_order: newSectionOrder
              }
          };

          // 3. Remove section object
          const newSections = { ...prev.sections };
          delete newSections[sectionId];

          // 4. Re-index sibling sections
          newSectionOrder.forEach((sid, index) => {
              const sec = newSections[sid];
              const expectedNum = `${chapter.chapter_number}.${index + 1}`;
              if (sec.section_number !== expectedNum) {
                  newSections[sid] = { ...sec, section_number: expectedNum };
              }
          });

          return {
              ...prev,
              chapters: newChapters,
              sections: newSections
          };
      });
  };

  const updateSectionTitle = (sectionId: string, title: string) => {
      setRegistry(prev => ({
          ...prev,
          sections: {
              ...prev.sections,
              [sectionId]: {
                  ...prev.sections[sectionId],
                  title
              }
          }
      }));
  };

  const importUnit = (jsonString: string): { success: boolean, message: string } => {
    let parsed: any;
    try {
      // Attempt 1: Direct Parse
      parsed = JSON.parse(jsonString);
    } catch (e) {
      // Attempt 2: Extract JSON substring if surrounded by text
      const jsonMatch = jsonString.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
      if (jsonMatch) {
         try {
             parsed = JSON.parse(jsonMatch[0]);
         } catch (e2) {
             // Attempt 3: Try to wrap concatenated objects e.g. {...} {...} into an array
             const fixed = `[${jsonString.replace(/\}\s*\{/g, '},{')}]`;
             try {
                 const fixedMatch = fixed.match(/\[[\s\S]*\]/);
                 parsed = JSON.parse(fixedMatch ? fixedMatch[0] : fixed);
             } catch(e3) {
                 return { success: false, message: "Invalid JSON format." };
             }
         }
      } else {
         return { success: false, message: "No JSON found in input." };
      }
    }
    
    // Normalize to array
    const units = Array.isArray(parsed) ? parsed : [parsed];
    let updateCount = 0;

    setRegistry(prev => {
        const next = { ...prev };
        // Deep copies of mutable structures
        next.manifest = { ...prev.manifest, chapter_order: [...prev.manifest.chapter_order], glossary_ids: [...prev.manifest.glossary_ids] };
        next.chapters = { ...prev.chapters };
        next.sections = { ...prev.sections };
        next.subsections = { ...prev.subsections };
        next.exercises = { ...prev.exercises };
        next.review_questions = { ...prev.review_questions };
        next.glossary = { ...prev.glossary };

        units.forEach((unitObj: any) => {
             // 1. Chapter
             if (unitObj.chapter_unit) {
                 const u = unitObj.chapter_unit;
                 if(!u.section_order) u.section_order = [];
                 if(!u.chapter_exercise_ids) u.chapter_exercise_ids = [];
                 if(!u.review_question_ids) u.review_question_ids = [];
                 
                 next.chapters[u.chapter_id] = u;
                 if (!next.manifest.chapter_order.includes(u.chapter_id)) {
                     next.manifest.chapter_order.push(u.chapter_id);
                 }
                 updateCount++;
             }
             
             // 2. Section
             if (unitObj.section_unit) {
                 const u = unitObj.section_unit;
                 if(!u.subsection_order) u.subsection_order = [];
                 
                 next.sections[u.section_id] = u;
                 const ch = next.chapters[u.chapter_id];
                 if (ch) {
                     const currentCh = next.chapters[u.chapter_id];
                     if (!currentCh.section_order.includes(u.section_id)) {
                         next.chapters[u.chapter_id] = {
                             ...currentCh,
                             section_order: [...currentCh.section_order, u.section_id]
                         };
                     }
                 }
                 updateCount++;
             }

             // 3. Subsection
             if (unitObj.subsection_unit) {
                 const u = unitObj.subsection_unit;
                 if(!u.exercise_ids) u.exercise_ids = [];

                 next.subsections[u.subsection_id] = u;
                 const sec = next.sections[u.section_id];
                 if (sec) {
                     const currentSec = next.sections[u.section_id];
                     if (!currentSec.subsection_order.includes(u.subsection_id)) {
                         next.sections[u.section_id] = {
                             ...currentSec,
                             subsection_order: [...currentSec.subsection_order, u.subsection_id]
                         };
                     }
                 }
                 updateCount++;
             }

             // 4. Exercise
             if (unitObj.exercise_unit) {
                 const u = unitObj.exercise_unit;
                 next.exercises[u.exercise_id] = u;
                 updateCount++;
             }

             // 5. Review Question
             if (unitObj.review_question_unit) {
                 const u = unitObj.review_question_unit;
                 next.review_questions[u.review_question_id] = u;
                 const ch = next.chapters[u.chapter_id];
                 if (ch) {
                    const currentCh = next.chapters[u.chapter_id];
                    if (!currentCh.review_question_ids.includes(u.review_question_id)) {
                         next.chapters[u.chapter_id] = {
                             ...currentCh,
                             review_question_ids: [...currentCh.review_question_ids, u.review_question_id]
                         };
                    }
                 }
                 updateCount++;
             }
             
             // 6. Glossary
             if (unitObj.glossary_unit) {
                 const u = unitObj.glossary_unit;
                 next.glossary[u.glossary_id] = u;
                 if(!next.manifest.glossary_ids.includes(u.glossary_id)) {
                     next.manifest.glossary_ids.push(u.glossary_id);
                 }
                 updateCount++;
             }
        });
        
        return next;
    });
    
    if (updateCount === 0) return { success: false, message: "No recognized units found." };
    return { success: true, message: `Imported ${updateCount} units successfully.` };
  };

  // Full replacement (e.g., from JSON load)
  const loadRegistry = (newRegistry: WorkbookRegistry) => {
    setRegistry(newRegistry);
  };

  return {
    registry,
    updateManifest,
    updateAuthor,
    updateInstitution,
    updateEpistemicStatus,
    updateSubsectionContent,
    addChapter,
    deleteChapter,
    updateChapterTitle,
    addSection,
    deleteSection,
    updateSectionTitle,
    importUnit,
    loadRegistry
  };
};

// --- Hook for AI Interaction ---

export const useAI = () => {
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const aiService = new AIService();

  const expandContent = async (
    subId: string, 
    topic: string, 
    context: string, 
    onSuccess: (content: Content) => void
  ) => {
    setLoadingId(subId);
    try {
      const content = await aiService.expandSubsection(topic, context);
      if (content) {
        onSuccess(content);
      }
    } catch (e) {
      alert("Failed to generate content. Ensure API Key is set.");
    } finally {
      setLoadingId(null);
    }
  };

  const checkAnswer = async (
    question: string,
    answer: string,
    intent: string
  ): Promise<string> => {
    return await aiService.checkAnswer(question, answer, intent);
  };

  return {
    loadingId,
    expandContent,
    checkAnswer
  };
};