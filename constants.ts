import { WorkbookRegistry } from "./types";

export const DEFAULT_REGISTRY: WorkbookRegistry = {
  manifest: {
    workbook_id: "untitled_workbook",
    title: "Untitled Workbook",
    subtitle: "A New Protocol",
    edition: "1st Edition",
    year: new Date().getFullYear(),
    author: {
      name: "Author Name",
      status: "real"
    },
    institution: {
      name: "Institution Name",
      status: "accredited"
    },
    epistemic_status: {
      field_type: "General",
      authority_basis: "Standard",
      disclaimer: "This is a draft workbook."
    },
    front_matter: {
      preface: "Enter your preface content here.",
      learning_objectives: [
        "Define first objective",
        "Define second objective"
      ],
      usage_instructions: "Instructions for using this workbook."
    },
    chapter_order: [],
    glossary_ids: [],
    reference_ids: []
  },
  chapters: {},
  sections: {},
  subsections: {},
  exercises: {},
  review_questions: {},
  glossary: {},
  references: {}
};