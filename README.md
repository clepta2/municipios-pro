# Municipios Pro — API de Municípios do Brasil e Distâncias

[![CI](https://github.com/clepta2/municipios-pro/actions/workflows/ci.yml/badge.svg)](https://github.com/clepta2/municipios-pro/actions/workflows/ci.yml)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES%20Modules-yellow.svg)](#)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-orange.svg)](#)
[![License: Proprietary](https://img.shields.io/badge/License-Propriet%C3%A1ria-red.svg)](LICENSE)
[![Version](https://img.shields.io/badge/Version-1.0.0-informational.svg)](package.json)

API e SDK JavaScript (ES Modules) de municípios brasileiros (base IBGE), com busca por nome/UF, coordenadas, distância em linha reta (Haversine), estimativa rodoviária aproximada (linha reta × 1,22, rotulada como estimativa — sem trajeto real nem serviço externo de rotas) e estimativa de frete, rodando em Cloudflare Workers.

Base publicada: `https://municipios-pro-api.maputo2.workers.dev`

## Acesso e antiabuso

- Leitura pública **sem chave obrigatória**; nenhuma chave/prefixo eleva o limite.
- API somente leitura: métodos de escrita retornam `405`.
- Respostas de leitura usam cache (`Cache-Control: public, max-age=86400` e `ETag`); `GET /health` retorna `Cache-Control: no-store`.
- Limite antiabuso de **60 requisições/minuto por IP** protege a cota (resposta `429` com `Retry-After` ao exceder).

## Uso rápido

```bash
curl "https://municipios-pro-api.maputo2.workers.dev/health"
curl "https://municipios-pro-api.maputo2.workers.dev/api/municipios/busca?q=sao%20paulo"
curl "https://municipios-pro-api.maputo2.workers.dev/api/municipios?uf=SP&limit=2"
curl "https://municipios-pro-api.maputo2.workers.dev/api/municipios/distancia?origem=3550308&destino=3304557"
```

## Rotas principais

| Rota | Descrição |
|---|---|
| `GET /health` | Saúde do serviço (sem cache) |
| `GET /api/municipios/busca?q=` | Busca município por nome |
| `GET /api/municipios?uf=SP` | Lista municípios de uma UF |
| `GET /api/municipios/ufs` | Lista as 27 UFs |
| `GET /api/municipios/distancia?origem=&destino=` | Distância entre municípios (código IBGE) |
| `GET /api/municipios/frete?origem=&destino=&peso=` | Estimativa de frete |
| `GET /api/municipios/stats` | Estatísticas da base |

## Testes

```bash
npm test
```

## Licença

Proprietária — todos os direitos reservados. Veja [LICENSE](LICENSE). Copyright (c) 2026 clepta2.
