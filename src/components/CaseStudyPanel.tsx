import { useState } from "react";
import { Check, Copy, Eye, EyeOff } from "lucide-react";
import type { CaseStudy } from "../types/case";
import { formatCaseAndRoadmapPlainText } from "../utils/formatPlainText";

interface CaseStudyPanelProps {
  caseStudy: CaseStudy;
  isRoadmapVisible: boolean;
  onToggleRoadmap: () => void;
}

export function CaseStudyPanel({
  caseStudy,
  isRoadmapVisible,
  onToggleRoadmap,
}: CaseStudyPanelProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const plainText = formatCaseAndRoadmapPlainText(caseStudy);
    try {
      await navigator.clipboard.writeText(plainText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = plainText;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <article
      id="estudo-de-caso"
      aria-labelledby="case-title"
      className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8"
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-slate-200">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-500">
            <span>Trilha: {caseStudy.track}</span>
            <span aria-hidden="true">·</span>
            <span>Nível: {caseStudy.level}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {new Date(caseStudy.createdAt).toLocaleTimeString("pt-BR", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          </div>
          <h2
            id="case-title"
            className="mt-2 text-xl sm:text-2xl font-bold text-slate-900 tracking-tight text-balance"
          >
            {caseStudy.title}
          </h2>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 hover:text-slate-900 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-emerald-700" aria-hidden="true" />
              <span className="text-emerald-800">Copiado!</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" aria-hidden="true" />
              <span>Copiar case e roteiro</span>
            </>
          )}
        </button>
      </div>

      <div className="divide-y divide-slate-100">
        <section className="py-6">
          <h3 className="text-sm font-semibold text-slate-900">
            01. Contexto do negócio e ambiente
          </h3>
          <p className="mt-2.5 text-[15px] text-slate-700 leading-relaxed whitespace-pre-line">
            {caseStudy.businessContext}
          </p>
        </section>

        <section className="py-6">
          <h3 className="text-sm font-semibold text-slate-900">
            02. Problema observado
          </h3>
          <p className="mt-2.5 text-[15px] text-slate-700 leading-relaxed whitespace-pre-line">
            {caseStudy.observedProblem}
          </p>
        </section>

        <section className="py-6">
          <h3 className="text-sm font-semibold text-slate-900">
            03. Dados disponíveis
          </h3>
          <ul className="mt-3 space-y-3">
            {caseStudy.availableData.map((item, index) => (
              <li
                key={`${item.source}-${index}`}
                className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3 text-[15px] leading-relaxed"
              >
                <code className="font-mono text-xs font-medium text-sky-900 bg-slate-100 px-2 py-1 rounded self-start shrink-0">
                  {item.source}
                </code>
                <span className="text-slate-700">{item.description}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="py-6">
          <h3 className="text-sm font-semibold text-slate-900">
            04. Perguntas-guia para resolver o case
          </h3>
          <ol className="mt-3 space-y-3">
            {caseStudy.guidingQuestions.map((question, index) => (
              <li
                key={index}
                className="flex items-start gap-3 text-[15px] text-slate-800 leading-relaxed"
              >
                <span className="font-mono text-xs font-semibold text-sky-700 tabular-nums pt-1 shrink-0">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span>{question}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <div className="pt-6 border-t border-slate-200">
        <button
          type="button"
          onClick={onToggleRoadmap}
          aria-expanded={isRoadmapVisible}
          aria-controls="expected-roadmap-panel"
          className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-lg border border-slate-300 bg-slate-50 text-slate-800 text-sm font-medium hover:bg-slate-100 transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
        >
          {isRoadmapVisible ? (
            <>
              <EyeOff className="w-4 h-4 text-slate-600" aria-hidden="true" />
              <span>Ocultar roteiro de solução esperado</span>
            </>
          ) : (
            <>
              <Eye className="w-4 h-4 text-sky-700" aria-hidden="true" />
              <span>Ver roteiro de solução esperado</span>
            </>
          )}
        </button>

        {isRoadmapVisible && (
          <div
            id="expected-roadmap-panel"
            className="mt-5 pt-5 border-t border-slate-200"
          >
            <h3 className="text-sm font-semibold text-slate-900">
              Roteiro de solução esperado
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Estrutura objetiva de referência com os principais pontos esperados para este cenário.
            </p>
            <ol className="mt-4 space-y-3">
              {caseStudy.expectedRoadmap.slice(0, 4).map((point, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 text-[15px] text-slate-700 leading-relaxed"
                >
                  <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums pt-1 shrink-0">
                    {String(idx + 1).padStart(2, "0")}.
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </article>
  );
}
