// Valores escolhidos pelo dono do app. Troque aqui e o app inteiro acompanha.
export const NOME_APP = "Assistente Financeiro";
export const NOME_BANCO = "Banco Horizonte";
export const AVISO_DADOS = "Dados fictícios para estudo. Não é uma conta real.";

export const COTACAO_USD_BRL = 5.7407;
export const COTACAO_FONTE = "PTAX de venda do Banco Central do Brasil";
export const COTACAO_DATA = "11/12/2026";

export const LINKS_PLUGGY = [
  { rotulo: "Item", url: "https://docs.pluggy.ai/pt/docs/connections/item" },
  {
    rotulo: "Consentimentos e expiração",
    url: "https://docs.pluggy.ai/pt/docs/connections/consents",
  },
  {
    rotulo: "Conectores Open Finance",
    url: "https://docs.pluggy.ai/pt/docs/open-finance/overview",
  },
  {
    rotulo: "Criando um Item",
    url: "https://docs.pluggy.ai/pt/docs/open-finance/creating-item",
  },
] as const;

export const SUGESTOES = [
  "Qual é o meu saldo?",
  "Gastos por categoria",
  "Gastos por mês",
  "Maiores gastos",
  "O que está pendente?",
  "Como isso funcionaria no Brasil?",
] as const;
