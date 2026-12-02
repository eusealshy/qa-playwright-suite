# Cola de Entrevista (1 Página Simples) — `qa-playwright-suite`

> Leia antes da entrevista. Sem palavra difícil: é só falar do jeito que está aqui.

---

## 1. Explicação de 30 segundos ("Me fala desse projeto no seu GitHub")

> "Criei uma suíte com 18 testes automatizados usando Playwright e TypeScript para testar uma loja real na internet (login, bloqueio de conta, ordenação de preço, carrinho e compra completa) e também 4 testes de API. Organizei tudo em Page Object Model para ficar fácil de manter e coloquei no GitHub Actions para rodar sozinho a cada mudança, sem depender de ninguém apertar botão."

---

## 2. Perguntas que recrutador ou Tech Lead mais faz (e resposta curta)

- **"Por que você usou Page Object Model (`pages/`)?"**
  > "Para separar onde o botão está na tela do que o teste quer validar. Se um botão mudar de lugar amanhã, eu arrumo em 1 arquivo só (`LoginPage` ou `ItemsPage`) em vez de sair caçando em 18 testes."

- **"Como você evita teste instável (flaky)?"**
  > "Não uso tempo fixo (`waitForTimeout`). Uso as esperas inteligentes do próprio Playwright (`expect` que espera o elemento ficar pronto) e seletores que o usuário enxerga (`getByRole`, `getByPlaceholder` e `data-test`). Se falhar no CI, ele grava o trace e o print da tela na hora."

- **"Por que colocou teste de API junto com E2E?"**
  > "Porque no dia a dia de QA nem tudo precisa abrir navegador. Testar status HTTP (200, 201, 404) e se os campos da resposta vieram certos é muito mais rápido e pega quebra de backend antes mesmo da tela carregar."

- **"Por que deixou Firefox/WebKit e Cucumber de fora?"**
  > "Por escolha prática: no CI, rodar só Chromium dá resposta rápida no Pull Request sem travar o time. E Cucumber adiciona camada extra que só vale a pena quando pessoas não-técnicas realmente leem os cenários."

- **"Como isso conecta com sua experiência na Triadmarkets?"**
  > "Na Triadmarkets eu validava quase todo Pull Request antes de ir pra produção e testava fluxos com dinheiro real onde não podia ter erro. Esse projeto mostra esse mesmo cuidado de QA, agora automatizado para rodar em cada PR."

---

## 3. Pontos de atenção (transparência total — zero Zona Vermelha)

- **Se perguntarem seu nível de código/automação:** seja direto — *"Meu forte principal de produção é QA manual crítico, PR gatekeeping e stress testing (1+ ano na Triadmarkets). Criei essa suíte em Playwright + TypeScript usando meu olhar de QA + apoio de IA para estruturar automação limpa e rodar no CI."*
- **Se perguntarem o limite do projeto:** diga com naturalidade — *"Os testes rodam em sites públicos de demonstração; se o site externo ficar fora do ar, o teste acusa falha de ambiente. Em empresa, eu apontaria a variável `BASE_URL` para o ambiente de staging."*
- **Nunca invente o que não está no código:** são exatamente **18 testes** (6 de login/sessão + 8 de catálogo/carrinho/checkout + 4 de API) rodando em **Chromium** via **GitHub Actions**.
