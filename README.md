# AbasteceR (antigo Combustível Barato)

App web (e app Android na Google Play, em teste fechado) que mostra no mapa os postos de 77 cidades do Paraná, com os
preços de gasolina, etanol e diesel, para achar o posto mais barato e mais perto e traçar a rota.
Material da loja e pedido de produção: pasta `play-store/`.

## Site publicado

**https://robsonmj.github.io/combustivel-barato/** (abre no celular; "Perto de mim" funciona).

Os preços vêm do Supabase (pesquisa semanal da ANP, coletada no próprio servidor, e preços informados por
postos e motoristas). O GitHub Actions só monta e publica as telas.

**Menor Preço / Nota Paraná: desligado de vez em 23/11/2026.** A SEFA-PR indeferiu o pedido de acesso e informou que
não autoriza coleta automatizada, replicação, armazenamento ou redistribuição desses dados. Não religar
(`supabase/coleta.sql`, `supabase/menor_preco_volta.sql`, `publicar.bat` e `src/adapters/menorPreco.js` ficam só como histórico).

## Como usar no PC

1. Dê dois cliques em **`iniciar.bat`** (precisa do Node.js 22.13 ou mais novo — já instalado neste PC).
2. O navegador abre em **http://localhost:3000**. Deixe a janela preta aberta enquanto usa o app.
3. Para abrir no celular (mesma rede Wi-Fi): descubra o IP do PC (`ipconfig`) e acesse `http://IP-DO-PC:3000`.
   Obs.: o botão "Perto de mim" só funciona no celular quando o app estiver publicado com `https`.

Comandos (no terminal, dentro desta pasta):

| Comando | O que faz |
|---|---|
| `npm start` | Liga o servidor (o mesmo que o `iniciar.bat`) |
| `npm run coletar` | Histórico: coletor do Menor Preço, desligado |
| `npm run teste` | Roda os testes automáticos |

## O que o app faz

- Mapa com todos os postos (pino com o preço; verde = barato, laranja = médio, vermelho = caro).
- Escolha do combustível: gasolina, etanol, diesel S10, diesel S500, gasolina aditivada.
- Lista por **mais barato**, **mais perto** ou **custo-benefício** (preço + gasto para ir até o posto).
- Tela do posto: todos os preços, "há quanto tempo", fonte do dado, rota no Google Maps ou Waze,
  gráfico do preço nos últimos dias e formulário "O preço mudou? Informe aqui" (aceita a chave da NFC-e).
- Dica **etanol x gasolina** (regra dos 70%).

## De onde vêm os preços

| Fonte | Situação |
|---|---|
| **ANP** | Ligada. Pesquisa semanal de preços (dados abertos), coletada no Supabase. |
| Menor Preço (Nota Paraná) | **Desligada** em 23/11/2026 (SEFA-PR não autoriza). |
| Motoristas | Ligada. Formulário na tela do posto (limite de 20 envios por hora). |
| Posto | Ligada. Área do posto (no site) e Conector AbasteceR (`conector/`, falta piloto com posto real). |


## Estrutura

```
config.js                 cidade piloto, fontes ligadas/desligadas, intervalos
src/server.js             servidor e API (/api/postos, /api/postos/:id, /api/precos, /api/status)
src/db.js                 banco SQLite (tabelas postos, precos, fontes_status)
src/coletor.js            histórico: coletor local do Menor Preço (desligado)
src/adapters/menorPreco.js  histórico: leitura do Menor Preço (não usar)
src/adapters/manual.js    preços informados por motoristas/postos + validação da chave NFC-e
public/                   telas (mapa com Leaflet + OpenStreetMap)
dados/combustivel.db      banco de dados (criado automaticamente)
```

Os postos vêm do cadastro de revendedores da ANP (dados abertos).

## Próximos passos

- Pedir o acesso à produção na Google Play (`play-store/pedido-de-producao.md`).
- Piloto do Conector AbasteceR com um posto real.
- O pedido de acesso aos dados do Menor Preço foi indeferido em 23/11/2026; em 26/11 foi enviada uma proposta de
  cooperação à SEFA-PR. Nada muda sem autorização expressa deles.
- Leitura do QR Code da NFC-e pela câmera; agrupar pinos muito próximos no mapa.
