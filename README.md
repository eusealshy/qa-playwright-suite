<div align="center">
  <img src="./docs/hero-banner.svg" alt="qa-playwright-suite — Playwright E2E &amp; API Suite" width="100%" />

  <br /><br />

  <p>
    <a href="https://github.com/eusealshy/qa-playwright-suite/actions/workflows/ci.yml"><img src="https://github.com/eusealshy/qa-playwright-suite/actions/workflows/ci.yml/badge.svg" alt="Playwright QA Suite CI" /></a>
    <img src="https://img.shields.io/badge/Playwright-1.52-2EAD33?style=for-the-badge&logo=playwright&logoColor=white" alt="Playwright" />
    <img src="https://img.shields.io/badge/TypeScript-5.8_Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Pattern-Page_Object_Model-0F172A?style=for-the-badge" alt="Page Object Model" />
    <img src="https://img.shields.io/badge/Tests-18_E2E_+_API-059669?style=for-the-badge" alt="18 Tests" />
  </p>

  <p>
    <strong>Automated E2E &amp; REST API regression suite built to protect login, protected routes, catalog sorting, cart state, and full checkout before deploy.</strong><br />
    <em>Runs against live public environments (SauceDemo + JSONPlaceholder) with zero <code>waitForTimeout</code> and HTML trace reports on CI.</em>
  </p>
</div>

---

## Sumário

