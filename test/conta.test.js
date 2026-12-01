// Exclusão de conta e caminho para o painel (npm run teste). Confere os arquivos; não conecta no banco.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const raiz = path.join(__dirname, '..');
const ler = (...p) => fs.readFileSync(path.join(raiz, ...p), 'utf8');
const sqls = fs.readdirSync(path.join(raiz, 'supabase')).filter((f) => f.endsWith('.sql'));
const semComentarios = (s) => s.replace(/--.*$/gm, '');
const exclusao = semComentarios(ler('supabase', 'excluir_conta.sql'));

test('excluir conta apaga todas as tabelas que guardam o usuário', () => {
  const tabelas = sqls.flatMap((f) => [...semComentarios(ler('supabase', f))
    .matchAll(/create table if not exists (\w+)\s*\(([\s\S]*?)\r?\n\s*\);/g)]
    .filter((m) => /^\s*user_id\s+uuid/m.test(m[2])).map((m) => m[1]));
  // tabela nova com user_id: inclua em excluir_conta.sql e nesta lista
  assert.deepEqual([...new Set(tabelas)].sort(), ['conector_chaves', 'postos_dono', 'precos_posto']);
  for (const t of tabelas) assert.match(exclusao, new RegExp(`delete from ${t} where user_id = auth\\.uid\\(\\);`), t);
  assert.match(exclusao, /delete from auth\.users where id = auth\.uid\(\);/);
});

test('excluir conta: regra do banco, ordem e uma única definição', () => {
  assert.match(exclusao, /foreign key \(user_id\) references auth\.users \(id\) on delete cascade/);
  const promo = exclusao.indexOf('delete from promocoes');
  assert.ok(promo > 0 && promo < exclusao.indexOf('delete from postos_dono'), 'promoção antes dos pedidos');
  const definem = sqls.filter((f) => /create (or replace )?function excluir_minha_conta/.test(ler('supabase', f)));
  assert.deepEqual(definem, ['excluir_conta.sql']);
});

test('excluir conta: chave do conector passa ao responsável aprovado mais antigo antes de apagar', () => {
  const passagens = [...exclusao.matchAll(/update conector_chaves k\s+set user_id = o\.user_id[\s\S]*?;/g)];
  assert.equal(passagens.length, 2, 'na limpeza das chaves antigas e na função');
  for (const [sql] of passagens) {
    assert.match(sql, /distinct on \(posto_id\)/);
    assert.match(sql, /status = 'aprovado'/);
    assert.match(sql, /order by posto_id, criado_em, id/);
    assert.match(sql, /k\.posto_id = o\.posto_id/);
  }
  const [limpeza, funcao] = passagens;
  assert.ok(limpeza.index < exclusao.indexOf('delete from conector_chaves k where not exists'), 'antes da limpeza');
  assert.match(funcao[0], /user_id <> auth\.uid\(\)/);
  assert.match(funcao[0], /k\.user_id = auth\.uid\(\)/);
  const apaga = exclusao.indexOf('delete from conector_chaves where user_id = auth.uid();');
  assert.ok(funcao.index < apaga && funcao.index < exclusao.indexOf('delete from postos_dono'), 'antes de apagar');
});

/** Roda util.js como o navegador, com o endereço de origem dado, e devolve Util.appPlay. */
function appPlay(referrer, sessao = new Map()) {
  const contexto = {
    window: {},
    document: { referrer },
    sessionStorage: { getItem: (k) => sessao.get(k) ?? null, setItem: (k, v) => sessao.set(k, v) },
  };
  vm.runInNewContext(ler('public', 'util.js'), contexto);
  return contexto.window.Util.appPlay;
}

test('reconhece o app da Play e mantém ao trocar de página', () => {
  const sessao = new Map();
  assert.equal(appPlay('android-app://io.github.robsonmj.combustivelbarato/', sessao), true);
  assert.equal(appPlay('https://robsonmj.github.io/combustivel-barato/', sessao), true);
  assert.equal(appPlay('https://robsonmj.github.io/combustivel-barato/'), false);
  assert.equal(appPlay(''), false);
});

test('nas telas do motorista, o link do painel só aparece fora do app da Play', () => {
  const publico = path.join(raiz, 'public');
  const comLink = fs.readdirSync(publico).filter((f) => /\.(html|js)$/.test(f) && /painel\.html/.test(ler('public', f)));
  assert.deepEqual(comLink.sort(), ['app.js', 'excluir-conta.html']);
  assert.match(ler('public', 'app.js'), /APP_PLAY \? [^\n]*: '<a href="painel\.html">/);
  const pagina = ler('public', 'excluir-conta.html');
  assert.match(pagina, /<div data-so-site>(?:(?!<\/div>)[\s\S])*href="painel\.html"/);
  assert.equal(pagina.match(/href="painel\.html"/g).length, 1);
  assert.ok(pagina.indexOf('src="util.js"') < pagina.indexOf('Util?.appPlay'));
  assert.ok(fs.existsSync(path.join(publico, 'painel.html')), 'o painel continua no endereço direto');
});
