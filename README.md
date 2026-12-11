# Assistente Financeiro Horizonte

Um assistente financeiro conversacional desenvolvido como projeto de estudo para o desafio da DIO, utilizando o Lovable e dados fictícios do ambiente Sandbox da Plaid.

O projeto simula um assistente integrado ao aplicativo de um banco fictício, permitindo que o cliente consulte informações financeiras por meio de perguntas em linguagem natural.

> **Aviso:** Este aplicativo utiliza dados fictícios exclusivamente para fins educacionais. Não representa uma conta bancária real.

## 1. Objetivo do Projeto

O objetivo é demonstrar como um assistente financeiro pode ser disponibilizado no ambiente em que o cliente já realiza suas atividades bancárias, facilitando o acesso a informações sobre saldo, entradas, despesas e movimentações.

O cenário escolhido foi o de um banco fictício chamado Horizonte. A proposta é permitir que o cliente consulte sua situação financeira por meio de uma interface de chat, sem precisar navegar por diferentes telas ou relatórios.

## 2. Funcionalidades

O assistente permite consultar:

- Saldo atual e disponível da conta.
- Gastos organizados por categoria.
- Gastos agrupados por mês.
- As cinco maiores despesas.
- Entradas financeiras e seus respectivos valores.
- Transações pendentes.
- Resumo financeiro de determinado período.
- Gastos em uma categoria específica.
- Explicação sobre como uma integração financeira funcionaria no Brasil utilizando a Pluggy.

As respostas são apresentadas em português simples, com tabelas quando necessário e indicação da origem dos dados.

## 3. Tecnologias Utilizadas

- **Lovable:** desenvolvimento da interface e publicação do aplicativo.
- **GitHub:** versionamento e armazenamento do código-fonte.
- **Plaid Sandbox:** origem dos dados bancários fictícios utilizados no projeto.
- **Plaid MCP:** ferramenta utilizada durante o processo de consulta e exploração dos recursos da Plaid.
- **Pluggy MCP:** acesso à documentação técnica da Pluggy durante o desenvolvimento.
- **JSON:** armazenamento local dos dados utilizados pelo assistente.

## 4. Origem dos Dados e Funcionamento

Os dados financeiros utilizados no aplicativo têm como referência o ambiente Sandbox da Plaid, utilizando o perfil de teste `user_yuppie`.

As informações foram organizadas em um arquivo JSON local, localizado em:

`src/data/dados_chat.json`

Na Etapa 1, o aplicativo não realiza chamadas bancárias em tempo real. As respostas são produzidas a partir dos dados locais, por meio de regras de reconhecimento de palavras-chave e cálculos realizados pelo próprio aplicativo.

As principais origens utilizadas como referência são:

| Informação | Origem |
|---|---|
| Contas e saldos | Plaid Sandbox — `/accounts/get` |
| Transações e despesas | Plaid Sandbox — `/transactions/sync` |
| Categorias e períodos | Dados locais derivados das transações |
| Explicação sobre o cenário brasileiro | Documentação da Pluggy |

**Importante:** os endpoints representam a origem das informações utilizadas na preparação dos dados. Eles não são consultados diretamente pelo chat durante sua execução.

## 5. Configuração dos Servidores MCP

Durante o desenvolvimento, foram explorados dois servidores MCP, utilizando o Codex como ambiente de trabalho.

### 5.1. Pluggy MCP

A Pluggy foi utilizada como referência para compreender o funcionamento de integrações financeiras no Brasil.

O servidor MCP disponibiliza acesso à documentação técnica, referências da API, exemplos e orientações de integração.

Configuração utilizada como referência:

- Tipo: Streamable HTTP.
- URL: `https://mcp.pluggy.ai/mcp`.
- Chave de API: não necessária para consultar a documentação pública.

Documentação oficial: https://docs.pluggy.ai/pt/docs/developer-tools/mcp

### 5.2. Plaid MCP

A Plaid foi utilizada para explorar dados financeiros fictícios e compreender o funcionamento de consultas bancárias por meio de ferramentas MCP.

A configuração utiliza:

- Tipo: STDIO.
- Ambiente: Sandbox.
- Gerenciador de execução: `uvx`.
- Pacote: `mcp-server-plaid`.
- Credenciais: Client ID e Secret disponibilizados pelo painel de desenvolvedor da Plaid.

As credenciais devem permanecer em configurações locais e variáveis de ambiente, nunca no repositório público.

Documentação oficial: https://plaid.com/docs/sandbox/

### 5.3. Fluxo de Funcionamento

O fluxo conceitual do projeto é:

1. A Plaid Sandbox fornece os dados financeiros fictícios.
2. Os dados são consultados e organizados em formato JSON.
3. O arquivo JSON é utilizado pelo aplicativo como fonte local.
4. O cliente envia uma pergunta pelo chat.
5. O assistente identifica a intenção e executa os cálculos necessários.
6. A resposta é apresentada em linguagem simples, acompanhada da origem dos dados.

