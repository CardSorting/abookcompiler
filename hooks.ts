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
    const nextNum = Object.keys(registry.chapters).length + 1;
    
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
        
        // 2. Remove chapter object
        const newChapters = { ...prev.chapters };
        delete newChapters[chapterId];

        return {
            ...prev,
            manifest: {
                ...prev.manifest,
                chapter_order: newChapterOrder
            },
            chapters: newChapters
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
          
          // 1. Remove section from chapter's section_order
          const newChapters = {
              ...prev.chapters,
              [chapterId]: {
                  ...prev.chapters[chapterId],
                  section_order: prev.chapters[chapterId].section_order.filter(id => id !== sectionId)
              }
          };

          // 2. Remove section object
          const newSections = { ...prev.sections };
          delete newSections[sectionId];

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

  const importUnit = (jsonString: string): boolean => {
    try {
      const parsed = JSON.parse(jsonString);
      
      setRegistry(prev => {
        const next = { ...prev };
        // Deep copy nested structures we intend to mutate
        next.manifest = { ...prev.manifest, chapter_order: [...prev.manifest.chapter_order], glossary_ids: [...prev.manifest.glossary_ids] };
        next.chapters = { ...prev.chapters };
        next.sections = { ...prev.sections };
        next.subsections = { ...prev.subsections };
        next.exercises = { ...prev.exercises };
        next.review_questions = { ...prev.review_questions };
        next.glossary = { ...prev.glossary };

        // 1. Chapter Unit
        if (parsed.chapter_unit) {
            const u = parsed.chapter_unit;
            next.chapters[u.chapter_id] = u;
            if (!next.manifest.chapter_order.includes(u.chapter_id)) {
                next.manifest.chapter_order.push(u.chapter_id);
            }
        }

        // 2. Section Unit
        if (parsed.section_unit) {
            const u = parsed.section_unit;
            next.sections[u.section_id] = u;
            const ch = next.chapters[u.chapter_id];
            if (ch) {
                const newCh = { ...ch, section_order: [...ch.section_order] };
                if (!newCh.section_order.includes(u.section_id)) {
                    newCh.section_order.push(u.section_id);
                }
                next.chapters[u.chapter_id] = newCh;
            }
        }

        // 3. Subsection Unit
        if (parsed.subsection_unit) {
            const u = parsed.subsection_unit;
            next.subsections[u.subsection_id] = u;
            const sec = next.sections[u.section_id];
            if (sec) {
                const newSec = { ...sec, subsection_order: [...sec.subsection_order] };
                if (!newSec.subsection_order.includes(u.subsection_id)) {
                    newSec.subsection_order.push(u.subsection_id);
                }
                next.sections[u.section_id] = newSec;
            }
        }

        // 4. Exercise Unit
        if (parsed.exercise_unit) {
            const u = parsed.exercise_unit;
            next.exercises[u.exercise_id] = u;
        }

        // 5. Review Question Unit
        if (parsed.review_question_unit) {
            const u = parsed.review_question_unit;
            next.review_questions[u.review_question_id] = u;
            const ch = next.chapters[u.chapter_id];
            if (ch) {
                const newCh = { ...ch, review_question_ids: [...ch.review_question_ids] };
                if (!newCh.review_question_ids.includes(u.review_question_id)) {
                    newCh.review_question_ids.push(u.review_question_id);
                }
                next.chapters[u.chapter_id] = newCh;
            }
        }

        // 6. Glossary Unit
        if (parsed.glossary_unit) {
            const u = parsed.glossary_unit;
            next.glossary[u.glossary_id] = u;
            if (!next.manifest.glossary_ids.includes(u.glossary_id)) {
                next.manifest.glossary_ids.push(u.glossary_id);
            }
        }

        return next;
      });
      return true;
    } catch (e) {
      console.error("Import failed", e);
      return false;
    }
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
