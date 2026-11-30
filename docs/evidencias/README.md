# Evidências

Capturas de tela usadas no README e no vídeo de apresentação, tiradas em 2026-11-29 das páginas públicas do repositório.

| Arquivo | Conteúdo | Origem |
|---|---|---|
| [`pipeline-sucesso.png`](pipeline-sucesso.png) | execução completa do CI/CD na `main` (todos os jobs verdes, `GitHub Release` só roda em tag) | [run 46322274619](https://github.com/ramosnvy/simulafacil/actions/runs/46322274619) |
| [`pipeline-falha.png`](pipeline-falha.png) | PR #4 do Dependabot barrado em "Qualidade e testes" (`Incompatible React versions`); os jobs seguintes nem rodam | [run 46321610905](https://github.com/ramosnvy/simulafacil/actions/runs/46321610905) |
| [`pr-checks.png`](pr-checks.png) | PR #11 mesclado com 13 checks aprovados e o Quality Gate do SonarQube Cloud | [PR #11](https://github.com/ramosnvy/simulafacil/pull/11) |
| [`cobertura.png`](cobertura.png) | relatório de cobertura do Vitest (`npm run coverage`): 99% das linhas | `coverage/index.html` |
| [`codeql.png`](codeql.png) | análise CodeQL (`security-extended`) aprovada na `main` | [run 46322274624](https://github.com/ramosnvy/simulafacil/actions/runs/46322274624) |
| [`artefato.png`](artefato.png) | artefatos da execução: `simulafacil-v1.0.0-c958716` (dist + SBOM), `github-pages`, relatórios de testes | [run 46322274619](https://github.com/ramosnvy/simulafacil/actions/runs/46322274619) |
| [`deploy.png`](deploy.png) | aplicação publicada no GitHub Pages e `version.json` com o commit da `main` | [site](https://ramosnvy.github.io/simulafacil/) |
| [`monitoramento-ok.png`](monitoramento-ok.png) | histórico do workflow de monitoramento (execuções agendadas, pós-deploy e manuais) | [workflow](https://github.com/ramosnvy/simulafacil/actions/workflows/monitoramento.yml) |
| [`monitoramento-falha.png`](monitoramento-falha.png) | falha simulada (`workflow_dispatch` com URL inexistente): execução vermelha, issue `incidente` aberta e fechada automaticamente na execução seguinte | [run 46331539234](https://github.com/ramosnvy/simulafacil/actions/runs/46331539234), [issue #13](https://github.com/ramosnvy/simulafacil/issues/13) |
| [`docker.png`](docker.png) | imagem publicada no GHCR com as tags `latest`, `sha-…`, `1.0.0` e `1.0` | [pacote](https://github.com/ramosnvy/simulafacil/pkgs/container/simulafacil) |

## Capturas que exigem login

As páginas abaixo só aparecem para quem está logado como dono do repositório. Tire essas capturas manualmente:

- `security.png`: aba **Security → Code scanning**, com os resultados de CodeQL, Semgrep e SonarCloud.
- `job-summary.png` (opcional): resumo de cobertura e de artefato no **Job Summary** de uma execução do CI/CD.
- `branch-protection.png` (opcional): **Settings → Branches**, com a regra da `main` e os checks obrigatórios.
