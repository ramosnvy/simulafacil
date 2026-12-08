# Roteiro do vídeo: SimulaFácil, CI/CD

**Duração-alvo:** 12 a 15 minutos.
**Fio condutor (pedido no enunciado):** Código → Git → Pipeline → Testes → Qualidade → Segurança → Build → Deploy → Aplicação publicada → Monitoramento (+ Docker como bônus).

A ideia central é mostrar **uma mudança real atravessando o pipeline ao vivo**, em vez de só navegar por telas prontas. Como o pipeline leva cerca de 3 minutos, você dispara o PR no começo e volta nele quando estiver pronto.

---

## Antes de gravar

- [ ] Estar logado no GitHub no navegador (logs, Job Summary e aba Security só aparecem logado).
- [ ] Abas abertas, nesta ordem:
  1. https://ramosnvy.github.io/simulafacil/
  2. https://github.com/ramosnvy/simulafacil (README)
  3. Actions → CI/CD
  4. Pull requests (fechados)
  5. Security → Code scanning
  6. Settings → Branches (regra da `main`)
  7. Actions → Monitoramento
  8. Packages → simulafacil (GHCR)
  9. Releases → v1.0.0
- [ ] VS Code aberto no projeto, terminal na pasta `C:\DEV\simulafacil`, na `main` atualizada (`git pull`).
- [ ] Preparar a mudança da demonstração (abaixo), mas **sem** fazer commit ainda.
- [ ] Fechar notificações e aumentar a fonte do terminal e do editor.

### Mudança usada na demonstração ao vivo

Duas etapas: primeiro um commit que **quebra um teste** (mostra o pipeline barrando), depois a correção (mostra tudo verde e o deploy).

Sugestão: trocar o título da página inicial em `src/pages/Home.jsx:29` (por exemplo, para "Planeje seu dinheiro com clareza, em poucos cliques.") sem mexer no teste. O teste `src/App.test.jsx:17` espera o texto "Decisões financeiras" e vai falhar. A correção é atualizar esse texto esperado no teste.

---

## 1. Abertura (0:00 – 1:00)

**Tela:** aplicação publicada.

> "Este é o SimulaFácil, uma SPA com simuladores financeiros: juros compostos, financiamento SAC e Price e comparador de investimentos. Ela está publicada no GitHub Pages. O foco do trabalho, porém, não é a aplicação, é o processo que leva cada mudança do código até aqui de forma automática e segura."

- Fazer uma simulação rápida (juros compostos).
- Apontar a versão `v1.0.0` no rodapé: "isso vai aparecer de novo quando eu falar de monitoramento".

## 2. Repositório, branches e versionamento (1:00 – 2:30)

**Tela:** README e depois a lista de PRs fechados.

> "Uso GitHub Flow: a `main` é protegida e toda mudança entra por branch e pull request. As branches seguem prefixos `feature/`, `fix/`, `ci/`, `docs/` e `chore/`, e os commits seguem Conventional Commits."

