import { useState, useCallback } from 'react';
import { WorkbookRegistry, Content, ChapterUnit, SectionUnit, SubsectionUnit } from './types';
import { DEFAULT_REGISTRY } from './constants';
import { AIService } from './services';

// --- Registry Modifiers (Pure Logic) ---

const RegistryModifiers = {
  addChapter: (registry: WorkbookRegistry): WorkbookRegistry => {
    const newId = `ch_${Date.now()}`;
    // Calculate next number based on manifest order length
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

    return {
      ...registry,
      chapters: { ...registry.chapters, [newId]: newChapter },
      manifest: {
        ...registry.manifest,
        chapter_order: [...registry.manifest.chapter_order, newId]
      }
    };
  },

  deleteChapter: (registry: WorkbookRegistry, chapterId: string): WorkbookRegistry => {
    // 1. Filter Manifest
    const newChapterOrder = registry.manifest.chapter_order.filter(id => id !== chapterId);
    
    // 2. Prepare new maps
    const newChapters = { ...registry.chapters };
    const newSections = { ...registry.sections };
    const newSubsections = { ...registry.subsections }; // Need to clean up subsections too
    
    // Remove target chapter
    const targetChapter = newChapters[chapterId];
    if (targetChapter) {
        // Cleanup associated sections and their subsections
        targetChapter.section_order.forEach(sid => {
            const sec = newSections[sid];
            if (sec) {
                sec.subsection_order.forEach(subId => delete newSubsections[subId]);
            }
            delete newSections[sid];
        });
    }
    delete newChapters[chapterId];

    // 3. Re-index remaining chapters
    newChapterOrder.forEach((cid, index) => {
        const chapter = newChapters[cid];
        if (!chapter) return;

        const newChNum = index + 1;

        // Re-index sections within this chapter
        const newSectionOrder: string[] = [];
        const currentSectionOrder = chapter.section_order || [];

        currentSectionOrder.forEach((sid, sIndex) => {
            const section = newSections[sid];
            if (section) {
                const newSecNum = `${newChNum}.${sIndex + 1}`;
                if (section.section_number !== newSecNum) {
                    newSections[sid] = { ...section, section_number: newSecNum };
                    // Re-index subsections for this section
                    section.subsection_order.forEach((subId, subIndex) => {
                        const sub = newSubsections[subId];
                        if (sub) {
                             newSubsections[subId] = { 
                                 ...sub, 
                                 subsection_number: `${newSecNum}.${subIndex + 1}` 
                             };
                        }
                    });
                }
                newSectionOrder.push(sid);
            }
        });

        // Update Chapter
        newChapters[cid] = {
            ...chapter,
            chapter_number: newChNum,
            section_order: newSectionOrder
        };
    });

    return {
        ...registry,
        manifest: { ...registry.manifest, chapter_order: newChapterOrder },
        chapters: newChapters,
        sections: newSections,
        subsections: newSubsections
    };
  },

  addSection: (registry: WorkbookRegistry, chapterId: string): WorkbookRegistry => {
    const chapter = registry.chapters[chapterId];
    if (!chapter) return registry;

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

    return {
      ...registry,
      sections: { ...registry.sections, [newId]: newSection },
      chapters: {
        ...registry.chapters,
        [chapterId]: {
          ...chapter,
          section_order: [...chapter.section_order, newId]
        }
      }
    };
  },

  deleteSection: (registry: WorkbookRegistry, sectionId: string): WorkbookRegistry => {
    const section = registry.sections[sectionId];
    if (!section) return registry; // Safety check

    const { chapter_id } = section;
    const chapter = registry.chapters[chapter_id];
    
    // Remove section from map
    const newSections = { ...registry.sections };
    const newSubsections = { ...registry.subsections };

    // Cleanup subsections
    section.subsection_order.forEach(subId => delete newSubsections[subId]);
    delete newSections[sectionId];

    // If chapter is missing, just return
    if (!chapter) return { ...registry, sections: newSections, subsections: newSubsections };

    // Update Chapter Order
    const oldOrder = chapter.section_order || [];
    const newSectionOrder = oldOrder.filter(id => id !== sectionId);

    // Re-index remaining sections in this chapter
    const validSectionOrder: string[] = [];
    newSectionOrder.forEach((sid, index) => {
        const s = newSections[sid];
        if (s) {
            const newNum = `${chapter.chapter_number}.${index + 1}`;
            if (s.section_number !== newNum) {
                newSections[sid] = { ...s, section_number: newNum };
                 // Re-index subsections
                s.subsection_order.forEach((subId, subIndex) => {
                    const sub = newSubsections[subId];
                    if (sub) {
                            newSubsections[subId] = { 
                                ...sub, 
                                subsection_number: `${newNum}.${subIndex + 1}` 
                            };
                    }
                });
            }
            validSectionOrder.push(sid);
        }
    });

    const newChapters = {
        ...registry.chapters,
        [chapter_id]: {
            ...chapter,
            section_order: validSectionOrder
        }
    };

    return {
        ...registry,
        chapters: newChapters,
        sections: newSections,
        subsections: newSubsections
    };
  },

  addSubsection: (registry: WorkbookRegistry, sectionId: string): WorkbookRegistry => {
      const section = registry.sections[sectionId];
      if (!section) return registry;

      const newId = `sub_${Date.now()}`;
      const nextNum = `${section.section_number}.${section.subsection_order.length + 1}`;

      const newSubsection: SubsectionUnit = {
          subsection_id: newId,
          section_id: sectionId,
          subsection_number: nextNum,
          title: "New Untitled Subsection",
          summary: "",
          content: { explanation: "", examples: [] },
          exercise_ids: []
      };

      return {
          ...registry,
          subsections: { ...registry.subsections, [newId]: newSubsection },
          sections: {
              ...registry.sections,
              [sectionId]: {
                  ...section,
                  subsection_order: [...section.subsection_order, newId]
              }
          }
      };
  },

  deleteSubsection: (registry: WorkbookRegistry, subsectionId: string): WorkbookRegistry => {
      const subsection = registry.subsections[subsectionId];
      if (!subsection) return registry;

      const { section_id } = subsection;
      const section = registry.sections[section_id];
      
      const newSubsections = { ...registry.subsections };
      delete newSubsections[subsectionId];

      if (!section) return { ...registry, subsections: newSubsections };

      const newOrder = section.subsection_order.filter(id => id !== subsectionId);
      
      // Re-index siblings
      const newSections = { ...registry.sections };
      const validOrder: string[] = [];
      
      newOrder.forEach((subId, index) => {
          const sub = newSubsections[subId];
          if(sub) {
              const newNum = `${section.section_number}.${index + 1}`;
              if (sub.subsection_number !== newNum) {
                  newSubsections[subId] = { ...sub, subsection_number: newNum };
              }
              validOrder.push(subId);
          }
      });

      newSections[section_id] = {
          ...section,
          subsection_order: validOrder
      };

      return {
          ...registry,
          sections: newSections,
          subsections: newSubsections
      };
  }
};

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
  
  const updateSubsectionSummary = (subsectionId: string, summary: string) => {
    setRegistry(prev => ({
      ...prev,
      subsections: {
        ...prev.subsections,
        [subsectionId]: {
          ...prev.subsections[subsectionId],
          summary
        }
      }
    }));
  };

  // --- Structural Editing Wrappers ---

  const addChapter = () => {
    setRegistry(prev => RegistryModifiers.addChapter(prev));
  };

  const deleteChapter = (chapterId: string) => {
    setRegistry(prev => RegistryModifiers.deleteChapter(prev, chapterId));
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
    setRegistry(prev => RegistryModifiers.addSection(prev, chapterId));
  };

  const deleteSection = (sectionId: string) => {
    setRegistry(prev => RegistryModifiers.deleteSection(prev, sectionId));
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

  const addSubsection = (sectionId: string) => {
      setRegistry(prev => RegistryModifiers.addSubsection(prev, sectionId));
  };

  const deleteSubsection = (subsectionId: string) => {
      setRegistry(prev => RegistryModifiers.deleteSubsection(prev, subsectionId));
  };

  const updateSubsectionTitle = (subsectionId: string, title: string) => {
      setRegistry(prev => ({
          ...prev,
          subsections: {
              ...prev.subsections,
              [subsectionId]: {
                  ...prev.subsections[subsectionId],
                  title
              }
          }
      }));
  };

  const importUnit = (jsonString: string): { success: boolean, message: string } => {
    let parsed: any;
    try {
      parsed = JSON.parse(jsonString);
    } catch (e) {
      const jsonMatch = jsonString.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
      if (jsonMatch) {
         try {
             parsed = JSON.parse(jsonMatch[0]);
         } catch (e2) {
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
    
    const units = Array.isArray(parsed) ? parsed : [parsed];
    let updateCount = 0;

    setRegistry(prev => {
        const next = { ...prev };
        // Deep copies of mutable structures
        next.manifest = { 
            ...prev.manifest, 
            chapter_order: [...prev.manifest.chapter_order], 
            glossary_ids: [...prev.manifest.glossary_ids],
            reference_ids: [...prev.manifest.reference_ids],
            front_matter: { ...prev.manifest.front_matter }
        };
        next.chapters = { ...prev.chapters };
        next.sections = { ...prev.sections };
        next.subsections = { ...prev.subsections };
        next.exercises = { ...prev.exercises };
        next.review_questions = { ...prev.review_questions };
        next.glossary = { ...prev.glossary };
        next.references = { ...prev.references };

        units.forEach((unitObj: any) => {
             // 1. Chapter
             if (unitObj.chapter_unit) {
                 const u = unitObj.chapter_unit;
                 
                 // Initialize arrays if missing
                 if(!u.section_order) u.section_order = [];
                 if(!u.chapter_exercise_ids) u.chapter_exercise_ids = [];
                 if(!u.review_question_ids) u.review_question_ids = [];

                 // Handle Nested Sections Map (Convert to SectionUnits)
                 if (u.sections && typeof u.sections === 'object') {
                     const sectionKeys = Object.keys(u.sections);
                     
                     // If section_order is missing but sections exist, populate order from keys
                     if (u.section_order.length === 0) {
                         u.section_order = sectionKeys;
                     }

                     sectionKeys.forEach((secId) => {
                         const secData = u.sections[secId];
                         // Determine numbering based on order
                         const idx = u.section_order.indexOf(secId);
                         const secNum = idx !== -1 ? `${u.chapter_number}.${idx + 1}` : "";

                         // Construct the SectionUnit
                         const newSec: SectionUnit = {
                             section_id: secId,
                             chapter_id: u.chapter_id,
                             section_number: secNum,
                             title: secData.title || "Untitled Section",
                             subsection_order: [],
                             // Map 'body' to summary if available, as per user's JSON structure
                             summary: secData.summary || secData.body || ""
                         };
                         
                         next.sections[secId] = newSec;
                         updateCount++;
                     });
                     
                     // Clean up the non-standard property
                     delete u.sections;
                 }
                 
                 next.chapters[u.chapter_id] = u;
                 if (!next.manifest.chapter_order.includes(u.chapter_id)) {
                     next.manifest.chapter_order.push(u.chapter_id);
                 }
                 updateCount++;
             }
             
             // 2. Section (Standalone)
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
                 if(!u.summary) u.summary = "";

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

             // 7. Reference
             if (unitObj.reference_unit) {
                 const u = unitObj.reference_unit;
                 next.references[u.reference_id] = u;
                 if(!next.manifest.reference_ids.includes(u.reference_id)) {
                     next.manifest.reference_ids.push(u.reference_id);
                 }
                 updateCount++;
             }

             // 8. Front Matter (Update)
             if (unitObj.front_matter) {
                 next.manifest.front_matter = {
                     ...next.manifest.front_matter,
                     ...unitObj.front_matter
                 };
                 updateCount++;
             }
        });
        
        return next;
    });
    
    if (updateCount === 0) return { success: false, message: "No recognized units found." };
    return { success: true, message: `Imported ${updateCount} units successfully.` };
  };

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
    updateSubsectionSummary,
    addChapter,
    deleteChapter,
    updateChapterTitle,
    addSection,
    deleteSection,
    updateSectionTitle,
    addSubsection,
    deleteSubsection,
    updateSubsectionTitle,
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
    summary: string,
    context: string, 
    onSuccess: (content: Content) => void
  ) => {
    setLoadingId(subId);
    try {
      const content = await aiService.expandSubsection(topic, summary, context);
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