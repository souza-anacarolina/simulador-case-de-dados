import { Trash2, X } from "lucide-react";
import type { SavedSessionItem } from "../types/case";

interface HistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  sessions: SavedSessionItem[];
  activeCaseId: string | null;
  onSelectSession: (item: SavedSessionItem) => void;
  onClearHistory: () => void;
}

export function HistoryDrawer({
  isOpen,
  onClose,
  sessions,
  activeCaseId,
  onSelectSession,
  onClearHistory,
}: HistoryDrawerProps) {
  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/30"
      role="dialog"
      aria-modal="true"
      aria-labelledby="history-drawer-title"
    >
      <div className="w-full max-w-md bg-white h-full border-l border-slate-200 flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h2
              id="history-drawer-title"
              className="text-base font-bold text-slate-900"
            >
              Histórico de treino
            </h2>
            <p className="text-xs text-slate-500">
              Cases salvos localmente neste navegador
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar histórico"
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {sessions.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm font-medium text-slate-800">
                Nenhum case gerado ainda
              </p>
              <p className="mt-1.5 text-sm text-slate-500">
                Quando você gerar um estudo de caso, ele aparecerá aqui para consulta posterior.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {sessions.map((item) => {
                const isActive = item.caseStudy.id === activeCaseId;
                return (
                  <li key={item.caseStudy.id} className="py-3">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectSession(item);
                        onClose();
                      }}
                      className={`w-full text-left p-3 rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 ${
                        isActive
                          ? "bg-sky-50 border border-sky-200"
                          : "hover:bg-slate-50 border border-transparent"
                      }`}
                    >
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span>{item.caseStudy.track}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.caseStudy.level}</span>
                        {item.evaluation && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-emerald-700 font-medium">
                              Avaliado
                            </span>
                          </>
                        )}
                      </div>
                      <p className="mt-1 text-sm font-semibold text-slate-900 line-clamp-2">
                        {item.caseStudy.title}
                      </p>
                      <p className="mt-1 text-xs text-slate-500 line-clamp-1">
                        Tema: {item.caseStudy.topic}
                      </p>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {sessions.length > 0 && (
          <div className="px-6 py-4 border-t border-slate-200">
            <button
              type="button"
              onClick={onClearHistory}
              className="w-full inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-rose-700 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              <span>Limpar histórico local</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
