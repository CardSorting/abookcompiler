import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { Book, CheckCircle, FileText, Layers, Edit3, ArrowLeft, ArrowRight } from "lucide-react";

import { useWorkbookRegistry } from "./hooks";
import { DocxService } from "./services";
import { DEFAULT_REGISTRY } from "./constants";

import { ManifestEditor } from "./components/ManifestEditor";
import { StructureEditor } from "./components/StructureEditor";
import { DraftingWorkspace } from "./components/DraftingWorkspace";
import { PublishView } from "./components/PublishView";

// --- Stepper Component ---

const Stepper = ({ currentStep, setStep }: { currentStep: number, setStep: (s: number) => void }) => {
  const steps = [
    { label: "Manifest", icon: FileText },
    { label: "Skeleton", icon: Layers },
    { label: "Drafting", icon: Edit3 },
    { label: "Publish", icon: Book }
  ];

  return (
    <div className="bg-white border-b border-gray-200 px-4 py-4 md:px-8">
      <div className="max-w-4xl mx-auto flex items-center justify-between relative">
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-gray-100 -z-0 rounded-full" />
        <div 
          className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-academic-200 -z-0 rounded-full transition-all duration-500 ease-in-out" 
          style={{ width: `${(currentStep / (steps.length - 1)) * 100}%` }}
        />

        {steps.map((step, index) => {
          const isActive = index === currentStep;
          const isCompleted = index < currentStep;
          const Icon = step.icon;
          
          return (
            <button 
              key={index} 
              onClick={() => setStep(index)}
              className={`relative z-10 flex flex-col items-center gap-2 group focus:outline-none`}
            >
              <div 
                className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300
                  ${isActive 
                    ? 'bg-academic-700 border-academic-700 text-white shadow-lg scale-110' 
                    : isCompleted 
                      ? 'bg-academic-500 border-academic-500 text-white' 
                      : 'bg-white border-gray-200 text-gray-400 group-hover:border-academic-300'
                  }`}
              >
                {isCompleted ? <CheckCircle size={20} /> : <Icon size={20} />}
              </div>
              <span className={`text-xs font-semibold uppercase tracking-wider transition-colors duration-300 ${isActive ? 'text-academic-900' : 'text-gray-400'}`}>
                {step.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

// --- Main App ---

const App = () => {
  const [currentStep, setCurrentStep] = useState(0);
  
  // Custom Hook for State Management
  const { 
    registry, 
    updateManifest, 
    updateAuthor, 
    updateInstitution, 
    updateEpistemicStatus,
    updateSubsectionPageContent,
    addSubsectionPage,
    deleteSubsectionPage,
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
    importUnit
  } = useWorkbookRegistry();

  // Navigation State for Drafting
  // Initialize with empty string if no chapters exist. Using activeUnitId to track Chapter, Section, or Subsection.
  const [activeUnitId, setActiveUnitId] = useState<string>(DEFAULT_REGISTRY.manifest.chapter_order[0] || "");
  const [isFrontMatter, setIsFrontMatter] = useState(false);
  const [isBackMatter, setIsBackMatter] = useState(false);

  const handleNavDrafting = (target: string) => {
    if (target === 'front') {
        setIsFrontMatter(true);
        setIsBackMatter(false);
        setActiveUnitId("");
    } else if (target === 'back') {
        setIsFrontMatter(false);
        setIsBackMatter(true);
        setActiveUnitId("");
    } else {
        setIsFrontMatter(false);
        setIsBackMatter(false);
        setActiveUnitId(target);
    }
  };

  const handleExport = async () => {
    try {
      await DocxService.export(registry);
    } catch(e) {
      console.error("Export failed", e);
      alert("Failed to generate DOCX file.");
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return (
          <ManifestEditor 
            registry={registry} 
            onUpdateManifest={updateManifest}
            onUpdateAuthor={updateAuthor}
            onUpdateInstitution={updateInstitution}
            onUpdateEpistemic={updateEpistemicStatus}
          />
        );
      case 1:
        return (
            <StructureEditor 
                registry={registry} 
                onAddChapter={addChapter}
                onDeleteChapter={deleteChapter}
                onUpdateChapterTitle={updateChapterTitle}
                onAddSection={addSection}
                onDeleteSection={deleteSection}
                onUpdateSectionTitle={updateSectionTitle}
                onAddSubsection={addSubsection}
                onDeleteSubsection={deleteSubsection}
                onUpdateSubsectionTitle={updateSubsectionTitle}
                onImportUnit={importUnit}
            />
        );
      case 2:
        return (
          <DraftingWorkspace 
            registry={registry} 
            activeUnitId={activeUnitId}
            isFrontMatter={isFrontMatter}
            isBackMatter={isBackMatter}
            onNav={handleNavDrafting}
            onUpdateContent={updateSubsectionPageContent}
            onUpdateManifest={updateManifest}
            onUpdateSubsectionSummary={updateSubsectionSummary}
            onAddPage={addSubsectionPage}
            onDeletePage={deleteSubsectionPage}
          />
        );
      case 3:
        return <PublishView registry={registry} onExport={handleExport} onSaveJson={(j) => console.log(j)} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col font-sans text-ink">
      <header className="bg-academic-900 text-white p-4 shadow-md flex justify-between items-center z-20">
        <div className="flex items-center gap-3">
          <Book className="w-6 h-6 text-academic-300" />
          <h1 className="text-xl font-semibold tracking-wide">Academic Workbook Compiler</h1>
        </div>
        <div className="text-xs text-academic-400 font-mono hidden md:block">
           Protocol v1.0 • {registry.manifest.workbook_id}
        </div>
      </header>

      <Stepper currentStep={currentStep} setStep={setCurrentStep} />

      <main className="flex-1 overflow-hidden flex flex-col relative">
        <div className="flex-1 overflow-y-auto bg-gray-100">
           {renderStep()}
        </div>

        <div className="absolute bottom-6 right-6 flex gap-3 z-30">
          <button 
             onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
             disabled={currentStep === 0}
             className="w-12 h-12 rounded-full bg-white shadow-lg border border-gray-200 flex items-center justify-center text-gray-600 hover:text-academic-700 disabled:opacity-50 transition-colors"
          >
             <ArrowLeft size={24} />
          </button>
          <button 
             onClick={() => setCurrentStep(Math.min(3, currentStep + 1))}
             disabled={currentStep === 3}
             className="w-12 h-12 rounded-full bg-academic-700 shadow-lg border border-academic-800 flex items-center justify-center text-white hover:bg-academic-600 disabled:opacity-50 transition-colors"
          >
             <ArrowRight size={24} />
          </button>
        </div>
      </main>
    </div>
  );
};

const root = createRoot(document.getElementById("root")!);
root.render(<App />);