# AbasteceR (antigo Combustível Barato) na Google Play: passo a passo

**Atualizado em 30/11/2026.** A conta já existe e a versão 1.0.5 (6) está no teste fechado. O próximo passo é o pedido de
produção: use o `pedido-de-producao.md`. Os passos 1 a 3 abaixo ficam como registro do que já foi feito.

## O que já está pronto

| Item | Onde está |
|---|---|
| App Android assinado, para enviar à Play | `play-store/arquivos/combustivel-barato.aab` |
| App para instalar direto no seu celular e testar | `play-store/arquivos/combustivel-barato.apk` |
| Chave de assinatura e senha (**guarde cópia num pendrive**) | `android-chave/` (não vai para o GitHub) |
| Verificação site ↔ app (o app abre em tela cheia, sem barra de endereço) | https://robsonmj.github.io/.well-known/assetlinks.json |
| 5 capturas de tela 1080×1920 (refeitas em 30/11) e gráfico de destaque 1024×500 | `play-store/imagens/` |
| Ícone 512×512 | `public/icone-512.png` |
| Política de privacidade | https://robsonmj.github.io/combustivel-barato/privacidade.html |
| Página de exclusão de conta | https://robsonmj.github.io/combustivel-barato/excluir-conta.html |

Nome do pacote, que não pode mudar depois: `io.github.robsonmj.combustivelbarato`

---

## Passo 1: criar a conta de desenvolvedor (só você pode)

1. Acesse https://play.google.com/console/signup com o seu Gmail.
2. Escolha o tipo de conta:
   - **Pessoal** (CPF): mais rápida de abrir. Contas pessoais novas precisam fazer um **teste fechado com pelo menos 12 testadores durante 14 dias seguidos** antes de liberar o app para o público (Passo 4).
   - **Organização** (CNPJ): exige o número D-U-N-S da empresa, que é gratuito e leva alguns dias. Não exige o teste com 12 pessoas. Só vale a pena se a empresa já existir; lembre da questão do seu estatuto.
3. Pague a taxa única de **US$ 25** com cartão.
4. Envie o documento com foto e confirme o telefone. O Google costuma levar de 1 a 3 dias para verificar.

## Passo 2: criar o app no Console

Em "Criar app":

- **Nome do app:** AbasteceR (antigo Combustível Barato)
- **Idioma padrão:** Português (Brasil)
- **App ou jogo:** App
- **Gratuito ou pago:** Gratuito. Essa escolha não pode virar "pago" depois, mas você pode vender destaque e patrocínio fora do app normalmente.
- Marque as duas declarações e clique em **Criar app**.

## Passo 3: enviar o app para o teste fechado

1. Menu **Testar e lançar → Testes → Teste fechado → Criar faixa** (ou use a faixa "Alpha").
2. Em **Testadores**, crie uma lista com os e-mails (Gmail) de pelo menos 12 pessoas.
3. **Criar nova versão**. Aceite a **Assinatura de apps do Google Play**, que é o padrão.
4. Envie o arquivo `play-store/arquivos/combustivel-barato.aab`.
5. **Nome da versão:** 1.0.0. **Notas:** "Primeira versão: preços de combustíveis dos postos de Toledo-PR no mapa."
6. Salve, revise e envie para análise. A primeira análise leva de 1 a 7 dias.

### ⚠️ Importante logo depois do envio

Vá em **Configuração → Integridade do app → Assinatura de apps** e copie o **SHA-256 da chave de assinatura do app**. É uma sequência como `AB:CD:12:...`.
**Mande esse código para o Claude.** Ele precisa entrar no arquivo de verificação. Sem isso, o app baixado da Play abre com a barra de endereço do navegador no topo.

## Passo 4: os 12 testadores por 14 dias (só conta pessoal)

- Na faixa do teste fechado, copie o **link de participação** e mande para os testadores.
- Cada pessoa abre o link, toca em "Tornar-se testador" e instala pela Play.
- Elas precisam **manter o app instalado por 14 dias seguidos**. Peça que abram de vez em quando.
- Depois disso, em **Painel → Solicitar acesso à produção**, responda ao questionário. Os textos prontos estão no fim deste guia.

## Passo 5: preencher "Conteúdo do app"

Fica no menu **Política → Conteúdo do app**. Respostas prontas:

