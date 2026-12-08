import { useEffect, useRef, useState } from "react";
import { AlertCircle } from "lucide-react";
import { ActivePracticePanel } from "./components/ActivePracticePanel";
import { CaseStudyPanel } from "./components/CaseStudyPanel";
import { HistoryDrawer } from "./components/HistoryDrawer";
import { ScenarioBuilder } from "./components/ScenarioBuilder";
import type {
  CaseStudy,
  LevelOption,
  SavedSessionItem,
  SolutionEvaluation,
  TrackOption,
} from "./types/case";

const STORAGE_KEY = "simulador_case_dados_sessions_v1";

function loadSavedSessions(): SavedSessionItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [topic, setTopic] = useState("");
  const [track, setTrack] = useState<TrackOption>("Misto");
  const [level, setLevel] = useState<LevelOption>("Pleno");

  const [validationError, setValidationError] = useState<string | null>(null);
  const [generateError, setGenerateError] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const [activeCase, setActiveCase] = useState<CaseStudy | null>(null);
  const [isRoadmapVisible, setIsRoadmapVisible] = useState(false);

  const [solutionDraft, setSolutionDraft] = useState("");
  const [evaluation, setEvaluation] = useState<SolutionEvaluation | null>(null);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evaluationError, setEvaluationError] = useState<string | null>(null);

  const [sessions, setSessions] = useState<SavedSessionItem[]>(() =>
    loadSavedSessions()
  );
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  const topicInputRef = useRef<HTMLTextAreaElement | null>(null);
  const workspaceRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions.slice(0, 20)));
    } catch {
      // Ignore storage quota errors
    }
  }, [sessions]);

  useEffect(() => {
    if (!activeCase) return;
    setSessions((prev) =>
      prev.map((item) =>
        item.caseStudy.id === activeCase.id
          ? { ...item, solutionDraft, evaluation }
          : item
      )
    );
  }, [activeCase, solutionDraft, evaluation]);

  const handleGenerateCase = async () => {
    const trimmed = topic.trim();
    if (!trimmed) {
      setValidationError(
        "Informe um tema ou selecione um dos cenários prontos acima para gerar o case."
      );
      return;
    }
    if (trimmed.length < 3) {
      setValidationError(
        "Escreva um pouco mais sobre o tema (pelo menos 3 caracteres)."
      );
      return;
    }

    setValidationError(null);
    setGenerateError(null);
    setEvaluationError(null);
    setIsGenerating(true);

    try {
      const response = await fetch("/api/cases/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: trimmed,
          track,
          level,
        }),
      });

      const data = (await response.json()) as {
        caseStudy?: CaseStudy;
        error?: string;
      };

      if (!response.ok || !data.caseStudy) {
        throw new Error(
          data.error || "Não foi possível gerar o estudo de caso agora."
        );
      }

      const newCase = data.caseStudy;
      setActiveCase(newCase);
      setIsRoadmapVisible(false);
      setSolutionDraft("");
      setEvaluation(null);
      setSessions((prev) => [
        { caseStudy: newCase, solutionDraft: "", evaluation: null },
        ...prev,
      ]);

      requestAnimationFrame(() => {
        workspaceRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });
    } catch (err) {
      setGenerateError(
        err instanceof Error
          ? err.message
          : "Erro de comunicação ao gerar o estudo de caso."
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleEvaluateSolution = async () => {
    if (!activeCase) return;
    setEvaluationError(null);
    setIsEvaluating(true);

    try {
      const response = await fetch("/api/cases/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          caseStudy: activeCase,
          solution: solutionDraft,
        }),
      });

      const data = (await response.json()) as {
        evaluation?: SolutionEvaluation;
        error?: string;
      };

      if (!response.ok || !data.evaluation) {
        throw new Error(
          data.error || "Não foi possível avaliar sua solução agora."
        );
      }

      setEvaluation(data.evaluation);
    } catch (err) {
      setEvaluationError(
        err instanceof Error
          ? err.message
          : "Erro de comunicação ao avaliar a solução."
      );
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleNewCaseReset = () => {
    setTopic("");
    setValidationError(null);
    setGenerateError(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => {
      topicInputRef.current?.focus();
    }, 150);
  };

  const handleSelectSession = (item: SavedSessionItem) => {
    setActiveCase(item.caseStudy);
    setTopic(item.caseStudy.topic);
    setTrack(item.caseStudy.track);
    setLevel(item.caseStudy.level);
    setSolutionDraft(item.solutionDraft);
    setEvaluation(item.evaluation);
    setIsRoadmapVisible(false);
    setValidationError(null);
    setGenerateError(null);
    setEvaluationError(null);

    requestAnimationFrame(() => {
      workspaceRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#cenario"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection("cenario");
            }}
            className="text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-700"
          >
            Simulador de Case de Dados
          </a>

          <nav
            aria-label="Navegação principal"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <a
              href="#cenario"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("cenario");
              }}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Cenário
            </a>
            <a
              href="#estudo-de-caso"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection(activeCase ? "estudo-de-caso" : "cenario");
              }}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Estudo de Caso
            </a>
            <a
              href="#treino-ativo"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection(activeCase ? "treino-ativo" : "cenario");
              }}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Treino Ativo
            </a>
            <button
              type="button"
              onClick={() => setIsHistoryOpen(true)}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Histórico ({sessions.length})
            </button>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleNewCaseReset}
              className="min-h-[38px] px-4 py-2 text-xs sm:text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
            >
              Novo case
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <ScenarioBuilder
          topic={topic}
          onTopicChange={setTopic}
          track={track}
          onTrackChange={setTrack}
          level={level}
          onLevelChange={setLevel}
          validationError={validationError}
          onClearValidationError={() => setValidationError(null)}
          isGenerating={isGenerating}
          onGenerate={handleGenerateCase}
          topicInputRef={topicInputRef}
        />

        {generateError && (
          <div
            role="alert"
            className="bg-white border border-rose-300 rounded-xl p-5 flex items-start gap-3 text-rose-800"
          >
            <AlertCircle
              className="w-5 h-5 shrink-0 text-rose-700 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <p className="text-sm font-semibold">
                Não foi possível gerar o case
              </p>
              <p className="mt-1 text-sm text-rose-700">{generateError}</p>
            </div>
          </div>
        )}

        <div ref={workspaceRef} className="scroll-mt-20">
          {isGenerating && (
            <div
              aria-live="polite"
              aria-label="Gerando estudo de caso"
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
            >
              <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
                <div className="space-y-3">
                  <div className="h-3 w-44 bg-slate-200 rounded animate-pulse" />
                  <div className="h-7 w-3/4 bg-slate-200 rounded animate-pulse" />
                </div>
                <div className="h-24 w-full bg-slate-100 rounded animate-pulse" />
                <div className="h-24 w-full bg-slate-100 rounded animate-pulse" />
                <div className="h-28 w-full bg-slate-100 rounded animate-pulse" />
              </div>
              <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-4">
                <div className="h-6 w-48 bg-slate-200 rounded animate-pulse" />
                <div className="h-52 w-full bg-slate-100 rounded animate-pulse" />
                <div className="h-11 w-full bg-slate-200 rounded animate-pulse" />
              </div>
            </div>
          )}

          {!isGenerating && activeCase && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-7">
                <CaseStudyPanel
                  caseStudy={activeCase}
                  isRoadmapVisible={isRoadmapVisible}
                  onToggleRoadmap={() => setIsRoadmapVisible((prev) => !prev)}
                />
              </div>
              <div className="lg:col-span-5 lg:sticky lg:top-24">
                <ActivePracticePanel
                  solution={solutionDraft}
                  onSolutionChange={setSolutionDraft}
                  evaluation={evaluation}
                  isEvaluating={isEvaluating}
                  evaluationError={evaluationError}
                  onEvaluate={handleEvaluateSolution}
                />
              </div>
            </div>
          )}

          {!isGenerating && !activeCase && (
            <section
              aria-label="Como funciona o simulador"
              className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:divide-x md:divide-slate-100">
                <div className="md:pr-6">
                  <span className="font-mono text-xs font-semibold text-sky-700 tabular-nums">
                    01
                  </span>
                  <h2 className="mt-1.5 text-base font-bold text-slate-900">
                    Estudo de caso estruturado
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                    Receba contexto de negócio, problema observado, tabelas ou fluxos disponíveis e 3 perguntas-guia calibradas por trilha e nível.
                  </p>
                </div>

                <div className="md:px-6">
                  <span className="font-mono text-xs font-semibold text-sky-700 tabular-nums">
                    02
                  </span>
                  <h2 className="mt-1.5 text-base font-bold text-slate-900">
                    Roteiro esperado sob demanda
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                    Compare sua linha de raciocínio com uma estrutura objetiva de até 4 pontos somente quando decidir revelar a referência.
                  </p>
                </div>

                <div className="md:pl-6">
                  <span className="font-mono text-xs font-semibold text-sky-700 tabular-nums">
                    03
                  </span>
                  <h2 className="mt-1.5 text-base font-bold text-slate-900">
                    Feedback construtivo direto
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                    Escreva sua proposta de solução e receba retorno organizado em pontos fortes, pontos de atenção e trade-offs, e sugestões de melhoria.
                  </p>
                </div>
              </div>
            </section>
          )}
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <span>Simulador de Case de Dados</span>
          <button
            type="button"
            onClick={() => setIsHistoryOpen(true)}
            className="md:hidden font-medium text-slate-700 hover:text-slate-900 underline underline-offset-4"
          >
            Ver histórico ({sessions.length})
          </button>
        </div>
      </footer>

      <HistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        sessions={sessions}
        activeCaseId={activeCase?.id ?? null}
        onSelectSession={handleSelectSession}
        onClearHistory={() => setSessions([])}
      />
    </div>
  );
}
