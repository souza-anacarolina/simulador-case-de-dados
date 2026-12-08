import type { CaseStudy } from "../types/case";

export function formatCaseAndRoadmapPlainText(caseStudy: CaseStudy): string {
  const lines: string[] = [
    `SIMULADOR DE CASE DE DADOS`,
    `${caseStudy.title}`,
    `Trilha: ${caseStudy.track} | Nível: ${caseStudy.level}`,
    ``,
    `1. CONTEXTO DO NEGÓCIO E AMBIENTE`,
    caseStudy.businessContext,
    ``,
    `2. PROBLEMA OBSERVADO`,
    caseStudy.observedProblem,
    ``,
    `3. DADOS DISPONÍVEIS`,
    ...caseStudy.availableData.map(
      (item) => `- ${item.source}: ${item.description}`
    ),
    ``,
    `4. PERGUNTAS-GUIA PARA RESOLVER O CASE`,
    ...caseStudy.guidingQuestions.map((q, idx) => `${idx + 1}. ${q}`),
    ``,
    `5. ROTEIRO DE SOLUÇÃO ESPERADO`,
    ...caseStudy.expectedRoadmap.map((step, idx) => `${idx + 1}. ${step}`),
  ];

  return lines.join("\n");
}
