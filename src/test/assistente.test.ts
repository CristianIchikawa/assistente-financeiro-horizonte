import { describe, expect, it } from "vitest";

import {
  gastoPorCategoria,
  gastoPorMes,
  maioresGastos,
  paraReais,
  resumoPeriodo,
  totalEntradas,
  totalGastos,
} from "@/lib/assistente/calculos";
import { COTACAO_USD_BRL } from "@/lib/assistente/config";
import { dados } from "@/lib/assistente/dados";
import { formatarBRL, formatarDinheiro, formatarUSD } from "@/lib/assistente/formato";
import { detectarIntencao, responder } from "@/lib/assistente/responder";

const ts = dados.transacoes;

describe("critérios de aceite", () => {
  it("saldo: atual 500,00, disponível 479,97 e pendência do Uber de 20,03", () => {
    const r = responder("Qual é o meu saldo?");
    expect(r.texto).toContain("US$ 500,00");
    expect(r.texto).toContain("US$ 479,97");
    expect(r.texto).toContain("US$ 20,03");
    expect(r.texto).toContain("pendentes");
    expect(r.tabela?.linhas).toEqual([["09/12/2026", "Uber", { valor: 20.03 }]]);
    expect(r.origem).toContain("/accounts/get");
  });

  it("total de gastos é 8.151,72 (novembro 4.272,67; dezembro 3.879,05)", () => {
    expect(totalGastos(ts)).toBe(8151.72);
    expect(gastoPorMes(ts).map((m) => [m.nome, m.total])).toEqual([
      ["2026-11", 4272.67],
      ["2026-12", 3879.05],
    ]);
    expect(responder("Gastos por mês").texto).toContain("US$ 8.151,72");
  });

  it("total de entradas é 15.351,33", () => {
    expect(totalEntradas(ts)).toBe(15351.33);
    expect(responder("Quanto entrou na conta?").texto).toContain("US$ 15.351,33");
  });

  it("maior gasto é o aluguel de 3.200,00, em Moradia", () => {
    const maior = maioresGastos(ts, 5)[0];
    expect(maior?.valor).toBe(3200);
    expect(maior?.descricao).toMatch(/rent/i);
    expect(maior?.categoria_ajustada).toBe("Moradia");
    expect(maioresGastos(ts, 5)).toHaveLength(5);
  });

  it("saldo atual em reais = 500,00 × cotação", () => {
    expect(paraReais(500, COTACAO_USD_BRL)).toBeCloseTo(500 * COTACAO_USD_BRL, 2);
    expect(formatarDinheiro(500)).toBe(`US$ 500,00 (≈ ${formatarBRL(500)})`);
    expect(responder("saldo").texto).toContain(formatarBRL(500));
  });

  it("toda resposta mostra a linha Origem", () => {
    const perguntas = [
      "Qual é o meu saldo?",
      "Gastos por categoria",
      "Gastos por mês",
      "Maiores gastos",
      "Quais foram as entradas?",
      "O que está pendente?",
      "Resumo do período",
      "Quanto gastei com comida?",
      "Como isso funcionaria no Brasil?",
      "Qual a previsão do tempo?",
    ];
    for (const p of perguntas) expect(responder(p).origem).toMatch(/^Origem: /);
  });
});

describe("regras de dados", () => {
  it("gasto por categoria usa a categoria ajustada, do maior para o menor", () => {
    const grupos = gastoPorCategoria(ts);
    expect(grupos[0]).toMatchObject({ nome: "Moradia", total: 6400 });
    const totais = grupos.map((g) => g.total);
    expect(totais).toEqual([...totais].sort((a, b) => b - a));
    expect(Math.round(totais.reduce((a, b) => a + b, 0) * 100)).toBe(815172);
  });

  it("resumo: saldo do período é entradas menos gastos", () => {
    const r = resumoPeriodo(ts);
    expect(r).toEqual({
      inicio: "2026-11-10",
      fim: "2026-12-10",
      entradas: 15351.33,
      gastos: 8151.72,
      saldo: 7199.61,
    });
  });

  it("gasto em uma categoria específica", () => {
    const r = responder("quanto gastei com comida?");
    expect(r.intencao).toBe("categoria");
    expect(r.texto).toContain("Alimentação");
    expect(r.texto).toContain(formatarUSD(168.96));
  });
});

describe("intenções e origem", () => {
  it("reconhece as perguntas sugeridas", () => {
    expect(detectarIntencao("Qual é o meu saldo?")).toBe("saldo");
    expect(detectarIntencao("Gastos por categoria")).toBe("por_categoria");
    expect(detectarIntencao("Gastos por mês")).toBe("por_mes");
    expect(detectarIntencao("Maiores gastos")).toBe("maiores");
    expect(detectarIntencao("O que está pendente?")).toBe("pendentes");
    expect(detectarIntencao("Como isso funcionaria no Brasil?")).toBe("brasil");
    expect(detectarIntencao("Resumo do período")).toBe("resumo");
    expect(detectarIntencao("me conta uma piada")).toBe("ajuda");
  });

  it("cada assunto aponta para a origem certa", () => {
    expect(responder("Maiores gastos").origem).toContain("/transactions/sync");
    expect(responder("O que está pendente?").origem).toContain("/transactions/sync");
    expect(responder("Como isso funcionaria no Brasil?").origem).toContain("Pluggy");
  });

  it("fora do escopo, sugere perguntas", () => {
    const r = responder("Qual a previsão do tempo?");
    expect(r.intencao).toBe("ajuda");
    expect(r.sugestoes?.length).toBeGreaterThan(0);
  });
});