| Pergunta | Resposta |
|---|---|
| Política de privacidade | https://robsonmj.github.io/combustivel-barato/privacidade.html |
| Detalhes do login (antigo "Acesso ao app") | **Não**, nenhuma parte é restrita. No app da Play o link "Área do posto" não aparece; os donos de posto usam a área pelo site, no navegador. |
| Anúncios | **Sim, o app contém anúncios** (faixa de patrocinadores e postos patrocinados) |
| Classificação de conteúdo | Categoria "Todos os outros tipos de app". **Compras digitais: Sim** (assinatura Premium). **Não** para violência, sexo, linguagem, drogas, apostas, interação entre usuários (só preços, sem mensagens) e compartilhamento de localização com outros usuários. Resultado esperado: **Livre (L)** |
| Público-alvo | **18 anos ou mais**, para evitar as regras de apps para crianças |
| App de notícias | Não |
| Apps governamentais | **Não** é app do governo (o app já diz que é independente) |
| Recursos financeiros | O app não oferece recursos financeiros |
| Saúde | Não |
| Segurança dos dados | Ver a tabela abaixo |

### Segurança dos dados (Data safety)

- **O app coleta ou compartilha dados?** **Sim**. A resposta antiga, "Não", não vale mais.
- **Os dados são criptografados em trânsito?** Sim.
- **Três tipos, nenhum compartilhado, todos opcionais:**
  1. Atividade no app > Outro conteúdo gerado pelo usuário (preço informado e chave da NFC-e): guardado; funcionalidade e prevenção de fraudes.
  2. Informações financeiras > Histórico de compras (código da assinatura): efêmero; funcionalidade.
  3. Localização > Localização aproximada (nome da cidade achada pelo GPS): efêmero; funcionalidade.
- O detalhe (de onde vem cada um no código) está em `pedido-de-producao.md`, seção "Formulários do Play Console".
- O cadastro dos donos de posto é feito só no site: o app da Play não mostra caminho para a "Área do posto" (nem no rodapé, nem em Excluir conta). Se o app passar a oferecer o cadastro, declare e-mail, nome e telefone e a URL https://robsonmj.github.io/combustivel-barato/excluir-conta.html.

## Passo 6: página da loja (Presença na loja → Página principal)

Textos atuais (nome, descrição breve e descrição completa): **`textos_77.json`** (campos `titulo`, `curta` e `completa`).
Os preços vêm da pesquisa semanal da ANP, dos postos e dos motoristas. A descrição traz o link da fonte oficial da ANP
e o aviso de app independente (a Google exige os dois quando o app mostra informação de governo).
Não use mais nenhum texto que cite Nota Paraná ou Menor Preço como fonte (a SEFA-PR não autorizou, 23/11/2026).

**Imagens:**
- Ícone do app (512×512): `public/icone-512.png`
- Gráfico de destaque (1024×500): `play-store/imagens/grafico-destaque-1024x500.png`
- Capturas de tela do telefone, na ordem: `play-store/imagens/1-...` até `5-outras-cidades.png` (a antiga `5-area-do-posto.png` saiu, porque o app da Play não mostra mais essa área)

**Categoria:** Mapas e navegação. **Tags:** Postos de combustível, Economia.
**E-mail de contato:** robsonmj@gmail.com. **Site:** https://robsonmj.github.io/combustivel-barato/

## Questionário de acesso à produção (só conta pessoal)

Respostas em `pedido-de-producao.md`. Preencha antes os itens marcados com [CONFIRMAR] e não envie texto que não aconteceu.

---

## Depois de publicado: como ficam as atualizações

- **Quase tudo se atualiza sozinho.** O app da Play abre o site, então preços, telas e correções chegam a todos na hora, sem enviar versão nova à loja. Isso vale também para quem instalou pelo navegador.
- **Só precisa gerar um `.aab` novo** se mudar o nome, o ícone ou as cores do app. O Claude faz isso com:
  ```
  node ferramentas/gerar-android.js 2 1.0.1
  bash ferramentas/compilar-android.sh
  ```
  O primeiro número (código da versão) precisa aumentar a cada envio.

## Preços: de onde vêm, sem depender do seu PC

- **ANP:** o Supabase baixa a pesquisa semanal (tarefa `anp_coleta`, em `supabase/anp.sql`).
- **Postos e motoristas:** informam pela Área do posto, pelo Conector AbasteceR ou pelo próprio app.
- **Ver se está funcionando:** no rodapé do app aparece "Pesquisa da ANP conferida há ...".
- **Pausar a coleta da ANP:** no Supabase, em SQL Editor, rode `select cron.unschedule('anp_coleta');`.
- **Menor Preço:** desligado em 23/11/2026. Não rodar `coleta.sql` nem `menor_preco_volta.sql`.
