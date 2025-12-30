// --- Protocol Types (Normalized) ---

export interface WorkbookManifest {
  workbook_id: string;
  title: string;
  subtitle: string;
  edition: string;
  year: number;
  author: {
    name: string;
    status: string;
  };
  institution: {
    name: string;
    status: string;
  };
  epistemic_status: {
    field_type: string;
    authority_basis: string;
    disclaimer: string;
  };
  chapter_order: string[]; // List of Chapter IDs
  glossary_ids: string[];
  reference_ids: string[];
  front_matter: {
    preface: string;
    learning_objectives: string[];
    usage_instructions: string;
  };
}

export interface ChapterUnit {
  chapter_id: string;
  chapter_number: number;
  title: string;
  chapter_objectives: string[];
  section_order: string[]; // List of Section IDs
  chapter_exercise_ids: string[]; // List of Exercise IDs
  review_question_ids: string[]; // List of Review Question IDs
  status: string;
}

export interface SectionUnit {
  section_id: string;
  chapter_id: string;
  section_number: string;
  title: string;
  subsection_order: string[]; // List of Subsection IDs
  summary: string;
}

export interface SubsectionPage {
  page_id: string;
  content: string;
}

export interface SubsectionUnit {
  subsection_id: string;
  section_id: string;
  subsection_number: string;
  title: string;
  summary: string; // The intent/brief for the subsection
  pages: SubsectionPage[]; // List of content pages
  exercise_ids: string[]; // List of Exercise IDs
}

export interface ExerciseUnit {
  exercise_id: string;
  type: string;
  prompt: string;
  epistemic_intent: string;
}

export interface ReviewQuestionUnit {
  review_question_id: string;
  chapter_id: string;
  prompt: string;
}

export interface GlossaryUnit {
  glossary_id: string;
  term: string;
  definition: string;
}

export interface ReferenceUnit {
  reference_id: string;
  citation: string;
  usage_note: string;
}

// The Registry (Database)
export interface WorkbookRegistry {
  manifest: WorkbookManifest;
  chapters: Record<string, ChapterUnit>;
  sections: Record<string, SectionUnit>;
  subsections: Record<string, SubsectionUnit>;
  exercises: Record<string, ExerciseUnit>;
  review_questions: Record<string, ReviewQuestionUnit>;
  glossary: Record<string, GlossaryUnit>;
  references: Record<string, ReferenceUnit>;
}