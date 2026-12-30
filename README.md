# Calculadora Simples Nacional — IBS/CBS

Site estático (GitHub Pages) que estima o **DAS** pela LC 123/2006 no navegador
e consulta o **IBS/CBS** da operação no motor do Simples Nacional da Receita
Federal, executado em um serviço separado no Render.

- Site: <https://silvioalbqrq.github.io/calculadora-simples/>
- Motor: <https://calculadora-simples-api-1.onrender.com/api> (repo
  [`calculadora-simples-api`](https://github.com/silvioalbqrq/calculadora-simples-api))

## Como o front encontra o motor

Ordem de precedência, em `app.js`:

1. `?api=` na URL — ex.: `?api=http://127.0.0.1:8083/api` para desenvolvimento.
2. `window.API_BASE`, se definido antes do `app.js`.
3. `https://calculadora-simples-api-1.onrender.com` (padrão).

O sufixo `/api` é acrescentado automaticamente quando falta, porque as rotas
do motor vivem abaixo dele (`/api/versao`,
`/api/calculadora/simples-nacional/atividades`,
`/api/calculadora/observabilidade/simples-nacional`).

O serviço no Render precisa liberar o CORS para `https://silvioalbqrq.github.io`
(variável `ORIGENS_PERMITIDAS`). O plano free hiberna: o primeiro acesso depois
de um tempo parado pode levar ~1 min; o front espera até 90 s e, se não
responder, mostra "motor indisponível" em vez de fingir que calculou.

## Local

```
node server.mjs          # site em http://localhost:8081
```

O `server.mjs` encaminha `/api/*` para `127.0.0.1:8082` (motor local), então
`http://localhost:8081` funciona sem CORS. Para apontar direto para outro
motor, use `?api=<base>`.

## O que é estimado e o que é oficial

- **DAS**: estimativa local pelas tabelas dos Anexos I a V da LC 123/2006.
  Acima de R$ 4,8 milhões de RBT12 não há estimativa; acima de R$ 3,6 milhões
  o ICMS/ISS saem do DAS e a alíquota do anexo não se aplica.
- **IBS/CBS**: calculado pelo motor oficial (NT 2026.005). As alíquotas de
  referência ainda dependem de regulamentação; o resultado traz o aviso de
  dados simulados quando for o caso.

Atualizado em 30/12/2026: o cálculo por operação vale a partir de
01/03/2027. Em janeiro e fevereiro de 2027 não há apuração de IBS/CBS no
Simples Nacional — a Resolução CGSN nº 200/2026 suspende de 01/01 a
28/02/2027 os dispositivos de IBS/CBS das Resoluções CGSN nº 186, 190, 196 e
199/2026, e o DAS desse bimestre é apurado pela tributação em vigor em
31/12/2026 (Anexos I a V da Resolução CGSN nº 140/2018), sem parcela de
IBS/CBS.

## Teste do catalogo (cAtivSN)

`node teste-catalogo.js` carrega o `app.js` de producao num contexto isolado e confere que o catalogo de atividades so faz GET quando o **ano** da data muda; trocar a data no mesmo ano ou o tipo de documento (55/65/91) reaproveita o cache. Sai com codigo 0 quando tudo passa.
