import "dotenv/config";
import express from "express";
import type { Request, Response } from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";
import type { CaseStudy, LevelOption, TrackOption } from "./src/types/case.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_TRACKS: TrackOption[] = [
  "Análise de Dados",
  "Engenharia de Dados",
  "Misto",
];
const ALLOWED_LEVELS: LevelOption[] = ["Júnior", "Pleno", "Sênior"];

function createGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "Chave GEMINI_API_KEY não configurada no ambiente do servidor."
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function getFriendlyApiError(err: unknown): { status: number; message: string } {
  const rawMessage =
    err instanceof Error ? err.message : "Erro inesperado ao consultar o serviço.";
  const normalized = rawMessage.toLowerCase();

  if (normalized.includes("api_key_invalid") || normalized.includes("permission_denied") || normalized.includes("403")) {
    return {
      status: 403,
      message:
        "Não foi possível autenticar a solicitação no serviço de IA. Verifique a configuração da chave em Settings > Secrets.",
    };
  }
  if (normalized.includes("resource_exhausted") || normalized.includes("429") || normalized.includes("quota")) {
    return {
      status: 429,
      message:
        "Limite de requisições atingido no momento. Aguarde alguns instantes e tente novamente.",
    };
  }
  if (normalized.includes("not_found") || normalized.includes("404")) {
    return {
      status: 502,
      message:
        "O modelo configurado não foi encontrado. Tente novamente em instantes.",
    };
  }

  return {
    status: 500,
    message: rawMessage || "Não foi possível processar a solicitação agora.",
  };
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: "1mb" }));

  app.post("/api/cases/generate", async (req: Request, res: Response) => {
    try {
      const { topic, track, level } = req.body as {
        topic?: unknown;
        track?: unknown;
        level?: unknown;
      };

      if (typeof topic !== "string" || topic.trim().length < 3) {
        res.status(400).json({
          error:
            "Informe um tema com pelo menos 3 caracteres para gerar o estudo de caso.",
        });
        return;
      }

      if (topic.trim().length > 800) {
        res.status(400).json({
          error: "O tema informado excede o limite de 800 caracteres.",
        });
        return;
      }

      const selectedTrack: TrackOption = ALLOWED_TRACKS.includes(
        track as TrackOption
      )
        ? (track as TrackOption)
        : "Misto";

      const selectedLevel: LevelOption = ALLOWED_LEVELS.includes(
        level as LevelOption
      )
        ? (level as LevelOption)
        : "Pleno";

      const ai = createGeminiClient();

      const systemInstruction = [
        "Você é uma pessoa especialista em recrutamento técnico e arquitetura/análise de dados no Brasil.",
        "Sua tarefa é criar estudos de caso realistas para treinar pessoas candidatas das áreas de Análise de Dados e Engenharia de Dados.",
        "Regras obrigatórias de redação:",
        "1. Escreva exclusivamente em Português do Brasil (pt-BR), com linguagem clara, objetiva e profissional.",
        "2. Utilize linguagem estritamente neutra em relação a gênero (ex.: 'pessoa candidata', 'quem lidera', 'equipe de produto', 'você', evitando flexões como 'o candidato', 'a engenheira', 'os usuários' quando houver alternativa neutra como 'pessoas usuárias', 'clientes', 'equipe').",
        "3. Adapte a profundidade técnica, ambiguidade e escopo exatamente à Trilha e ao Nível solicitados.",
        "4. Gere exatamente 3 perguntas-guia práticas e diretas.",
        "5. Gere um roteiro de solução esperado com no máximo 4 pontos objetivos, concretos e acionáveis (cada ponto com título curto + explicação objetiva).",
        "6. Liste de 3 a 5 fontes de dados disponíveis realistas (tabelas, eventos, logs ou pipelines), com nomes de tabelas/campos em estilo técnico realista.",
      ].join("\n");

      const prompt = [
        `Crie um estudo de caso técnico e de negócio com base nos parâmetros abaixo:`,
        `- Tema solicitado: ${topic.trim()}`,
        `- Trilha: ${selectedTrack}`,
        `- Nível de senioridade: ${selectedLevel}`,
        "",
        "O case deve simular uma situação real de empresa (com contexto operacional, sintoma mensurável no problema observado, fontes de dados concretas com colunas/granularidade e 3 perguntas-guia para orientar a resolução).",
      ].join("\n");

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: {
                type: Type.STRING,
                description:
                  "Título claro e objetivo do estudo de caso (máximo 10 palavras).",
              },
              businessContext: {
                type: Type.STRING,
                description:
                  "Contexto do negócio ou ambiente técnico, porte da operação e cenário atual.",
              },
              observedProblem: {
                type: Type.STRING,
                description:
                  "Descrição objetiva do problema observado, sintomas, impactos e urgência.",
              },
              availableData: {
                type: Type.ARRAY,
                description:
                  "Lista de 3 a 5 fontes de dados disponíveis (tabelas, eventos, logs ou pipelines).",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    source: {
                      type: Type.STRING,
                      description:
                        "Nome técnico da fonte, tabela ou fluxo (ex.: tb_pedidos, eventos_checkout).",
                    },
                    description: {
                      type: Type.STRING,
                      description:
                        "Principais colunas, granularidade, latência de atualização e volume aproximado.",
                    },
                  },
                  required: ["source", "description"],
                },
              },
              guidingQuestions: {
                type: Type.ARRAY,
                description:
                  "Exatamente 3 perguntas-guia para orientar a resolução do case.",
                items: {
                  type: Type.STRING,
                },
              },
              expectedRoadmap: {
                type: Type.ARRAY,
                description:
                  "Estrutura de resposta ideal com até 4 pontos objetivos.",
                items: {
                  type: Type.STRING,
                },
              },
            },
            required: [
              "title",
              "businessContext",
              "observedProblem",
              "availableData",
              "guidingQuestions",
              "expectedRoadmap",
            ],
          },
        },
      });

      const rawText = (response.text ?? "").trim();
      if (!rawText) {
        throw new Error("A resposta do modelo veio vazia. Tente gerar novamente.");
      }

      const parsed = JSON.parse(rawText) as {
        title: string;
        businessContext: string;
        observedProblem: string;
        availableData: { source: string; description: string }[];
        guidingQuestions: string[];
        expectedRoadmap: string[];
      };

      const caseStudy: CaseStudy = {
        id: crypto.randomUUID(),
        topic: topic.trim(),
        track: selectedTrack,
        level: selectedLevel,
        title: parsed.title,
        businessContext: parsed.businessContext,
        observedProblem: parsed.observedProblem,
        availableData: (parsed.availableData ?? []).slice(0, 5),
        guidingQuestions: (parsed.guidingQuestions ?? []).slice(0, 3),
        expectedRoadmap: (parsed.expectedRoadmap ?? []).slice(0, 4),
        createdAt: new Date().toISOString(),
      };

      res.json({ caseStudy });
    } catch (error) {
      const { status, message } = getFriendlyApiError(error);
      res.status(status).json({ error: message });
    }
  });

  app.post("/api/cases/evaluate", async (req: Request, res: Response) => {
    try {
      const { caseStudy, solution } = req.body as {
        caseStudy?: CaseStudy;
        solution?: unknown;
      };

      if (!caseStudy || !caseStudy.title || !caseStudy.observedProblem) {
        res.status(400).json({
          error: "Dados do estudo de caso inválidos para avaliação.",
        });
        return;
      }

      if (typeof solution !== "string" || solution.trim().length < 15) {
        res.status(400).json({
          error:
            "Escreva uma proposta de solução mais detalhada (pelo menos 15 caracteres) antes de solicitar a avaliação.",
        });
        return;
      }

      if (solution.trim().length > 8000) {
        res.status(400).json({
          error: "A proposta de solução excede o limite de 8.000 caracteres.",
        });
        return;
      }

      const ai = createGeminiClient();

      const systemInstruction = [
        "Você é uma pessoa mentora técnica sênior avaliando a resolução de um case de dados.",
        "Regras obrigatórias:",
        "1. Responda exclusivamente em Português do Brasil (pt-BR), de forma construtiva, direta e objetiva.",
        "2. Utilize linguagem neutra em relação a gênero (trate quem responde por 'você' ou 'sua solução', evitando marcas de gênero).",
        "3. Avalie considerando a trilha e o nível de senioridade do case.",
        "4. Não atribua notas numéricas inventadas nem percentuais arbitrários; concentre-se em feedback qualitativo concreto.",
        "5. Estruture o retorno exatamente nos blocos: síntese breve, Pontos fortes, Pontos de atenção/trade-offs e Sugestão de melhoria.",
      ].join("\n");

      const prompt = [
        `Avalie a proposta de solução enviada para o seguinte estudo de caso:`,
        "",
        `Título: ${caseStudy.title}`,
        `Trilha: ${caseStudy.track} | Nível: ${caseStudy.level}`,
        `Contexto: ${caseStudy.businessContext}`,
        `Problema observado: ${caseStudy.observedProblem}`,
        `Dados disponíveis:\n${caseStudy.availableData
          .map((d) => `- ${d.source}: ${d.description}`)
          .join("\n")}`,
        `Perguntas-guia:\n${caseStudy.guidingQuestions
          .map((q, idx) => `${idx + 1}. ${q}`)
          .join("\n")}`,
        `Roteiro esperado de referência:\n${caseStudy.expectedRoadmap
          .map((r, idx) => `${idx + 1}. ${r}`)
          .join("\n")}`,
        "",
        `Solução apresentada pela pessoa candidata:\n"""\n${solution.trim()}\n"""`,
      ].join("\n");

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: {
                type: Type.STRING,
                description:
                  "Síntese construtiva de 1 a 2 frases sobre a aderência geral da proposta ao case.",
              },
              strengths: {
                type: Type.ARRAY,
                description:
                  "De 2 a 4 pontos fortes específicos identificados na proposta apresentada.",
                items: { type: Type.STRING },
              },
              attentionAndTradeoffs: {
                type: Type.ARRAY,
                description:
                  "De 2 a 4 pontos de atenção, lacunas ou trade-offs técnicos/de negócio importantes.",
                items: { type: Type.STRING },
              },
              improvementSuggestions: {
                type: Type.ARRAY,
                description:
                  "De 2 a 3 sugestões práticas e acionáveis para aprimorar a solução.",
                items: { type: Type.STRING },
              },
            },
            required: [
              "summary",
              "strengths",
              "attentionAndTradeoffs",
              "improvementSuggestions",
            ],
          },
        },
      });

      const rawText = (response.text ?? "").trim();
      if (!rawText) {
        throw new Error("Não foi possível gerar a avaliação. Tente novamente.");
      }

      const evaluation = JSON.parse(rawText);
      res.json({ evaluation });
    } catch (error) {
      const { status, message } = getFriendlyApiError(error);
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get("*", (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, "index.html"));
      });
    }
  }

  app.listen(port, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