- [1. Problema](#1-problema)
- [2. Como Rodar em 3 Comandos](#2-como-rodar-em-3-comandos)
- [3. Arquitetura e Fluxo dos Testes](#3-arquitetura-e-fluxo-dos-testes)
- [4. Escolhas Técnicas e Trade-offs](#4-escolhas-técnicas-e-trade-offs)
- [5. Cobertura dos 18 Cenários](#5-cobertura-dos-18-cenários)
- [6. Troubleshooting (2 Erros Reais) & Limites](#6-troubleshooting-2-erros-reais--limites)

---

## 1. Problema

Validar manualmente login, bloqueio de contas, ordenação de preços, carrinho, checkout e respostas de API a cada Pull Request toma tempo e abre margem para regressão silenciosa em produção. Esta suíte automatiza os fluxos críticos de ponta a ponta com execução contínua no GitHub Actions.

---

## 2. Como Rodar em 3 Comandos

Os testes rodam diretamente contra ambientes públicos reais (sem precisar subir servidor local):

- **Web E2E:** [saucedemo.com](https://www.saucedemo.com)
- **REST API:** [jsonplaceholder.typicode.com](https://jsonplaceholder.typicode.com)

```bash
npm install
npx playwright install chromium
npm test
```

| Comando | O que faz |
| :--- | :--- |
| `npm run typecheck` | Valida tipagem estrita TypeScript (`tsc --noEmit`) sem gerar arquivos |
| `npm test` | Executa os 18 testes em headless Chromium e gera `playwright-report/` |
| `npm run test:ui` | Abre o Playwright UI Mode para depuração visual passo a passo |
| `npm run test:report` | Abre o relatório HTML interativo com traces e screenshots |

---

## 3. Arquitetura e Fluxo dos Testes

```mermaid
flowchart LR
    PR["Push / Pull Request"] --> CI["GitHub Actions (.github/workflows/ci.yml)"]
    CI --> TS["TypeScript Strict Check (tsc --noEmit)"]
    TS --> PW["Playwright Runner (Chromium + Request Fixture)"]
    PW --> POM["Page Objects (pages/LoginPage.ts · pages/ItemsPage.ts)"]
    POM --> WEB["SauceDemo E2E (14 cenários)"]
    PW --> API["JSONPlaceholder REST (4 cenários)"]
    WEB --> REP["HTML Report + Trace Artifact (14 dias)"]
    API --> REP
```

---

## 4. Escolhas Técnicas e Trade-offs

- **Playwright + TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`):** escolhido pela velocidade, auto-wait nativo (eliminando `waitForTimeout`) e suporte embutido a testes de API via `request` fixture sem instalar biblioteca extra.
- **Page Object Model (`pages/`):** separa seletores da regra de negócio do teste. Se um botão ou rótulo mudar na tela, a correção acontece em um único arquivo.
- **Seletores resilientes:** prioridade para `getByRole`, `getByPlaceholder` e `data-test`, evitando XPath frágil ou classes CSS de estilo.
- **O que ficou de fora de propósito:**
  - Apenas **Chromium** no CI inicial para manter o feedback de PR rápido (fácil expandir para Firefox/WebKit via `playwright.config.ts`).
  - Sem **Cucumber/BDD** para evitar camada extra de manutenção quando o público principal é o time de engenharia/QA.

---

## 5. Cobertura dos 18 Cenários

| Módulo | Arquivo | Quantidade | Foco principal |
| :--- | :--- | :---: | :--- |
| **Autenticação & Rotas** | `tests/auth/login.spec.ts` | 6 | Login válido, usuário bloqueado, senha incorreta, campo vazio, rota protegida e logout |
| **Catálogo, Carrinho & Checkout** | `tests/items/inventory.spec.ts` | 8 | Ordenação A-Z/Z-A/preços, adicionar/remover carrinho, badge zerado, detalhe do item e compra E2E |
| **Contrato REST API** | `tests/api/posts.spec.ts` | 4 | Status HTTP (`200`, `201`, `404`) + validação de contrato com type guard em `unknown` |

<details>
<summary><strong>Clique para expandir a lista completa dos 18 testes</strong></summary>

1. Login com credenciais válidas exibe catálogo com 6 produtos
2. Usuário suspenso (`locked_out_user`) recebe mensagem de bloqueio
3. Senha incorreta exibe erro de credenciais inválidas
4. Campo usuário vazio dispara validação obrigatória
5. Acesso direto a `/inventory.html` sem sessão redireciona e bloqueia
6. Logout encerra sessão e retorna para a tela inicial
7. Ordenação por nome A → Z
8. Ordenação por nome Z → A
9. Ordenação por preço menor → maior
10. Ordenação por preço maior → menor
11. Adicionar 2 produtos atualiza o contador do carrinho para `2`
12. Remover produto zera e oculta o badge do carrinho
13. Abrir detalhe do produto valida nome e preço (`$49.99`)
14. Fluxo completo de checkout E2E até confirmação do pedido
15. `GET /posts` retorna HTTP 200 e lista válida
16. `GET /posts/1` retorna payload com `id === 1`
17. `GET /posts/999999` retorna HTTP 404
18. `POST /posts` cria recurso e devolve HTTP 201 com dados enviados

</details>

---

## 6. Troubleshooting (2 Erros Reais) & Limites

### Erros prevenidos na construção
1. **Flakiness por espera fixa (`waitForTimeout`):** testes baseados em tempo fixo passam localmente e quebram no CI. **Solução:** zero `waitForTimeout`; todas as checagens usam assertions auto-retrying (`toHaveText`, `toBeVisible`, `toBeHidden`) e `trace: 'on-first-retry'`.
2. **Validação insegura de resposta de API com `any`/`as`:** payloads externos podem mudar de formato sem aviso. **Solução:** parse tipado em `unknown` com type guard explícito (`isPostPayload`) validando cada campo em tempo de execução.

### Limites atuais
- Os testes dependem da disponibilidade externa do SauceDemo e do JSONPlaceholder; indisponibilidade externa quebra o CI por falha de ambiente, não de código.
- A suíte cobre funcionalidade e contrato REST, mas não inclui visual regression pixel-a-pixel nem teste de carga.

---

<div align="center">
  <sub>Built by <a href="https://github.com/eusealshy">Gabriel Amorim (@eusealshy)</a> · MIT License</sub>
</div>
