import { useState } from 'react';
import { WorkbookRegistry, Content } from './types';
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
