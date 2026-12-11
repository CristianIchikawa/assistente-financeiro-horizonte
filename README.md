# Assistente Financeiro Horizonte

# Especificação: Assistente Financeiro [assistente-financeiro-mcp] (Etapa 1)

## Objetivo
Web app em formato de chat, dentro do app do banco fictício [NOME DO BANCO],
que responde em português simples perguntas sobre a conta do cliente.
Dados fictícios do sandbox da Plaid, embutidos no app.

## Contexto
- Projeto de estudo (desafio DIO). Não é um banco real.
- Dados: API sandbox da Plaid (perfil de teste "user_yuppie"), convertidos
  para o JSON no fim desta especificação.
- Explicação do cenário brasileiro: documentação da Pluggy.
- Etapa 1: tudo local. Nenhuma chave, token, API externa ou login.

## Dados
- Usar SOMENTE o JSON abaixo, salvo em src/data/dados_chat.json.
- Gasto = tipo "saida". Entrada = tipo "entrada".
- Usar "categoria_ajustada" nas respostas, nunca "categoria_original".

## Perguntas que o chat responde
1. Saldo: atual e disponível, explicando que a diferença vem de
   transações pendentes (listar as pendentes).
2. Gasto por categoria: tabela do maior para o menor, com total.
3. Gasto por mês: tabela por mês, com total.
4. Maiores gastos: os 5 maiores, com data, descrição e valor.
5. Entradas: lista e total.
6. Pendentes: transações com pendente = true.
7. Resumo do período: período, total de entradas, total de gastos e
   saldo do período (entradas menos gastos).
8. Gasto em uma categoria específica (ex.: "quanto gastei com comida?").
9. "Como isso funcionaria no Brasil?": resposta da seção Pluggy abaixo.
Fora disso, responder com educação o que o assistente sabe fazer e
sugerir as perguntas acima.

## Como responder (sem IA externa nesta etapa)
- Reconhecer a intenção por palavras-chave em português.
- Calcular tudo a partir do JSON, em funções puras e testáveis.
- Cada resposta: uma frase curta em linguagem simples, uma tabela quando
  fizer sentido e a linha de origem (seção abaixo).

## Caminho de cada resposta
Toda resposta termina com "Origem:" e o endpoint de onde o dado veio:
- saldo e conta → sandbox Plaid, POST /accounts/get
- transações, categorias, meses, maiores gastos, entradas e pendentes
  → sandbox Plaid, POST /transactions/sync
- explicação do Brasil → documentação da Pluggy
Ex.: "Origem: sandbox Plaid, /accounts/get (dados fictícios)".

## Como funcionaria no Brasil (Pluggy)
Resposta fixa:
"Um app usa um Connector para se comunicar com uma instituição financeira.
Com a autorização do cliente, cria um Item, que representa a conexão dele
com essa instituição. O app pode então consultar dados disponíveis, como
saldo e transações. O consentimento é necessário porque o cliente precisa
autorizar o compartilhamento dos dados pelo banco; sem ele, o app não pode
acessá-los pelo Open Finance."
Em seguida, os links (abrir em nova aba):
[COLE AQUI OS LINKS DA PLUGGY QUE VOCÊ CONFERIU]
E a frase: "Este app usa dados fictícios da Plaid, um laboratório. Em
produção, o Open Finance brasileiro exige consentimento do cliente e segurança."

## Melhoria: valores em reais
- Constante COTACAO_USD_BRL = [VALOR], fonte: [ex.: PTAX do Banco Central
  de DD/MM/AAAA].
- Todo valor aparece em dólar e em reais: "US$ 500,00 (≈ R$ X)".
- Rodapé fixo declarando a cotação, a fonte e a data.

## Interface
- Topo: nome do app e aviso fixo e visível:
  "Dados fictícios para estudo. Não é uma conta real."
- Área de chat com mensagens do cliente e do assistente.
- Botões de sugestão: "Qual é o meu saldo?", "Gastos por categoria",
  "Gastos por mês", "Maiores gastos", "O que está pendente?",
  "Como isso funcionaria no Brasil?".
- Responsivo (bom no celular), com tema claro e escuro.

## Fora de escopo
Login, backend, chamadas reais à Plaid ou à Pluggy, armazenamento de
chaves, edição de transações.

## Critérios de aceite
- "Qual é o meu saldo?" → atual US$ 500,00, disponível US$ 479,97, diferença
  explicada pela pendência do Uber de US$ 20,03; origem /accounts/get.
- Total de gastos: US$ 8.151,72 (novembro US$ 4.272,67; dezembro US$ 3.879,05).
- Total de entradas: US$ 15.351,33.
- Maior gasto: aluguel de US$ 3.200,00, na categoria Moradia.
- Saldo atual em reais = 500,00 × COTACAO_USD_BRL.
- Toda resposta mostra a linha "Origem:".
- O aviso de dados fictícios aparece em todas as telas.
- Nenhuma chave, token ou identificador no código.

## Dados (src/data/dados_chat.json)

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://assistente-financeiro-horizonte.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/e240fe25-ad82-42b4-8db9-c505ebd2a4d3).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
