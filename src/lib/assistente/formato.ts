import { paraReais } from "./calculos";
import { COTACAO_USD_BRL } from "./config";

const MESES = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];

/** 8151.72 -> "8.151,72" (padrão brasileiro, sem depender do ambiente). */
export function formatarNumero(valor: number, casas = 2): string {
  const [inteiro = "0", decimal = ""] = Math.abs(valor).toFixed(casas).split(".");
  const comPontos = inteiro.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${valor < 0 ? "-" : ""}${comPontos}${casas > 0 ? `,${decimal}` : ""}`;
}

export const formatarUSD = (valor: number) => `US$ ${formatarNumero(valor)}`;
export const formatarBRL = (valorUsd: number, cotacao = COTACAO_USD_BRL) =>
  `R$ ${formatarNumero(paraReais(valorUsd, cotacao))}`;

/** "US$ 500,00 (≈ R$ 2.870,35)" */
export const formatarDinheiro = (valorUsd: number, cotacao = COTACAO_USD_BRL) =>
  `${formatarUSD(valorUsd)} (≈ ${formatarBRL(valorUsd, cotacao)})`;

/** "2026-11-10" -> "10/11/2026" */
export function formatarData(iso: string): string {
  const [ano = "", mes = "", dia = ""] = iso.split("-");
  return `${dia}/${mes}/${ano}`;
}

/** "2026-11" -> "novembro de 2026" */
export function nomeMes(anoMes: string): string {
  const [ano = "", mes = "1"] = anoMes.split("-");
  return `${MESES[Number(mes) - 1] ?? mes} de ${ano}`;
}
