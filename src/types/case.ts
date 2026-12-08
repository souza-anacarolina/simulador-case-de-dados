export type TrackOption = "Análise de Dados" | "Engenharia de Dados" | "Misto";

export type LevelOption = "Júnior" | "Pleno" | "Sênior";

export interface AvailableDataSource {
  source: string;
  description: string;
}

export interface CaseStudy {
  id: string;
  topic: string;
  track: TrackOption;
  level: LevelOption;
  title: string;
  businessContext: string;
  observedProblem: string;
  availableData: AvailableDataSource[];
  guidingQuestions: string[];
  expectedRoadmap: string[];
  createdAt: string;
}

export interface SolutionEvaluation {
  summary: string;
  strengths: string[];
  attentionAndTradeoffs: string[];
  improvementSuggestions: string[];
}

export interface SavedSessionItem {
  caseStudy: CaseStudy;
  solutionDraft: string;
  evaluation: SolutionEvaluation | null;
}
