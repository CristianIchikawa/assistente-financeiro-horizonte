import { createFileRoute } from "@tanstack/react-router";
import { Moon, SendHorizontal, Sun } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";

import {
  AVISO_DADOS,
  COTACAO_DATA,
  COTACAO_FONTE,
  COTACAO_USD_BRL,
  NOME_APP,
  NOME_BANCO,
  SUGESTOES,
} from "@/lib/assistente/config";
import { formatarBRL, formatarNumero, formatarUSD } from "@/lib/assistente/formato";
import { type Celula, type Resposta, responder } from "@/lib/assistente/responder";

const DESCRICAO =
  "Pergunte sobre saldo, gastos e entradas da conta e receba respostas em português simples. Dados fictícios para estudo.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: `${NOME_APP} | ${NOME_BANCO}` },
      { name: "description", content: DESCRICAO },
      { property: "og:title", content: `${NOME_APP} | ${NOME_BANCO}` },
      { property: "og:description", content: DESCRICAO },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

type Mensagem =
  | { id: number; autor: "cliente"; texto: string }
  | { id: number; autor: "assistente"; resposta: Resposta };

const BOAS_VINDAS: Resposta = {
  intencao: "ajuda",
  texto:
    "Olá! Sou o assistente da sua conta. Posso explicar seu saldo, seus gastos e o que entrou, sempre em linguagem simples. Escolha uma sugestão abaixo ou escreva sua pergunta.",
  origem: "Origem: orientação do assistente (nenhum dado consultado)",
};

function BotaoTema() {
  // null até ler o tema no navegador: o servidor não sabe qual é.
  const [escuro, setEscuro] = useState<boolean | null>(null);

  useEffect(() => {
    setEscuro(document.documentElement.classList.contains("dark"));
  }, []);

  function alternar() {
    const novo = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", novo);
    try {
      localStorage.setItem("tema", novo ? "dark" : "light");
    } catch {
      // Sem armazenamento disponível: o tema vale só para esta visita.
    }
    setEscuro(novo);
  }

  return (
    <button
      type="button"
      onClick={alternar}
      aria-label={escuro ? "Usar tema claro" : "Usar tema escuro"}
      className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden"
    >
      {escuro ? <Sun className="size-4.5" /> : <Moon className="size-4.5" />}
    </button>
  );
}

function CelulaTabela({ celula, alinharDireita }: { celula: Celula; alinharDireita: boolean }) {
  if (typeof celula === "string") {
    return <span className={alinharDireita ? "whitespace-nowrap" : ""}>{celula}</span>;
  }
  return (
    <span className="block whitespace-nowrap tabular-nums">
      <span className="block font-medium">{formatarUSD(celula.valor)}</span>
      <span className="block text-xs font-normal text-muted-foreground">
        ≈ {formatarBRL(celula.valor)}
      </span>
    </span>
  );
}