- Mostrar os PRs mesclados (#1 a #18) e alguns títulos.
- **Settings → Branches:** a regra da `main` exige PR, branch atualizada, conversas resolvidas e 5 checks obrigatórios; force-push e exclusão bloqueados.
- **Releases/Tags:** `v0.1.0` e `v1.0.0`, versionamento semântico. A tag gera a Release automaticamente com o zip do build e o SBOM.

## 3. Disparar a mudança ao vivo (2:30 – 3:30)

**Tela:** VS Code e terminal.

```powershell
git checkout -b feature/demo-video
```

- Fazer a mudança preparada (que quebra o teste) e mostrar o diff.

```powershell
git commit -am "feat: altera título da página inicial"
```

```powershell
git push -u origin feature/demo-video
```

```powershell
gh pr create --fill
```

> "Abri o PR. A partir daqui nada é manual: o GitHub Actions dispara o pipeline. Enquanto ele roda, vou explicar o que cada etapa faz."

## 4. O pipeline (3:30 – 5:00)

**Tela:** Actions → execução do PR (grafo de jobs) e `.github/workflows/ci.yml`.

> "O pipeline segue a ordem dependências, qualidade e segurança em paralelo, build, deploy e smoke test."

- Mostrar o grafo de jobs e explicar as dependências (`needs`): o build só roda se qualidade, segurança e Sonar passarem.
- Em PR o pipeline **valida, mas não publica**. Deploy, smoke test e release só rodam em push na `main` ou em tag.
- Detalhes rápidos no YAML: `permissions` mínimas por job, `concurrency` cancelando execuções antigas de PR, `npm ci` com lockfile.

## 5. Testes e qualidade (5:00 – 6:30)

**Tela:** o job "Qualidade e testes" do PR, que deve estar **vermelho**.

> "O pipeline barrou a minha mudança: um teste falhou."

- Abrir o log e mostrar o teste que falhou.
- Mostrar no PR que o merge fica bloqueado pelos checks obrigatórios.

Explicar:
- **Testes:** 42 testes com Vitest e Testing Library, cobrindo as funções de cálculo e as páginas.
- **Cobertura:** limite mínimo de 80% de linhas, funções e instruções e 75% de branches. Abaixo disso, o pipeline falha. Hoje está em 99%. Mostrar o Job Summary de uma execução verde (tabela de cobertura) ou `docs/evidencias/cobertura.png`.
- **Lint:** ESLint com `--max-warnings 0` e regras como `eqeqeq`, `no-eval` e complexidade máxima.
- **SonarQube Cloud:** comentário de Quality Gate no PR.

Agora corrigir ao vivo: atualizar o teste para o novo texto.

```powershell
git commit -am "test: atualiza teste do título"
```

```powershell
git push
```

> "Mandei a correção. O pipeline roda de novo."

## 6. Segurança (6:30 – 8:30)

**Tela:** o job "Segurança" e depois a aba Security.

Passar pelos passos do job:
- `npm audit` falha em vulnerabilidade alta ou crítica.
- `npm audit signatures` confere assinatura e proveniência dos pacotes.
- Dependency Review: no PR, bloqueia dependências vulneráveis e licenças GPL e AGPL.
- Gitleaks procura segredos em todo o histórico do Git.
- Semgrep (SAST) envia o resultado para a aba Security.

Mais:
- **CodeQL:** workflow separado, roda em PRs e toda semana.
- **Dependabot:** abre PRs de npm, actions e Docker.

Contar as **falhas reais** que o pipeline pegou (é o ponto forte do vídeo):
1. O PR #4 do Dependabot atualizou só o `react`, e os testes quebraram com `Incompatible React versions`. Resolvido no #11, juntando `react` e `react-dom` e criando um grupo no Dependabot. Mostrar `docs/evidencias/pipeline-falha.png`.
2. O Trivy barrou a imagem Docker três vezes por CVEs no nginx. A correção foi atualizar a imagem base (1.27 → 1.30 → 1.31) e aplicar `apk upgrade`.
3. Depois da v1.0.0 saiu um alerta **crítico** no `cross-spawn`. O `npm audit` passou a reprovar o pipeline, inclusive nos PRs #16 e #17 do Dependabot. A correção veio no PR #18 com `npm audit fix`. Mostrar o #17 vermelho no passo de auditoria e o #18 verde: o pipeline impedindo uma versão insegura.
4. O SonarCloud abriu 14 alertas: actions referenciadas por tag mutável e `npm ci` sem `--ignore-scripts`. Corrigidos no PR #15, fixando as actions por SHA. Mostrar na aba Security os alertas fechados.

- Secrets: nenhum segredo no código. O token do Sonar seria um GitHub Secret, e o pipeline usa o `GITHUB_TOKEN` com permissões mínimas.

## 7. Build e artefato (8:30 – 9:30)

**Tela:** a execução do PR, agora **verde**, e a seção Artifacts.

> "Com a correção, tudo passou."

- Mostrar o artefato `simulafacil-v1.0.0-<commit>`, com o `dist/` e o SBOM no formato CycloneDX.
- O `vite build` gera o `version.json` com versão, commit e data, usado depois pelo smoke test e pelo monitoramento.
- Na `main`, o build gera uma atestação de proveniência (SLSA).

## 8. Merge, deploy e aplicação publicada (9:30 – 11:00)

**Tela:** o PR, depois a execução na `main`, depois o site.

- Mesclar o PR pela interface.

> "O merge na `main` dispara o pipeline de novo, agora com deploy."

- Mostrar o job **Deploy no GitHub Pages** e depois o **Smoke test pós-deploy**. Ele acessa o site publicado e confere se o commit do `version.json` é o mesmo commit do pipeline; se não for, falha.
- Recarregar o site e mostrar o título novo no ar.
- Abrir `https://ramosnvy.github.io/simulafacil/version.json` e comparar com o commit do merge.

## 9. Monitoramento (11:00 – 12:30)

**Tela:** Actions → Monitoramento e `.github/workflows/monitoramento.yml`.

> "O CI/CD responde se uma versão nova pode ser entregue. O monitoramento responde outra pergunta: a versão que está no ar continua funcionando?"

- **Gatilhos:** a cada 30 minutos (cron), depois de cada CI/CD na `main` e manualmente.
- **O que verifica** (`scripts/healthcheck.sh`):
  - a página responde HTTP 200 e tem o conteúdo esperado;
  - o bundle JavaScript carrega;
  - o `version.json` responde.
- **Repetição:** 3 tentativas, com 20 s de intervalo.
- **Demonstração:** rodar manualmente com uma URL inexistente (Run workflow, campo URL), ou mostrar a execução #7 que já existe. O job falha e o workflow abre a issue `incidente`.
- Mostrar a [issue #13](https://github.com/ramosnvy/simulafacil/issues/13): aberta com URL, verificação que falhou e HTTP 404, e **fechada automaticamente** quando a aplicação voltou.
- Badge de status do monitoramento no README.

## 10. Docker, o bônus (12:30 – 13:30)

**Tela:** `Dockerfile`, job "Imagem Docker" e página do pacote no GHCR.

- Multi-stage: Node 22 faz o build e nginx sem root serve os arquivos estáticos.
- No pipeline:
  - build da imagem;
  - teste do container com o mesmo health check;
  - verificação de que roda sem root;
  - scan com Trivy;
  - publicação no GHCR com as tags `latest`, `sha-…` e `1.0.0`.
- Comando para qualquer um rodar:

```powershell
docker run -p 8080:8080 ghcr.io/ramosnvy/simulafacil:latest
```

## 11. Fechamento (13:30 – 14:30)

**Tela:** README, seção de evidências.

> "Resumindo: a mudança que fiz agora há pouco saiu do meu editor, foi barrada por um teste, foi corrigida, passou por qualidade, segurança e build e foi publicada e verificada, tudo sem nenhum passo manual além do merge. E o monitoramento continua vigiando a versão publicada."

- Mostrar os três links da entrega: repositório, aplicação e vídeo.

---

## Mapa: critérios de avaliação → trecho do vídeo

| Critério | Peso | Onde aparece |
|---|---|---|
| Aplicação e proposta | 5% | 1 |
| Git, branches, versionamento | 5% | 2, 3, 8 |
| Pipeline CI/CD | 10% | 4, 8 |
| Testes e cobertura | 5% | 5 |
| Lint e análise estática | 10% | 5, 6 |
| Segurança | 15% | 6 |
| Build, artefato e deploy | 10% | 7, 8 |
| Monitoramento | 5% | 9 |
| README, evidências e vídeo | **35%** | todo o vídeo, com evidências reais; README em 2 e 11 |
| Docker (bônus) | extra | 10 |

## Plano B

- Se o pipeline demorar: use o tempo de espera para as seções 4 e 6 e volte quando terminar.
- Se algo externo falhar (GitHub fora do ar, por exemplo): use as execuções que já existem e as capturas em `docs/evidencias/`.
- Depois da gravação, a branch `feature/demo-video` já terá sido mesclada pelo próprio roteiro. Apague a branch local com `git branch -d feature/demo-video`.
