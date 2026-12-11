// Funções puras: recebem os dados e devolvem números. Nada de tela aqui.

export type Transacao = {
  data: string; // AAAA-MM-DD
  descricao: string;
  valor: number;
  categoria_original: string;
  categoria_ajustada: string;
  pendente: boolean;
  tipo: string; // "saida" = gasto, "entrada" = entrada
};

export type Conta = {
  nome: string;
  tipo: string;
  saldo_atual: number;
  saldo_disponivel: number;
  moeda: string;
};

export type DadosChat = { conta: Conta[]; transacoes: Transacao[] };

const centavos = (valor: number) => Math.round(Math.abs(valor) * 100);

/** Soma em centavos para não acumular erro de ponto flutuante. */
export function somar(transacoes: Transacao[]): number {
  return transacoes.reduce((total, t) => total + centavos(t.valor), 0) / 100;
}

export const gastos = (ts: Transacao[]) => ts.filter((t) => t.tipo === "saida");
export const entradas = (ts: Transacao[]) => ts.filter((t) => t.tipo === "entrada");
export const pendentes = (ts: Transacao[]) => ts.filter((t) => t.pendente === true);

export const totalGastos = (ts: Transacao[]) => somar(gastos(ts));
export const totalEntradas = (ts: Transacao[]) => somar(entradas(ts));

export function saldoConta(conta: Conta) {
  const diferenca = (centavos(conta.saldo_atual) - centavos(conta.saldo_disponivel)) / 100;
  return { atual: conta.saldo_atual, disponivel: conta.saldo_disponivel, diferenca };
}

function agrupar(ts: Transacao[], chave: (t: Transacao) => string) {
  const grupos = new Map<string, Transacao[]>();
  for (const t of ts) {
    const k = chave(t);
    const lista = grupos.get(k);
    if (lista) lista.push(t);
    else grupos.set(k, [t]);
  }
  return [...grupos.entries()].map(([nome, itens]) => ({
    nome,
    total: somar(itens),
    quantidade: itens.length,
  }));
}

/** Gasto por categoria ajustada, do maior para o menor. */
export function gastoPorCategoria(ts: Transacao[]) {
  return agrupar(gastos(ts), (t) => t.categoria_ajustada).sort(
    (a, b) => b.total - a.total || a.nome.localeCompare(b.nome),
  );
}

/** Gasto por mês (AAAA-MM), em ordem de data. */
export function gastoPorMes(ts: Transacao[]) {
  return agrupar(gastos(ts), (t) => t.data.slice(0, 7)).sort((a, b) =>
    a.nome.localeCompare(b.nome),
  );
}

export function maioresGastos(ts: Transacao[], quantidade = 5) {
  return [...gastos(ts)]
    .sort((a, b) => b.valor - a.valor || a.data.localeCompare(b.data))
    .slice(0, quantidade);
}

export function gastoNaCategoria(ts: Transacao[], categoria: string) {
  const itens = gastos(ts).filter((t) => t.categoria_ajustada === categoria);
  return { transacoes: itens, total: somar(itens) };
}

export function resumoPeriodo(ts: Transacao[]) {
  const datas = ts.map((t) => t.data).sort();
  const totalE = totalEntradas(ts);
  const totalG = totalGastos(ts);
  return {
    inicio: datas[0] ?? "",
    fim: datas[datas.length - 1] ?? "",
    entradas: totalE,
    gastos: totalG,
    saldo: (Math.round(totalE * 100) - Math.round(totalG * 100)) / 100,
  };
}

export function paraReais(valorUsd: number, cotacao: number): number {
  return Math.round(valorUsd * cotacao * 100) / 100;
}