function TabelaResposta({ tabela }: { tabela: NonNullable<Resposta["tabela"]> }) {
  const ultima = tabela.colunas.length - 1;
  return (
    <div className="mt-3 overflow-hidden rounded-lg border border-border">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          {tabela.titulo ? (
            <caption className="bg-muted px-3 py-2 text-left text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              {tabela.titulo}
            </caption>
          ) : null}
          <thead>
            <tr className="bg-muted text-left text-xs text-muted-foreground">
              {tabela.colunas.map((coluna, i) => (
                <th
                  key={coluna}
                  scope="col"
                  className={`px-3 py-2 font-semibold ${i === ultima ? "text-right" : ""}`}
                >
                  {coluna}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tabela.linhas.map((linha, l) => (
              <tr key={l} className="border-t border-border align-top">
                {linha.map((celula, i) => (
                  <td key={i} className={`px-3 py-2 ${i === ultima ? "text-right" : ""}`}>
                    <CelulaTabela celula={celula} alinharDireita={i === ultima || i === 0} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
          {tabela.total ? (
            <tfoot>
              <tr className="border-t-2 border-border bg-accent/60 align-top font-semibold text-accent-foreground">
                {tabela.total.map((celula, i) => (
                  <td key={i} className={`px-3 py-2 ${i === ultima ? "text-right" : ""}`}>
                    <CelulaTabela celula={celula} alinharDireita={i === ultima} />
                  </td>
                ))}
              </tr>
            </tfoot>
          ) : null}
        </table>
      </div>
    </div>
  );
}

function BalaoAssistente({
  resposta,
  aoSugerir,
}: {
  resposta: Resposta;
  aoSugerir: (texto: string) => void;
}) {
  return (
    <article className="max-w-full min-w-0 rounded-2xl rounded-tl-sm border border-border bg-card px-4 py-3 text-card-foreground shadow-xs sm:max-w-[85%]">
      <p className="leading-relaxed">{resposta.texto}</p>

      {resposta.tabela ? <TabelaResposta tabela={resposta.tabela} /> : null}

      {resposta.links ? (
        <ul className="mt-3 space-y-1.5 text-sm">
          {resposta.links.map((link) => (
            <li key={link.url}>
              <a
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-primary underline underline-offset-4 hover:no-underline"
              >
                {link.rotulo}
                <span className="sr-only"> (abre em nova aba)</span>
              </a>
              <span className="text-muted-foreground"> · docs.pluggy.ai</span>
            </li>
          ))}
        </ul>
      ) : null}

      {resposta.paragrafos?.map((p) => (
        <p key={p} className="mt-3 leading-relaxed">
          {p}
        </p>
      ))}

      {resposta.sugestoes ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {resposta.sugestoes.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => aoSugerir(s)}
              className="rounded-full border border-border bg-secondary px-3 py-1.5 text-left text-sm text-secondary-foreground transition-colors hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden"
            >
              {s}
            </button>
          ))}
        </div>
      ) : null}

      <p className="mt-3 border-t border-dashed border-border pt-2 font-mono text-xs text-muted-foreground">
        {resposta.origem}
      </p>
    </article>
  );
}

function Index() {
  const [mensagens, setMensagens] = useState<Mensagem[]>([
    { id: 0, autor: "assistente", resposta: BOAS_VINDAS },
  ]);
  const [texto, setTexto] = useState("");
  const proximoId = useRef(1);
  const fim = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (mensagens.length > 1) fim.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [mensagens.length]);

  function perguntar(pergunta: string) {
    const limpa = pergunta.trim();
    if (!limpa) return;
    const id = proximoId.current;
    proximoId.current += 2;
    setMensagens((atuais) => [
      ...atuais,
      { id, autor: "cliente", texto: limpa },
      { id: id + 1, autor: "assistente", resposta: responder(limpa) },
    ]);
    setTexto("");
  }

  function enviar(evento: FormEvent) {
    evento.preventDefault();
    perguntar(texto);
  }

  return (
    <div className="flex h-dvh flex-col bg-background text-foreground">
      <header className="shrink-0 border-b border-border bg-card">
        <div className="mx-auto grid w-full max-w-3xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3">
          <div className="min-w-0">
            <p className="truncate text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
              {NOME_BANCO}
            </p>
            <h1 className="truncate font-display text-xl leading-tight font-bold sm:text-2xl">
              {NOME_APP}
            </h1>
          </div>
          <BotaoTema />
        </div>
        <p
          role="note"
          className="bg-notice px-4 py-2 text-center text-sm font-semibold text-notice-foreground"
        >
          {AVISO_DADOS}
        </p>
      </header>

      <main className="min-h-0 flex-1 overflow-y-auto">
        <div
          role="log"
          aria-live="polite"
          aria-label="Conversa com o assistente"
          className="mx-auto flex w-full max-w-3xl flex-col gap-3 px-3 py-4 sm:px-4 sm:py-6"
        >
          {mensagens.map((m) =>
            m.autor === "cliente" ? (
              <div key={m.id} className="flex justify-end">
                <p className="max-w-[85%] rounded-2xl rounded-tr-sm bg-primary px-4 py-2.5 leading-relaxed text-primary-foreground">
                  {m.texto}
                </p>
              </div>
            ) : (
              <div key={m.id} className="flex justify-start">
                <BalaoAssistente resposta={m.resposta} aoSugerir={perguntar} />
              </div>
            ),
          )}
          <div ref={fim} />
        </div>
      </main>

      <div className="shrink-0 border-t border-border bg-card">
        <div className="mx-auto w-full max-w-3xl px-3 pt-3 sm:px-4">
          <div
            aria-label="Sugestões de perguntas"
            className="-mx-3 flex gap-2 overflow-x-auto px-3 pb-2 sm:mx-0 sm:flex-wrap sm:px-0"
          >
            {SUGESTOES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => perguntar(s)}
                className="shrink-0 rounded-full border border-border bg-secondary px-3.5 py-2 text-sm font-medium whitespace-nowrap text-secondary-foreground transition-colors hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden"
              >
                {s}
              </button>
            ))}
          </div>

          <form onSubmit={enviar} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 pb-3">
            <label htmlFor="pergunta" className="sr-only">
              Sua pergunta
            </label>
            <input
              id="pergunta"
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder="Escreva sua pergunta…"
              autoComplete="off"
              className="h-12 min-w-0 rounded-full border border-input bg-background px-4 text-base placeholder:text-muted-foreground focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden"
            />
            <button
              type="submit"
              disabled={!texto.trim()}
              aria-label="Enviar pergunta"
              className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-opacity hover:opacity-90 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden disabled:opacity-40"
            >
              <SendHorizontal className="size-5" />
            </button>
          </form>
        </div>

        <footer className="border-t border-border bg-muted px-4 py-2 text-center text-xs text-muted-foreground">
          Cotação usada: US$ 1,00 = R$ {formatarNumero(COTACAO_USD_BRL, 4)} · Fonte: {COTACAO_FONTE}{" "}
          · Data: {COTACAO_DATA}. Valores em reais são aproximados.
        </footer>
      </div>
    </div>
  );
}
