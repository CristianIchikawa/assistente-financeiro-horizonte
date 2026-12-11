import {
  type DadosChat,
  type Transacao,
  entradas,
  gastoNaCategoria,
  gastoPorCategoria,
  gastoPorMes,
  maioresGastos,
  pendentes,
  resumoPeriodo,
  saldoConta,
  somar,
  totalGastos,
} from "./calculos";
import { LINKS_PLUGGY, SUGESTOES } from "./config";
import { dados as dadosPadrao } from "./dados";
import { formatarData, formatarDinheiro, nomeMes } from "./formato";

export type Intencao =
  | "saldo"
  | "por_categoria"
  | "por_mes"
  | "maiores"
  | "entradas"
  | "pendentes"
  | "resumo"
  | "categoria"
  | "brasil"
  | "ajuda";

/** Texto simples ou um valor em dólar (a tela mostra também em reais). */
export type Celula = string | { valor: number };

export type Tabela = {
  titulo?: string;
  colunas: string[];
  linhas: Celula[][];
  total?: Celula[];
};

export type Resposta = {
  intencao: Intencao;
  texto: string;
  tabela?: Tabela;
  paragrafos?: string[];
  links?: { rotulo: string; url: string }[];
  sugestoes?: string[];
  origem: string;
};

export const ORIGEM_CONTA = "Origem: sandbox Plaid, /accounts/get (dados fictícios)";
export const ORIGEM_TRANSACOES = "Origem: sandbox Plaid, /transactions/sync (dados fictícios)";
export const ORIGEM_PLUGGY = "Origem: documentação da Pluggy";
export const ORIGEM_AJUDA = "Origem: orientação do assistente (nenhum dado consultado)";

export const TEXTO_BRASIL =
  "Um app usa um Connector para se comunicar com uma instituição financeira. " +
  "Com a autorização do cliente, cria um Item, que representa a conexão dele " +
  "com essa instituição. O app pode então consultar dados disponíveis, como " +
  "saldo e transações. O consentimento é necessário porque o cliente precisa " +
  "autorizar o compartilhamento dos dados pelo banco; sem ele, o app não pode " +
  "acessá-los pelo Open Finance.";

export const TEXTO_BRASIL_AVISO =
  "Este app usa dados fictícios da Plaid, um laboratório. Em produção, o Open " +
  "Finance brasileiro exige consentimento do cliente e segurança.";

// Palavras que o cliente pode usar para cada categoria de gasto (sem acento).
// A ordem importa: "Moradia e contas" precisa ser testada antes de "Moradia".
const PALAVRAS_CATEGORIA: [categoria: string, palavras: string[]][] = [
  ["Alimentação", ["alimentacao", "comida", "comer", "restaurante", "mercado", "lanche", "cafe"]],
  ["Transporte", ["transporte", "uber", "corrida", "locomocao"]],
  ["Moradia e contas", ["moradia e contas", "contas", "internet", "celular", "telefone"]],
  ["Moradia", ["moradia", "aluguel", "casa"]],
  ["Saúde/Academia", ["saude", "academia", "ginastica"]],
  ["Entretenimento", ["entretenimento", "lazer", "diversao", "streaming"]],
  ["Outros", ["outros", "outras"]],
];

