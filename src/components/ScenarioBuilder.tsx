import { useRef } from "react";
import { AlertCircle, ArrowRight, Loader2 } from "lucide-react";
import type { LevelOption, TrackOption } from "../types/case";

export const PRESET_SCENARIOS = [
  "Queda de retenção no e-commerce",
  "Pipeline ETL quebrando em horário de pico",
  "Definição de métricas de produto SaaS",
  "Otimização de data warehouse lento",
] as const;

const TRACK_OPTIONS: TrackOption[] = [
  "Análise de Dados",
  "Engenharia de Dados",
  "Misto",
];

const LEVEL_OPTIONS: LevelOption[] = ["Júnior", "Pleno", "Sênior"];

interface ScenarioBuilderProps {
  topic: string;
  onTopicChange: (value: string) => void;
  track: TrackOption;
  onTrackChange: (track: TrackOption) => void;
  level: LevelOption;
  onLevelChange: (level: LevelOption) => void;
  validationError: string | null;
  onClearValidationError: () => void;
  isGenerating: boolean;
  onGenerate: () => void;
  topicInputRef?: React.RefObject<HTMLTextAreaElement | null>;
}

export function ScenarioBuilder({
  topic,
  onTopicChange,
  track,
  onTrackChange,
  level,
  onLevelChange,
  validationError,
  onClearValidationError,
  isGenerating,
  onGenerate,
  topicInputRef,
}: ScenarioBuilderProps) {
  const internalRef = useRef<HTMLTextAreaElement | null>(null);
  const resolvedRef = topicInputRef ?? internalRef;

  const handlePresetClick = (preset: string) => {
    onTopicChange(preset);
    onClearValidationError();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) {
      resolvedRef.current?.focus();
    }
    onGenerate();
  };

  return (
    <section
      id="cenario"
      aria-labelledby="cenario-heading"
      className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8"
    >
      <div className="max-w-3xl">
        <h1
          id="cenario-heading"
          className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance"
        >
          Treine cases reais de Análise e Engenharia de Dados
        </h1>
        <p className="mt-2 text-base text-slate-600 leading-relaxed">
          Escolha um cenário pronto ou descreva qualquer desafio técnico e de negócio para praticar estruturação de hipóteses, modelagem e trade-offs.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-6" noValidate>
        <div>
          <span className="block text-sm font-medium text-slate-700 mb-2.5">
            Exemplos rápidos de cenários
          </span>
          <div
            className="flex flex-wrap gap-2.5"
            role="group"
            aria-label="Exemplos prontos de cenários"
          >
            {PRESET_SCENARIOS.map((preset) => {
              const isSelected = topic.trim() === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => handlePresetClick(preset)}
                  aria-pressed={isSelected}
                  className={`min-h-[40px] px-3.5 py-2 rounded-lg text-sm font-medium border transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 ${
                    isSelected
                      ? "bg-sky-50 border-sky-700 text-sky-900"
                      : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 hover:border-slate-300"
                  }`}
                >
                  {preset}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div className="flex items-baseline justify-between gap-4 mb-2">
            <label
              htmlFor="topic-input"
              className="block text-sm font-medium text-slate-800"
            >
              Tema ou contexto do case
            </label>
            <span className="text-xs text-slate-500 font-mono tabular-nums">
              {topic.length}/800
            </span>
          </div>
          <textarea
            ref={resolvedRef}
            id="topic-input"
            rows={3}
            maxLength={800}
            value={topic}
            onChange={(e) => {
              onTopicChange(e.target.value);
              if (validationError && e.target.value.trim()) {
                onClearValidationError();
              }
            }}
            placeholder="Descreva o tema desejado. Exemplo: queda na conversão do checkout mobile após mudança de gateway, ou atraso recorrente na carga diária de faturamento..."
            aria-invalid={Boolean(validationError)}
            aria-describedby={validationError ? "topic-error" : undefined}
            className={`w-full rounded-lg border bg-white px-4 py-3 text-base text-slate-900 placeholder:text-slate-400 transition-colors focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-sky-700 ${
              validationError
                ? "border-rose-500 focus-visible:outline-rose-600"
                : "border-slate-300 hover:border-slate-400"
            }`}
          />
          {validationError && (
            <div
              id="topic-error"
              role="alert"
              className="mt-2 flex items-center gap-2 text-sm text-rose-700"
            >
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{validationError}</span>
            </div>
          )}
        </div>

        <div className="pt-4 border-t border-slate-100 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-6">
            <div>
              <span className="block text-xs font-medium text-slate-600 mb-2">
                Trilha (opcional)
              </span>
              <div
                role="group"
                aria-label="Selecionar trilha"
                className="inline-flex flex-wrap sm:flex-nowrap items-center gap-1 p-1 bg-slate-100 rounded-lg"
              >
                {TRACK_OPTIONS.map((option) => {
                  const active = track === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => onTrackChange(option)}
                      aria-pressed={active}
                      className={`min-h-[36px] px-3 py-1.5 text-sm font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sky-700 ${
                        active
                          ? "bg-white text-slate-900 shadow-xs"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-600 mb-2">
                Nível (opcional)
              </span>
              <div
                role="group"
                aria-label="Selecionar nível"
                className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg"
              >
                {LEVEL_OPTIONS.map((option) => {
                  const active = level === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => onLevelChange(option)}
                      aria-pressed={active}
                      className={`min-h-[36px] px-3.5 py-1.5 text-sm font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sky-700 ${
                        active
                          ? "bg-white text-slate-900 shadow-xs"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isGenerating}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 rounded-lg bg-sky-700 text-white text-sm font-semibold hover:bg-sky-800 disabled:opacity-60 disabled:cursor-not-allowed transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Gerando case...</span>
              </>
            ) : (
              <>
                <span>Gerar Case</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      </form>
    </section>
  );
}