A Pluggy entra como referência para compreender como uma solução equivalente poderia funcionar utilizando instituições financeiras brasileiras e os conceitos de Open Finance.

## 6. Como Funcionaria no Brasil?

Em uma implementação real, um aplicativo poderia utilizar a Pluggy para se comunicar com instituições financeiras.

Um Connector permite a comunicação com uma instituição financeira. Com a autorização do cliente, é criado um Item, que representa a conexão com aquela instituição. A partir dessa conexão, o aplicativo pode consultar informações disponíveis, como contas, saldos e transações.

O consentimento do cliente é indispensável para o compartilhamento de seus dados financeiros.

Referências:
- Pluggy MCP: https://docs.pluggy.ai/pt/docs/developer-tools/mcp
- Documentação Pluggy: https://docs.pluggy.ai/

Este projeto utiliza dados fictícios da Plaid Sandbox, que funciona como um ambiente de testes. Em produção, o Open Finance brasileiro exige consentimento do cliente e mecanismos adequados de segurança.

## 7. Melhoria Implementada: Conversão para Reais

Uma das melhorias incorporadas ao projeto foi a apresentação dos valores financeiros em duas moedas: dólar americano (USD) e real brasileiro (BRL).

A conversão utiliza uma constante fixa de demonstração:

`COTACAO_USD_BRL = 5.74`

Os valores são apresentados no formato:

`US$ 500,00 (≈ R$ 2.870,00)`

A cotação é fixa e utilizada exclusivamente para fins didáticos. Não representa uma cotação cambial em tempo real.

A taxa utilizada é informada no rodapé do aplicativo, permitindo que o usuário compreenda a referência utilizada nos cálculos.

## 8. Capturas de Tela

### Integração Pluggy

**01 — Conexão Pluggy (Item)**

![Conexão Pluggy](docs/prints/01-pluggy-item.png)

**02 — Funcionamento do Pluggy no Brasil**

![Pluggy no Brasil](docs/prints/02-pluggy-brasil.png)

### Integração Plaid

**03 — Consulta de contas Plaid Sandbox**

![Contas Plaid](docs/prints/03-plaid-contas.png)

### Aplicação Assistente Financeiro Horizonte

**04 — Consulta de Gastos por Período**

![Gastos por período](docs/prints/04-gastos-periodo.png)

**05 — Consulta de Saldo**

![Saldo da conta](docs/prints/05-app-saldo.png)

**06 — Consulta de Gastos por Categoria**

![Gastos por categoria](docs/prints/06-app-categorias.png)

**07 — Explicação sobre Integração Financeira no Brasil**

![Integração financeira no Brasil](docs/prints/07-app-brasil.png)

**08 — Aplicação em Dispositivo Móvel**

![Aplicação em celular](docs/prints/08-app-celular.png)

**09 — Consulta de Gastos por Mês**

![Gastos por mês](docs/prints/09-app-gastos-mes.png)

**10 — Consulta de Maiores Despesas**

![Consulta de Maiores Despesas](docs/prints/10-app-maiores-gastos.png)
## 9. Especificação e desenvolvimento

O projeto foi desenvolvido a partir da especificação proposta no desafio da DIO, utilizando o Lovable para construir a interface conversacional.

Durante o desenvolvimento, foram trabalhados os seguintes pontos:

- Estruturação do chat e da interface financeira.
- Organização dos dados fictícios em JSON.
- Implementação das consultas e cálculos financeiros.
- Apresentação da origem das informações.
- Conversão dos valores de dólar para real.
- Ajustes visuais e organização das respostas.

A especificação original utilizada na construção do aplicativo pode ser consultada em `docs/ESPECIFICACAO.md`.

## 10. Como Executar Localmente

Para executar o projeto em ambiente local, é necessário ter Node.js e npm instalados.

Clone o repositório:

```bash
git clone https://github.com/CristianIchikawa/assistente-financeiro-horizonte.git
```

Acesse a pasta:

```bash
cd assistente-financeiro-horizonte
```

Instale as dependências:

```bash
npm install
```

Inicie o ambiente de desenvolvimento:

```bash
npm run dev
```

O aplicativo ficará disponível no endereço local informado pelo terminal.

## 11. Escopo e Limitações

Esta versão corresponde à Etapa 1 da proposta.

O aplicativo:

- Utiliza dados fictícios armazenados localmente.
- Não possui autenticação de clientes.
- Não possui backend financeiro.
- Não realiza consultas bancárias em tempo real.
- Não armazena credenciais bancárias.
- Não realiza movimentações financeiras.

Uma possível evolução seria desenvolver uma Etapa 2 com backend próprio, integração segura com provedores financeiros e gerenciamento de credenciais exclusivamente no servidor.

## 12. Aplicativo publicado

**Acesse o Assistente Financeiro Horizonte:**

https://assistente-financeiro-horizonte.lovable.app

---

**Projeto desenvolvido para fins educacionais — Desafio DIO.**

Desenvolvido com Lovable, Plaid Sandbox e documentação da Pluggy.