export function normalizar(texto: string): string {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const temPalavra = (texto: string, palavra: string) =>
  new RegExp(`(^| )${palavra}( |$)`).test(texto);

export function detectarCategoria(pergunta: string, categorias: string[]): string | null {
  const texto = normalizar(pergunta);
  for (const [categoria, palavras] of PALAVRAS_CATEGORIA) {
    if (!categorias.includes(categoria)) continue;
    if (palavras.some((p) => temPalavra(texto, p))) return categoria;
  }
  // Também aceita o nome exato de uma categoria que não esteja na lista acima.
  return categorias.find((c) => temPalavra(texto, normalizar(c))) ?? null;
}

export function detectarIntencao(pergunta: string, categorias: string[] = []): Intencao {
  const t = normalizar(pergunta);
  if (/brasil|pluggy|open finance|openfinance/.test(t)) return "brasil";
  if (/resumo|periodo|balanco|visao geral/.test(t)) return "resumo";
  if (/saldo|quanto (eu )?tenho|disponivel/.test(t)) return "saldo";
  if (/pendente|pendencia/.test(t)) return "pendentes";
  if (/maior|top 5|mais caro|mais gastei/.test(t)) return "maiores";
  if (/categoria/.test(t)) return "por_categoria";
  if (detectarCategoria(pergunta, categorias)) return "categoria";
  if (/\bmes\b|\bmeses\b|mensal|novembro|dezembro/.test(t)) return "por_mes";
  if (/entrada|entrou|recebi|receb|receita|salario|ganhei|deposito/.test(t)) return "entradas";
  if (/gast|despesa|saida/.test(t)) return "por_categoria";
  return "ajuda";
}

const linhaTransacao = (t: Transacao): Celula[] => [
  formatarData(t.data),
  t.descricao,
  { valor: Math.abs(t.valor) },
];

const COLUNAS_TRANSACAO = ["Data", "Descrição", "Valor"];

export function responder(pergunta: string, dados: DadosChat = dadosPadrao): Resposta {
  const ts = dados.transacoes;
  const categorias = gastoPorCategoria(ts).map((c) => c.nome);
  const intencao = detectarIntencao(pergunta, categorias);

  switch (intencao) {
    case "saldo": {
      const conta = dados.conta[0];
      if (!conta) break;
      const { atual, disponivel, diferenca } = saldoConta(conta);
      const pend = pendentes(ts);
      const explicacao =
        pend.length > 0
          ? ` A diferença de ${formatarDinheiro(diferenca)} vem de transações pendentes: compras já feitas que o banco ainda não concluiu.`
          : " Não há transações pendentes no momento.";
      return {
        intencao,
        texto: `Seu saldo atual é ${formatarDinheiro(atual)} e o saldo disponível é ${formatarDinheiro(disponivel)}.${explicacao}`,
        ...(pend.length > 0
          ? {
              tabela: {
                titulo: "Transações pendentes",
                colunas: COLUNAS_TRANSACAO,
                linhas: pend.map(linhaTransacao),
                total: ["Total pendente", "", { valor: somar(pend) }],
              },
            }
          : {}),
        origem: ORIGEM_CONTA,
      };
    }

    case "por_categoria": {
      const grupos = gastoPorCategoria(ts);
      const maior = grupos[0];
      return {
        intencao,
        texto: maior
          ? `Você gastou ${formatarDinheiro(totalGastos(ts))} no período. A categoria que mais pesou foi ${maior.nome}.`
          : "Não encontrei gastos no período.",
        tabela: {
          colunas: ["Categoria", "Gasto"],
          linhas: grupos.map((g) => [g.nome, { valor: g.total }]),
          total: ["Total", { valor: totalGastos(ts) }],
        },
        origem: ORIGEM_TRANSACOES,
      };
    }

    case "por_mes": {
      const meses = gastoPorMes(ts);
      return {
        intencao,
        texto: `Você gastou ${formatarDinheiro(totalGastos(ts))} no período. Veja quanto foi em cada mês.`,
        tabela: {
          colunas: ["Mês", "Gasto"],
          linhas: meses.map((m) => [nomeMes(m.nome), { valor: m.total }]),
          total: ["Total", { valor: totalGastos(ts) }],
        },
        origem: ORIGEM_TRANSACOES,
      };
    }

    case "maiores": {
      const lista = maioresGastos(ts, 5);
      const maior = lista[0];
      return {
        intencao,
        texto: maior
          ? `Seu maior gasto foi ${maior.descricao}, de ${formatarDinheiro(maior.valor)}, na categoria ${maior.categoria_ajustada}. Estes são os 5 maiores.`
          : "Não encontrei gastos no período.",
        tabela: {
          colunas: COLUNAS_TRANSACAO,
          linhas: lista.map(linhaTransacao),
        },
        origem: ORIGEM_TRANSACOES,
      };
    }

    case "entradas": {
      const lista = entradas(ts);
      return {
        intencao,
        texto: `Entraram ${formatarDinheiro(somar(lista))} na sua conta no período, em ${lista.length} ${lista.length === 1 ? "lançamento" : "lançamentos"}.`,
        tabela: {
          colunas: COLUNAS_TRANSACAO,
          linhas: lista.map(linhaTransacao),
          total: ["Total", "", { valor: somar(lista) }],
        },
        origem: ORIGEM_TRANSACOES,
      };
    }

    case "pendentes": {
      const lista = pendentes(ts);
      if (lista.length === 0) {
        return {
          intencao,
          texto: "Você não tem nenhuma transação pendente.",
          origem: ORIGEM_TRANSACOES,
        };
      }
      return {
        intencao,
        texto: `Você tem ${lista.length} ${lista.length === 1 ? "transação pendente" : "transações pendentes"}, somando ${formatarDinheiro(somar(lista))}. O banco ainda não concluiu ${lista.length === 1 ? "essa compra" : "essas compras"}.`,
        tabela: {
          colunas: COLUNAS_TRANSACAO,
          linhas: lista.map(linhaTransacao),
          total: ["Total", "", { valor: somar(lista) }],
        },
        origem: ORIGEM_TRANSACOES,
      };
    }

    case "resumo": {
      const r = resumoPeriodo(ts);
      const sobrou = r.saldo >= 0;
      return {
        intencao,
        texto: `Entre ${formatarData(r.inicio)} e ${formatarData(r.fim)}, ${sobrou ? "entrou mais dinheiro do que saiu" : "saiu mais dinheiro do que entrou"}: o saldo do período foi ${formatarDinheiro(r.saldo)}.`,
        tabela: {
          colunas: ["Item", "Valor"],
          linhas: [
            ["Período", `${formatarData(r.inicio)} a ${formatarData(r.fim)}`],
            ["Total de entradas", { valor: r.entradas }],
            ["Total de gastos", { valor: r.gastos }],
          ],
          total: ["Saldo do período (entradas menos gastos)", { valor: r.saldo }],
        },
        origem: ORIGEM_TRANSACOES,
      };
    }

    case "categoria": {
      const categoria = detectarCategoria(pergunta, categorias);
      if (!categoria) break;
      const { transacoes, total } = gastoNaCategoria(ts, categoria);
      return {
        intencao,
        texto: `Você gastou ${formatarDinheiro(total)} com ${categoria} no período, em ${transacoes.length} ${transacoes.length === 1 ? "compra" : "compras"}.`,
        tabela: {
          colunas: COLUNAS_TRANSACAO,
          linhas: transacoes.map(linhaTransacao),
          total: ["Total", "", { valor: total }],
        },
        origem: ORIGEM_TRANSACOES,
      };
    }

    case "brasil":
      return {
        intencao,
        texto: TEXTO_BRASIL,
        links: [...LINKS_PLUGGY],
        paragrafos: [TEXTO_BRASIL_AVISO],
        origem: ORIGEM_PLUGGY,
      };

    case "ajuda":
      break;
  }

  return {
    intencao: "ajuda",
    texto:
      "Desculpe, essa eu ainda não sei responder. Posso ajudar com o seu saldo, gastos por categoria ou por mês, maiores gastos, entradas, pendências e um resumo do período. Que tal uma destas perguntas?",
    sugestoes: [
      ...SUGESTOES,
      "Quanto entrou na conta?",
      "Resumo do período",
      "Quanto gastei com comida?",
    ],
    origem: ORIGEM_AJUDA,
  };
}
