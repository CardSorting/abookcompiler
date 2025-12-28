import { WorkbookRegistry } from "./types";

export const DEFAULT_REGISTRY: WorkbookRegistry = {
  manifest: {
    workbook_id: "foundations_of_cognitive_systems",
    title: "Foundations of Cognitive Systems",
    subtitle: "An Applied Academic Workbook",
    edition: "1st Edition",
    year: 2026,
    author: {
      name: "Dr. Elena Vance",
      status: "fictional"
    },
    institution: {
      name: "Polytechnic Institute of Technology",
      status: "hypothetical"
    },
    epistemic_status: {
      field_type: "constructed",
      authority_basis: "methodological clarity",
      disclaimer: "This workbook is a pedagogical construct. Authority derives from structure, not institutional validation."
    },
    front_matter: {
      preface: "This workbook is designed to bridge the gap between theoretical models of cognition and practical system design.",
      learning_objectives: [
        "Understand foundational terminology in cognitive science",
        "Apply concepts through structured exercises",
        "Develop analytical reasoning skills for system evaluation"
      ],
      usage_instructions: "Each chapter builds on the previous. Complete exercises sequentially."
    },
    chapter_order: ["ch01"],
    glossary_ids: ["gloss01"],
    reference_ids: ["ref01", "ref02"]
  },
  chapters: {
    "ch01": {
      chapter_id: "ch01",
      chapter_number: 1,
      title: "Introduction to Cognitive Systems",
      chapter_objectives: [
        "Define cognitive systems within the context of AI and Psychology",
        "Explain the historical context of the cognitive revolution"
      ],
      section_order: ["sec1.1"],
      chapter_exercise_ids: ["ex_ch01_essay"],
      review_question_ids: ["rq01", "rq02"],
      status: "draft"
    }
  },
  sections: {
    "sec1.1": {
      section_id: "sec1.1",
      chapter_id: "ch01",
      section_number: "1.1",
      title: "What Is a Cognitive System?",
      subsection_order: ["subsec1.1.1"],
      summary: "This section introduced the core definition of cognitive systems, emphasizing the perceive-reason-act cycle."
    }
  },
  subsections: {
    "subsec1.1.1": {
      subsection_id: "subsec1.1.1",
      section_id: "sec1.1",
      subsection_number: "1.1.1",
      title: "Formal Definitions",
      content: {
        explanation: "A cognitive system is an agentive system that perceives its environment, reasons about it to build models, and acts to achieve goals. Unlike purely reactive systems, cognitive systems maintain internal states that represent the world.",
        examples: [
          "Human decision-making under uncertainty",
          "Artificial neural networks identifying patterns in data"
        ]
      },
      exercise_ids: ["ex_subsec1.1.1_short"]
    }
  },
  exercises: {
    "ex_subsec1.1.1_short": {
      exercise_id: "ex_subsec1.1.1_short",
      type: "short_answer",
      prompt: "Define a cognitive system in your own words, distinguishing it from a standard computer program.",
      epistemic_intent: "comprehension"
    },
    "ex_ch01_essay": {
      exercise_id: "ex_ch01_essay",
      type: "essay",
      prompt: "Discuss the evolution of cognitive systems from early cybernetics to modern generative AI.",
      epistemic_intent: "synthesis"
    }
  },
  review_questions: {
    "rq01": {
      review_question_id: "rq01",
      chapter_id: "ch01",
      prompt: "What distinguishes natural vs artificial cognition?"
    },
    "rq02": {
      review_question_id: "rq02",
      chapter_id: "ch01",
      prompt: "Why is internal state maintenance crucial for cognition?"
    }
  },
  glossary: {
    "gloss01": {
      glossary_id: "gloss01",
      term: "Cognition",
      definition: "The mental action or process of acquiring knowledge and understanding through thought, experience, and the senses."
    }
  },
  references: {
    "ref01": {
      reference_id: "ref01",
      citation: "Vance, E. (2025). Architectures of Mind. Academic Press.",
      usage_note: "Core Text"
    },
    "ref02": {
      reference_id: "ref02",
      citation: "Turing, A. (1950). Computing Machinery and Intelligence. Mind.",
      usage_note: "Historical Context"
    }
  }
};
