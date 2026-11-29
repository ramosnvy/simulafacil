# SimulaFácil

[![CI/CD](https://github.com/ramosnvy/simulafacil/actions/workflows/ci.yml/badge.svg)](https://github.com/ramosnvy/simulafacil/actions/workflows/ci.yml)
[![CodeQL](https://github.com/ramosnvy/simulafacil/actions/workflows/codeql.yml/badge.svg)](https://github.com/ramosnvy/simulafacil/actions/workflows/codeql.yml)
[![Monitoramento](https://github.com/ramosnvy/simulafacil/actions/workflows/monitoramento.yml/badge.svg)](https://github.com/ramosnvy/simulafacil/actions/workflows/monitoramento.yml)

Simuladores financeiros gratuitos, rápidos e sem cadastro.

**Aplicação publicada:** <https://ramosnvy.github.io/simulafacil/>
**Imagem Docker:** `ghcr.io/ramosnvy/simulafacil`

---

## 1. Sobre o projeto

O **SimulaFácil** é uma Single Page Application (SPA) com simuladores financeiros que ajudam
pessoas a decidir sobre investimentos e financiamentos. Todos os cálculos rodam no navegador,
sem backend.

O projeto é o trabalho final da disciplina de **Integração Contínua (IC18SW — UTFPR)**. A
aplicação é propositalmente simples: o foco é o **processo automatizado** que valida, constrói,
publica e monitora cada versão:

```
Código → Git → Pipeline → Testes → Qualidade → Segurança → Build → Deploy → Aplicação → Monitoramento
```

## 2. Serviço proposto

**Problema:** muita gente contrata um financiamento ou escolhe onde investir sem conseguir ver o
efeito dos juros no longo prazo. As calculadoras disponíveis costumam ser confusas, pedir
cadastro ou estar presas à venda de um produto.

**Solução:** simulações claras, comparativas e sem cadastro.

**Público-alvo:** quem está começando a investir, quem planeja comprar imóvel ou veículo
financiado e estudantes de educação financeira.

**Monetização (não implementada, apenas prevista na interface):**

- anúncios display nos espaços reservados (`AdSlot`) de todas as páginas;
- ofertas patrocinadas de bancos e corretoras no comparador de investimentos;
- marketing de afiliados (comissão por abertura de conta);
- versão premium futura com relatórios em PDF e simulações salvas.

## 3. Funcionalidades

- **Juros compostos:** valor inicial, aportes mensais, taxa e prazo, com gráfico da evolução do
  patrimônio e tabela ano a ano.
- **Financiamento:** compara **SAC** e **Price** (primeira e última parcela, total de juros,
  economia) e mostra a tabela mês a mês.
- **Comparador de investimentos:** ranking de Poupança, Tesouro Selic, CDBs e LCI pelo
  rendimento líquido, com a tabela regressiva do IR. Dados em `src/data/investimentos.json`.
- Validação dos campos com mensagens de erro.
- Navegação sem recarregamento (React Router), layout responsivo.
- Espaços de publicidade e oferta patrocinada.
- Versão publicada exibida no rodapé e em `/version.json`.

## 4. Tecnologias utilizadas

| Área | Ferramenta | Por quê |
|---|---|---|
| Interface | React 19, React Router 7 | SPA com componentes e rotas no cliente |
| Build | Vite 8 | build rápido, gera arquivos estáticos com hash |
| Testes | Vitest, Testing Library, jsdom | integrados ao Vite; testam funções e telas como o usuário usa |
| Cobertura | @vitest/coverage-v8 | relatório LCOV/HTML e limites mínimos |
| Qualidade | ESLint, SonarQube Cloud (opcional) | lint/análise estática no pipeline e quality gate |
| Segurança | npm audit, Dependency Review, Gitleaks, Semgrep, CodeQL, Trivy, Dependabot | ver [seção 10](#10-segurança) |
| CI/CD | GitHub Actions | integrado ao repositório, gratuito para repositórios públicos |
| Hospedagem | GitHub Pages | gratuito, HTTPS, deploy direto do pipeline |
| Container | Docker, nginx-unprivileged, GHCR | bônus: imagem pequena, sem root, registry gratuito |

## 5. Arquitetura da aplicação

```
src/
├── main.jsx              # ponto de entrada
├── App.jsx               # rotas (HashRouter)
├── components/           # Header, Footer, Layout, AdSlot, NumberField
├── pages/                # Home, JurosCompostos, Financiamento, Investimentos, Sobre, NotFound
├── lib/
│   ├── finance.js        # cálculos (juros, SAC, Price, IR, poupança) — funções puras
│   └── format.js         # formatação de moeda/percentual e leitura de números
├── data/investimentos.json
└── test/setup.js         # configuração dos testes
```

- **Lógica separada da interface:** todos os cálculos ficam em `lib/finance.js` como funções
  puras. Isso facilita testar com precisão e reaproveitar.
- **HashRouter** (`/#/financiamento`): o GitHub Pages não tem fallback de SPA, e as rotas com
  `#` funcionam em qualquer servidor estático.
- **`base: './'`** no Vite: caminhos relativos permitem que o mesmo artefato rode em
  `/simulafacil/` (Pages) e em `/` (Docker).
- **Sem backend:** os dados vêm de um JSON versionado junto com o código.

Estrutura do repositório:

```
.github/
├── workflows/ci.yml            # pipeline CI/CD
├── workflows/codeql.yml        # SAST CodeQL
├── workflows/monitoramento.yml # health check agendado
├── dependabot.yml              # atualização automática de dependências
└── pull_request_template.md
docker/                          # configuração do nginx
scripts/healthcheck.sh           # health check usado no smoke test, no Docker e no monitoramento
Dockerfile, .dockerignore, .gitleaks.toml, sonar-project.properties
```

## 6. Estratégia de branches e versionamento

**GitHub Flow** com versionamento semântico. O projeto tem uma única pessoa e um único ambiente
publicado, então um fluxo com `develop`/`release` (Git Flow) só acrescentaria merges sem
benefício.

```
main ──●────────●──────────●──────────●───── (sempre publicável; cada merge publica)
        \      /  \       /  \       /
         feature/…   ci/…       docs/…
```

- **`main`**: sempre estável. Cada merge dispara o deploy.
- **Branches de trabalho** saem da `main`, com prefixo pelo tipo:
  `feature/`, `fix/`, `ci/`, `docs/`, `chore/`. Ex.: `feature/testes-automatizados`,
  `ci/pipeline-cicd`, `ci/monitoramento`, `feature/docker`.
- **Pull Request obrigatório** para entrar na `main`. O PR roda o pipeline completo (menos o
  deploy) e só é mesclado com tudo verde. O template de PR traz um checklist.
- **Proteção da `main`**: push direto bloqueado e checks obrigatórios (*Qualidade e testes*,
  *Segurança*, *Build e artefato*, *Imagem Docker*).
- **Commits** no padrão [Conventional Commits](https://www.conventionalcommits.org/pt-br/)
  (`feat:`, `fix:`, `test:`, `ci:`, `docs:`, `build:`, `chore:`).
- **Versões** seguem [SemVer](https://semver.org/lang/pt-BR/) (`MAJOR.MINOR.PATCH`). A versão fica
  no `package.json`. Uma tag `vX.Y.Z` dispara a criação da **GitHub Release** com o artefato.
  - `v0.1.0`: primeira versão da SPA com CI básico (lint + build)
  - `v1.0.0`: pipeline completo com testes, segurança, deploy, monitoramento e Docker

Para publicar uma versão:

```bash
npm version minor          # atualiza package.json e cria o commit/tag vX.Y.0
git push --follow-tags     # o pipeline publica a release
```

## 7. Pipeline CI/CD

Arquivo: [`.github/workflows/ci.yml`](.github/workflows/ci.yml)

**Gatilhos:** pull request para `main`, push na `main`, tags `v*.*.*` e execução manual.

```mermaid
flowchart LR
  A[Push / PR] --> Q[Qualidade e testes<br/>npm ci · ESLint · Vitest + cobertura]
  A --> S[Segurança<br/>npm audit · signatures · dependency review<br/>Gitleaks · Semgrep]
  Q --> SC[SonarQube Cloud<br/>opcional]
  Q & S & SC --> B[Build e artefato<br/>vite build · SBOM · proveniência]
  Q & S --> D[Docker<br/>build · teste · Trivy · GHCR]
  B -->|só main| P[Deploy GitHub Pages]
  P --> ST[Smoke test<br/>health check + commit publicado]
  B -->|só tags| R[GitHub Release]
  ST -.dispara.-> M[Monitoramento]
```

| Job | O que faz | Falha quando |
|---|---|---|
| **Qualidade e testes** | `npm ci`, `npm run lint`, `npm run coverage`, resumo de cobertura, upload dos relatórios | erro/warning de lint, teste falhando ou cobertura abaixo do mínimo |
| **SonarQube Cloud** | análise e quality gate (só se o secret `SONAR_TOKEN` existir) | quality gate reprovado |
| **Segurança** | `npm audit`, `npm audit signatures`, dependency review (PR), Gitleaks, Semgrep | vulnerabilidade high/critical, assinatura inválida, licença proibida, segredo ou achado SAST |
| **Build e artefato** | `vite build`, SBOM, atestação de proveniência, upload do artefato | erro de build |
| **Docker** | build multi-stage, teste do container, Trivy, push no GHCR | container sem resposta ou CVE high/critical corrigível |
| **Deploy** | publica o artefato no GitHub Pages (só `main`) | falha na publicação |
| **Smoke test** | health check na URL pública e confere se o commit publicado é o do pipeline | aplicação fora do ar ou versão errada |
| **Release** | cria a GitHub Release com o `.zip` do artefato e o SBOM (só tags) | — |

**Interrupção:** `build` depende de `quality`, `security` e `sonarcloud`, e `deploy` depende de
`build`. Qualquer falha relevante impede a publicação. Em PRs o pipeline roda tudo, menos o
deploy, então o problema aparece antes do merge.

**Boas práticas usadas:** `npm ci` com lockfile, cache do npm, `permissions` mínimas por job,
`concurrency` (cancela execuções antigas do mesmo PR e nunca roda dois deploys ao mesmo tempo),
resumos no *Job Summary*.

## 8. Testes automatizados

```bash
npm test           # executa os testes
npm run coverage   # testes + relatório de cobertura (coverage/index.html)
```

| Arquivo | Tipo | O que cobre |
|---|---|---|
| `src/lib/finance.test.js` | unitário | juros compostos, SAC, Price, tabela de IR, poupança, investimentos, casos-limite (taxa 0, prazo 0) |
| `src/lib/format.test.js` | unitário | formatação BRL/percentual e leitura de números com vírgula |
| `src/components/components.test.jsx` | componente | `AdSlot` e `NumberField` (rótulo acessível, digitação) |
| `src/App.test.jsx` | integração de interface | navegação, 404, os três simuladores com valores padrão, mensagens de erro, troca SAC/Price |

São **42 testes**, com cobertura de aproximadamente **99% das linhas**.

**Critério automatizado:** em `vite.config.js` estão os limites mínimos de **80%** de linhas,
funções e instruções e **75%** de branches. Abaixo disso, `npm run coverage` termina com erro e o
pipeline para. No CI também é gerado um relatório JUnit (`reports/junit.xml`). Cobertura e
relatórios ficam no artefato `relatorios-testes` de cada execução.

## 9. Qualidade de código

- **ESLint** (`eslint.config.js`) com as regras recomendadas, React Hooks e React Refresh, mais
  regras de análise estática: `eqeqeq`, `no-console`, `no-eval`, `no-implied-eval`,
  `no-new-func`, `prefer-const`, `no-var` e `complexity` (máx. 15). O pipeline usa
  `--max-warnings 0`, então qualquer warning reprova.
- **Cobertura mínima** como quality gate (seção 8).
- **SonarQube Cloud** (opcional): `sonar-project.properties` está pronto. Para ativar, crie o
  projeto `ramosnvy_simulafacil` no SonarQube Cloud, desative a *Automatic Analysis* e cadastre
  o token como secret `SONAR_TOKEN` (*Settings → Secrets and variables → Actions*). Sem o
  secret, o job é ignorado com um aviso.
- **CodeQL** e **Semgrep** também são análise estática, com foco em segurança (seção 10).

## 10. Segurança

| Prática | Ferramenta | Onde | Justificativa |
|---|---|---|---|
| Análise de dependências | `npm audit --audit-level=high` | job Segurança | nativo do npm, usa o GitHub Advisory Database e não precisa de conta |
| Integridade da cadeia de suprimentos | `npm audit signatures` | job Segurança | confere as assinaturas e atestações dos pacotes baixados do registry |
| Revisão de dependências do PR | `actions/dependency-review-action` | job Segurança (PR) | bloqueia PR que introduz dependência vulnerável (high+) ou com licença GPL/AGPL |
| Atualização contínua | Dependabot (`.github/dependabot.yml`) | semanal | abre PRs para npm, GitHub Actions e imagens Docker; cada PR passa pelo pipeline |
| SAST | **Semgrep** (`p/javascript`, `p/react`, `p/secrets`) | job Segurança | roda sem conta, **bloqueia** o pipeline e envia SARIF para a aba *Security* |
| SAST | **CodeQL** (`security-extended`) | `codeql.yml` (PR, main, semanal) | análise semântica do GitHub; a execução semanal pega regras novas em código parado |
| Secret scanning | **Gitleaks** (histórico completo) | job Segurança | varre todos os commits, não só o último; regras em `.gitleaks.toml` |
| Secret scanning | GitHub Secret Scanning + Push Protection | configuração do repositório | bloqueia o push de tokens conhecidos antes de chegarem ao histórico |
| Scan de container | **Trivy** | job Docker | falha em CVE HIGH/CRITICAL que tenha correção disponível |
| SBOM | `npm sbom` (CycloneDX) | job Build | inventário das dependências enviado junto com o artefato e a release |
| Proveniência | `actions/attest-build-provenance` (SLSA) | job Build | atestação assinada de que o `dist/` saiu deste pipeline |

**Secrets e variáveis:**

- Nenhuma credencial no código. `.env` está no `.gitignore` e o Gitleaks verifica o histórico.
- `GITHUB_TOKEN` (automático) é usado para Pages, GHCR, issues e releases, com `permissions`
  mínimas declaradas em cada job (padrão `contents: read`).
- `SONAR_TOKEN` (opcional) fica em *Secrets* e nunca aparece no log.
- `APP_URL` (opcional) é uma **variável** de repositório (não é secret: a URL é pública) usada
  pelo smoke test e pelo monitoramento. Sem ela, usa `https://<owner>.github.io/<repo>/`.
- O deploy usa OIDC (`id-token: write`) e não precisa de chave guardada.

**Evidências de falhas reais barradas pelo pipeline:**

1. **Dependência vulnerável:** ao adicionar as dependências de teste, o `npm audit` encontrou 3
   vulnerabilidades moderadas (minimatch, GHSA-g3hv-75wg-m249, via eslint), corrigidas no
   commit `fix(deps)` do PR #1.
2. **Assinatura de pacote não verificável:** no primeiro push na `main`, o
   `npm audit signatures` falhou com `EMISSINGSIGNATUREKEY` (`@testing-library/jest-dom` tinha
   uma atestação assinada com uma chave que o npm 10 não conhece). O job *Segurança* falhou,
   **build e deploy não rodaram** e nada foi publicado. Corrigido no PR #5, que passou a usar
   o npm 11.
3. **Imagem com CVEs:** no PR #9, o Trivy reprovou a imagem três vezes:
   - `nginx-unprivileged:1.27-alpine`: 75 vulnerabilidades HIGH/CRITICAL (openssl, musl,
     zlib…). Solução: atualizar a base;
   - `1.30-alpine`: 26 vulnerabilidades já corrigidas nos repositórios do Alpine. Solução:
     `apk upgrade` na imagem final;
   - restaram 6 CVEs no próprio nginx 1.30.6. Solução: usar a mainline `1.31`.

## 11. Build e artefatos

**Como o build é feito:** `npm run build` executa o `vite build`, que transpila o JSX, empacota e
minifica o JavaScript e o CSS, adiciona hash aos nomes dos arquivos e copia `public/`. Um plugin
em `vite.config.js` grava o `version.json`.

**Arquivos do artefato** (`dist/`):

```
dist/
├── index.html                 # página única da SPA
├── favicon.svg
├── version.json               # {name, version, commit, builtAt}
└── assets/
    ├── index-<hash>.js        # bundle da aplicação (~88 kB gzip)
    └── index-<hash>.css
```

O artefato publicado (`simulafacil-v<versão>-<sha>`) contém `dist/` + `sbom.cdx.json`.

**Em qual etapa é produzido:** no job **Build e artefato**, que só roda depois de *Qualidade e
testes*, *Segurança* e *SonarQube* passarem.

**Como é usado na publicação:**

1. `actions/upload-artifact` guarda `dist/` + SBOM por 30 dias (download na página da execução);
2. `actions/upload-pages-artifact` empacota o **mesmo** `dist/`, e o job *Deploy* publica esse
   pacote, sem refazer o build;
3. em tags, o job *Release* baixa o artefato e anexa o `.zip` e o SBOM na GitHub Release;
4. o `version.json` permite conferir no ar exatamente qual commit está publicado.

## 12. Deploy

- **Destino:** GitHub Pages, em <https://ramosnvy.github.io/simulafacil/>.
- **Quando:** a cada push na `main`, ou seja, após o merge de um PR aprovado pelo pipeline.
- **Como:** `actions/deploy-pages` com o artefato do build e autenticação OIDC, no environment
  `github-pages` (com histórico de deploys em *Deployments*).
- **Verificação:** o job *Smoke test* roda `scripts/healthcheck.sh` na URL pública e compara o
  `commit` do `version.json` com o `GITHUB_SHA`. Se for diferente, o deploy é considerado falho.
- **Rollback:** reverter o commit na `main` (`git revert`) ou rodar de novo o workflow de uma
  versão anterior.

Configuração única no repositório: *Settings → Pages → Source: **GitHub Actions***.

## 13. Monitoramento e observabilidade

Arquivo: [`.github/workflows/monitoramento.yml`](.github/workflows/monitoramento.yml)

```
GitHub Actions (cron) → Aplicação publicada → Health check → ✅ Sucesso / ❌ Falha → Issue
```

**Separação de responsabilidades:**

- **CI/CD:** verifica se uma **nova versão** pode ser validada e entregue.
- **Monitoramento:** verifica se a versão **já publicada** continua disponível, mesmo sem nenhum
  commit novo.

**Quando executa:**

- a cada **30 minutos** (`schedule`);
- logo após cada execução do CI/CD na `main` (`workflow_run`);
- manualmente (`workflow_dispatch`), podendo informar outra URL para **simular uma falha**.

**Como decide se está disponível** (`scripts/healthcheck.sh`):

1. `GET /`: precisa responder **HTTP 200** e conter `SimulaFácil` e o elemento `#root`;
2. o **bundle JavaScript** referenciado no HTML precisa responder 200 (pega um deploy quebrado
   que devolve só o HTML);
3. `GET /version.json`: precisa ser um JSON com `version`, o que também identifica a versão
   no ar.

Cada verificação tem **3 tentativas com 20 s de intervalo**, para não alarmar por instabilidade
momentânea.

**Registro e alerta:**

- cada execução fica no histórico do Actions (✅/❌) com um **resumo** (URL, HTTP, tempo de
  resposta, versão e commit publicados);
- em caso de falha, o workflow **abre uma issue** com o rótulo `incidente` (ou comenta na que já
  estiver aberta) e o GitHub notifica por e-mail quem acompanha o repositório;
- quando a aplicação volta, a issue é **comentada e fechada automaticamente**;
- o badge *Monitoramento* no topo deste README mostra o último resultado.

**Para demonstrar uma falha:** *Actions → Monitoramento → Run workflow* e informe uma URL
inexistente, como `https://ramosnvy.github.io/nao-existe/`. A execução fica vermelha e uma issue
`incidente` é aberta. Depois rode sem URL: a execução fica verde e a issue é fechada.

## 14. Docker (opcional)

**Imagem:** `ghcr.io/ramosnvy/simulafacil` (tags `latest`, `sha-<commit>`, `X.Y.Z`, `X.Y`)

- **Dockerfile multi-stage:** `node:22-alpine` faz o build e `nginxinc/nginx-unprivileged:1.31-alpine`
  serve os arquivos. A imagem final só tem o nginx e o `dist/`, sem Node e sem código-fonte. A
  imagem final aplica `apk upgrade` (correções do Alpine ainda não incluídas na base) e remove
  o `curl`, que não é usado.
- **Segurança:** roda como usuário não-root na porta 8080, com `server_tokens off`, cabeçalhos
  CSP, X-Frame-Options, nosniff e Referrer-Policy (`docker/`), e `HEALTHCHECK` no
  `version.json`.
- **No pipeline (job Docker):** build com cache, teste do container com o mesmo
  `healthcheck.sh`, conferência de que não roda como root, scan **Trivy** e push no **GHCR** em
  push na `main` e em tags.

Executar localmente:

```bash
docker run --rm -p 8080:8080 ghcr.io/ramosnvy/simulafacil:latest
# ou construir a partir do código:
docker build -t simulafacil .
docker run --rm -p 8080:8080 simulafacil
```

Acesse <http://localhost:8080>.

## 15. Evidências

| Evidência | Onde ver |
|---|---|
| Histórico de PRs mesclados | [Pull requests fechados](https://github.com/ramosnvy/simulafacil/pulls?q=is%3Apr+is%3Aclosed) |
| Execuções do pipeline | [Actions → CI/CD](https://github.com/ramosnvy/simulafacil/actions/workflows/ci.yml) |
| Falha proposital interrompendo o pipeline | commits `adab777` (falha) e `86d8dc6` (correção) |
| Falhas reais de segurança barradas | `npm audit signatures` na `main` (corrigido no PR #5) e Trivy no PR #9 (ver [seção 10](#10-segurança)) |
| Cobertura de testes | resumo do job *Qualidade e testes* e artefato `relatorios-testes` |
| Alertas de segurança | [Security → Code scanning](https://github.com/ramosnvy/simulafacil/security/code-scanning) |
| Artefatos de build | seção *Artifacts* de cada execução e [Releases](https://github.com/ramosnvy/simulafacil/releases) |
| Deploys | [Deployments → github-pages](https://github.com/ramosnvy/simulafacil/deployments) |
| Monitoramento | [Actions → Monitoramento](https://github.com/ramosnvy/simulafacil/actions/workflows/monitoramento.yml) e [issues `incidente`](https://github.com/ramosnvy/simulafacil/issues?q=label%3Aincidente) |
| Imagem Docker | [Packages](https://github.com/ramosnvy/simulafacil/pkgs/container/simulafacil) |

Capturas de tela: [`docs/evidencias/`](docs/evidencias/).

---

## Como executar localmente

Pré-requisito: [Node.js](https://nodejs.org/) 22.

```bash
git clone https://github.com/ramosnvy/simulafacil.git
cd simulafacil
npm ci
npm run dev        # http://localhost:5173
```

| Comando | Descrição |
|---|---|
| `npm run dev` | servidor de desenvolvimento |
| `npm run lint` | ESLint (zero warnings) |
| `npm test` | testes |
| `npm run coverage` | testes + cobertura com limites mínimos |
| `npm run build` | build de produção em `dist/` |
| `npm run preview` | serve o `dist/` localmente |
| `bash scripts/healthcheck.sh <url>` | health check de uma URL |
