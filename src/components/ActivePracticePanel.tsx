import { useRef, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Lightbulb,
  Loader2,
  Send,
} from "lucide-react";
import type { SolutionEvaluation } from "../types/case";

interface ActivePracticePanelProps {
  solution: string;
  onSolutionChange: (value: string) => void;
  evaluation: SolutionEvaluation | null;
  isEvaluating: boolean;
  evaluationError: string | null;
  onEvaluate: () => void;
}

export function ActivePracticePanel({
  solution,
  onSolutionChange,
  evaluation,
  isEvaluating,
  evaluationError,
  onEvaluate,
}: ActivePracticePanelProps) {
  const [localValidation, setLocalValidation] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = solution.trim();
    if (!trimmed) {
      setLocalValidation(
        "Escreva sua proposta de solução antes de solicitar a avaliação."
      );
      textareaRef.current?.focus();
      return;
    }
    if (trimmed.length < 15) {
      setLocalValidation(
        "Detalhe um pouco mais sua proposta (pelo menos 15 caracteres) para receber um feedback útil."
      );
      textareaRef.current?.focus();
      return;
    }
    setLocalValidation(null);
    onEvaluate();
  };

  return (
    <section
      id="treino-ativo"
      aria-labelledby="treino-heading"
      className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8"
    >
      <div className="pb-5 border-b border-slate-200">
        <h2
          id="treino-heading"
          className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight text-balance"
        >
          Sua proposta de solução
        </h2>
        <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
          Estruture sua resposta abordando as 3 perguntas-guia, hipóteses, métricas ou arquitetura e os principais trade-offs.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
        <div>
          <div className="flex items-baseline justify-between gap-4 mb-2">
            <label
              htmlFor="solution-textarea"
              className="block text-sm font-medium text-slate-800"
            >
              Descreva sua solução
            </label>
            <span className="text-xs text-slate-500 font-mono tabular-nums">
              {solution.length}/8000
            </span>
          </div>
          <textarea
            ref={textareaRef}
            id="solution-textarea"
            rows={10}
            maxLength={8000}
            value={solution}
            onChange={(e) => {
              onSolutionChange(e.target.value);
              if (localValidation && e.target.value.trim().length >= 15) {
                setLocalValidation(null);
              }
            }}
            placeholder="Exemplo:&#10;1. Diagnóstico inicial e recorte de métricas...&#10;2. Verificação de qualidade e granularidade dos dados...&#10;3. Ações recomendadas e trade-offs de implementação..."
            aria-invalid={Boolean(localValidation)}
            aria-describedby={localValidation ? "solution-error" : undefined}
            className={`w-full rounded-lg border bg-white px-4 py-3 text-[15px] text-slate-900 placeholder:text-slate-400 leading-relaxed transition-colors focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-sky-700 ${
              localValidation
                ? "border-rose-500 focus-visible:outline-rose-600"
                : "border-slate-300 hover:border-slate-400"
            }`}
          />

          {(localValidation || evaluationError) && (
            <div
              id="solution-error"
              role="alert"
              className="mt-2 flex items-start gap-2 text-sm text-rose-700"
            >
              <AlertCircle
                className="w-4 h-4 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>{localValidation || evaluationError}</span>
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={isEvaluating}
          className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-sky-700 text-white text-sm font-semibold hover:bg-sky-800 disabled:opacity-60 disabled:cursor-not-allowed transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
        >
          {isEvaluating ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>Avaliando proposta...</span>
            </>
          ) : (
            <>
              <Send className="w-4 h-4" aria-hidden="true" />
              <span>Avaliar minha solução</span>
            </>
          )}
        </button>
      </form>

      {isEvaluating && (
        <div
          aria-live="polite"
          className="mt-6 pt-6 border-t border-slate-200 space-y-4"
        >
          <div className="h-4 w-48 bg-slate-200 rounded animate-pulse" />
          <div className="h-16 w-full bg-slate-100 rounded animate-pulse" />
          <div className="h-16 w-full bg-slate-100 rounded animate-pulse" />
        </div>
      )}

      {!isEvaluating && evaluation && (
        <div
          aria-live="polite"
          className="mt-6 pt-6 border-t border-slate-200 space-y-6"
        >
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Feedback da sua solução
            </h3>
            <p className="mt-1.5 text-sm text-slate-700 leading-relaxed">
              {evaluation.summary}
            </p>
          </div>

          <div className="divide-y divide-slate-100">
            <div className="pb-5">
              <div className="flex items-center gap-2 text-emerald-800 font-semibold text-sm">
                <CheckCircle2
                  className="w-4 h-4 shrink-0 text-emerald-700"
                  aria-hidden="true"
                />
                <span>Pontos fortes</span>
              </div>
              <ul className="mt-2.5 space-y-2 text-sm text-slate-700 leading-relaxed list-disc pl-5">
                {evaluation.strengths.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="py-5">
              <div className="flex items-center gap-2 text-amber-800 font-semibold text-sm">
                <AlertTriangle
                  className="w-4 h-4 shrink-0 text-amber-700"
                  aria-hidden="true"
                />
                <span>Pontos de atenção e trade-offs</span>
              </div>
              <ul className="mt-2.5 space-y-2 text-sm text-slate-700 leading-relaxed list-disc pl-5">
                {evaluation.attentionAndTradeoffs.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="pt-5">
              <div className="flex items-center gap-2 text-sky-900 font-semibold text-sm">
                <Lightbulb
                  className="w-4 h-4 shrink-0 text-sky-700"
                  aria-hidden="true"
                />
                <span>Sugestão de melhoria</span>
              </div>
              <ul className="mt-2.5 space-y-2 text-sm text-slate-700 leading-relaxed list-disc pl-5">
                {evaluation.improvementSuggestions.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
