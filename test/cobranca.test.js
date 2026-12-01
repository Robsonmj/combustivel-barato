// Assinatura (npm run teste): erro na confirmação não pode tirar o Premium de quem pagou. Sem rede.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ler = (arquivo) => fs.readFileSync(path.join(__dirname, '..', 'public', arquivo), 'utf8');
const ATIVA = { status: 200, corpo: { ativo: true, expira: '2027-01-01T00:00:00Z', produto: 'premium_anual' } };

/** Roda cobranca.js como no app da Play. respostas[token] = { status, corpo } (sem entrada: sem internet). */
function cobranca(respostas, tokens = ['a']) {
  const telas = [];
  const contexto = {
    window: {
      getDigitalGoodsService: async () => ({
        listPurchases: async () => tokens.map((t) => ({ itemId: 'premium_anual', purchaseToken: t })),
      }),
    },
    PaymentRequest: class {
      async show() {
        return { details: { purchaseToken: tokens[0] }, complete: async (r) => { telas.push(r); } };
      }
    },
    fetch: async (url, op) => {
      const r = respostas[JSON.parse(op.body).token];
      if (!r) throw new TypeError('Failed to fetch');
      return {
        ok: r.status >= 200 && r.status < 300,
        status: r.status,
        json: async () => { if (r.corpo === undefined) throw new SyntaxError('não é JSON'); return r.corpo; },
      };
    },
  };
  vm.runInNewContext(ler('cobranca.js'), contexto);
  return { ...contexto.window.Cobranca, telas };
}
// objetos criados dentro do vm têm outro protótipo
const simples = (v) => JSON.parse(JSON.stringify(v));

const FALHAS = {
  'erro 502 com ativo:false': { status: 502, corpo: { ativo: false, erro: 'Não foi possível confirmar a compra agora' } },
  'erro 500 com ativo:false': { status: 500, corpo: { ativo: false, erro: 'x' } },
  'erro 400': { status: 400, corpo: { erro: 'Pedido inválido' } },
  'resposta 200 que não é JSON': { status: 200 },
  'resposta 200 sem "ativo"': { status: 200, corpo: {} },
  'sem internet': undefined,
};

for (const [nome, resposta] of Object.entries(FALHAS)) {
  test(`restaurar com ${nome} não conclui nada (mantém o Premium)`, async () => {
    assert.equal(await cobranca({ a: resposta }).restaurar(), null);
  });
  test(`assinar com ${nome} depois de pagar devolve não confirmada, sem erro técnico`, async () => {
    const c = cobranca({ a: resposta });
    assert.deepEqual(simples(await c.assinar('premium_anual')), { ativo: false });
    assert.deepEqual(c.telas, ['fail']);
  });
}

test('compra que não existe (200) continua tirando o Premium', async () => {
  const c = cobranca({ a: { status: 200, corpo: { ativo: false, erro: 'Compra não encontrada' } } });
  assert.deepEqual(simples(await c.restaurar()), { ativo: false });
  assert.deepEqual(simples(await cobranca({}, []).restaurar()), { ativo: false });
});

test('falha numa compra não esconde outra ativa; com falha e sem ativa, não conclui', async () => {
  const erro = FALHAS['erro 502 com ativo:false'];
  assert.deepEqual(simples(await cobranca({ a: erro, b: ATIVA }, ['a', 'b']).restaurar()), ATIVA.corpo);
  const inexistente = { status: 200, corpo: { ativo: false } };
  assert.equal(await cobranca({ a: erro, b: inexistente }, ['a', 'b']).restaurar(), null);
});

test('assinar confirmada devolve a assinatura', async () => {
  const c = cobranca({ a: ATIVA });
  assert.deepEqual(simples(await c.assinar('premium_anual')), ATIVA.corpo);
  assert.deepEqual(c.telas, ['success']);
});

test('tela do Premium: aviso de confirmação pendente e botão de restaurar', () => {
  const tela = ler('premium.js');
  assert.ok(!tela.includes('Nada foi cobrado'));
  assert.ok(tela.includes('Pagamento recebido, confirmação pendente; toque em restaurar mais tarde'));
  assert.match(tela, /data-restaurar>Restaurar compra</);
  assert.match(tela, /await Cobranca\.restaurar\(\)/);
});
