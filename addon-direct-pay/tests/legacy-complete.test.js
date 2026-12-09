// 실행: node tests/legacy-complete.test.js (addon-direct-pay 폴더에서)
// 기존 폼(15만원·10만원 폼 A·B) 완료 알림톡을 CS허브 완료 창으로(12.09): listStatus가 완료 내역과 짝지어 값을 주고,
// completePremium이 기존 폼 행도 받고, 시트 H열 드롭박스에서 "발송하기"를 뺀다.
const assert = require('assert');
const { makeEnv, appRow, kstDate, APPLY_HEADER } = require('./gas-mock.js');

let pass = 0;
const failures = [];
function test(name, fn) {
  try { fn(); pass++; console.log('PASS ' + name); }
  catch (e) {
    failures.push(name);
    console.log('FAIL ' + name + '\n     ' + String(e.stack || e.message).split('\n').slice(0, 3).join('\n     '));
  }
}

const DONE_HEADER = ['D-day', '신청자', '전화번호', '지점 URL', '장악 키워드', '블로그 URL', '완료일', '발송', '발송 완료일'];
const URL = 'https://gobang.kr/place/8483';
const PAID = kstDate(2026, 12, 8, 0, 0);
function legacyRow(type) {
  const r = appRow(type || 'B', PAID, '노블레스 빌', URL, '신청완료', 150000);
  r[0] = kstDate(2026, 12, 7, 21, 0); r[3] = '010-1111-2222';
  r[5] = '주안역 고시원'; r[6] = '주안 고시텔'; r[7] = '';
  return r;
}
function doneRow(sent) {
  return [kstDate(2026, 12, 15, 0, 0), '노블레스 빌', '010-1111-2222', URL, sent ? '주안역 고시원' : '',
    sent ? 'https://blog.naver.com/neoflat1116/1' : '', sent ? kstDate(2026, 12, 14, 0, 0) : '', sent ? '발송완료' : '발송대기',
    sent ? '2026-12-14 10:00:00' : ''];
}
const env2 = (apply, done) => makeEnv({ sheets: { '신청 내역': [APPLY_HEADER].concat(apply), '완료 내역': [DONE_HEADER].concat(done) } });
const legacyOf = (env) => env.plain(env.ctx.listStatus('tok')).items.filter((x) => x.kind === '기존 폼')[0];

test('listStatus: 결제 완료 기존 폼은 완료 내역과 짝지어 reqRow·doneRow·신청 키워드를 준다', () => {
  const env = env2([legacyRow()], [doneRow(false)]);
  const it = legacyOf(env);
  assert.strictEqual(it.stage, 'paid');
  assert.deepStrictEqual([it.reqRow, it.doneRow], [2, 2]);
  assert.deepStrictEqual(it.kws, ['주안역 고시원', '주안 고시텔']);
  assert.strictEqual(it.tail, '2222');
  assert.strictEqual(it.link, URL);
});

test('listStatus: 시트에서 이미 보낸 기존 폼은 작성 완료로 보고 줄을 주황으로 맞춘다', () => {
  const env = env2([legacyRow()], [doneRow(true)]);
  const it = legacyOf(env);
  assert.strictEqual(it.stage, 'basic_done');
  assert.strictEqual(it.doneRow, undefined);
  assert.strictEqual(env.bg['신청 내역'][2], '#ff9900');
});

test('listStatus: 완료 내역 행이 없으면 완료 창 값을 안 준다', () => {
  const it = legacyOf(env2([legacyRow()], []));
  assert.strictEqual(it.stage, 'paid');
  assert.strictEqual(it.doneRow, undefined);
});

test('completePremium: 기존 폼 행도 보내고 완료 내역·줄 색을 남긴다', () => {
  const env = env2([legacyRow('10-A')], [doneRow(false)]);
  const it = legacyOf(env);
  let call = null;
  env.ctx.sendAlimtalk = (to, tmpl, vars) => { call = { to, vars }; return { ok: true }; };
  const r = env.plain(env.ctx.completePremium({ token: 'tok', reqRow: it.reqRow, doneRow: it.doneRow, keyword: '주안역 고시원',
    blogUrl: 'https://blog.naver.com/neoflat1116/2', paidAt: it.paidAt }));
  assert.strictEqual(r.status, 'sent');
  assert.strictEqual(call.to, '01011112222');
  assert.strictEqual(call.vars['#{장악키워드}'], '주안역 고시원');
  const d = env.plain(env.sheet('완료 내역').rows)[1];
  assert.deepStrictEqual([d[4], d[5], d[7]], ['주안역 고시원', 'https://blog.naver.com/neoflat1116/2', '발송완료']);
  assert.strictEqual(env.bg['신청 내역'][2], '#ff9900');
});

test('completePremium: 결제일시가 다르면 stale(다른 건에 보내지 않는다)', () => {
  const env = env2([legacyRow()], [doneRow(false)]);
  env.ctx.sendAlimtalk = () => { throw new Error('보내면 안 됨'); };
  const r = env.plain(env.ctx.completePremium({ token: 'tok', reqRow: 2, doneRow: 2, keyword: 'k',
    blogUrl: 'https://blog.naver.com/x/2', paidAt: '2026-12-07 09:00' }));
  assert.deepStrictEqual(r, { success: false, reason: 'stale' });
});

test('completePremium: 일반형·대기 행은 여전히 안 받는다', () => {
  const basic = appRow('직-일반', PAID, '노블레스 빌', URL, '신청완료', 70000);
  const env = env2([basic], [doneRow(false)]);
  env.ctx.sendAlimtalk = () => { throw new Error('보내면 안 됨'); };
  const r = env.plain(env.ctx.completePremium({ token: 'tok', reqRow: 2, doneRow: 2, keyword: 'k',
    blogUrl: 'https://blog.naver.com/x/2', paidAt: '2026-12-08 00:00' }));
  assert.strictEqual(r.reason, 'stale');
});

test('시트 H열 드롭박스에서 "발송하기"를 빼고(판마다 한 번), 다시 열 땐 안 건드린다', () => {
  const env = env2([legacyRow()], [doneRow(false)]);
  env.plain(env.ctx.listStatus('tok'));
  const rule = env.validation['완료 내역!8'];
  assert.deepStrictEqual(Array.from(rule.list), ['발송대기', '발송완료']);
  assert.strictEqual(rule.allowInvalid, false);
  const before = env.writes.filter((w) => w.indexOf('setDataValidation') === 0).length;
  env.plain(env.ctx.listStatus('tok'));
  assert.strictEqual(env.writes.filter((w) => w.indexOf('setDataValidation') === 0).length, before);
});

console.log(`\n${pass} pass, ${failures.length} fail`);
if (failures.length) process.exit(1);
