// 실행: node tests/resubmit.test.js (addon-direct-pay 폴더에서)
// 결제 1번 = 신청서 1장: 대기 행 없이 같은 지점이 30일 안에 또 내면 거절, 재구매(새 대기 행)·옛 건·보류·다른 지점은 접수.
const assert = require('assert');
const { makeEnv, appRow, APPLY_HEADER } = require('./gas-mock.js');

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
const settings = [['앱 활성화', 'ON'], ['신청 시작일', ''], ['신청 마감일', ''], ['최대 신청수', ''], ['키워드 제한일', 90], ['알림수신자', '']];
const URL = 'https://gobang.kr/place/8483';
const daysAgo = (n) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);

// 이미 낸 신청서 행(A열 = 제출 시각)
function submitted(days, status, url) {
  const r = appRow('직A', daysAgo(days + 1), '오보연', url || URL, status || '신청완료', 150000);
  r[0] = daysAgo(days); r[3] = '010-2361-4412';
  return r;
}
function pending(days) {
  const r = appRow('직-대기', daysAgo(days), '인천고시원(8483)', URL, '신청완료', 150000);
  r[3] = '010-2361-4412';
  return r;
}
const env2 = (apply) => makeEnv({ sheets: {
  '신청 내역': [APPLY_HEADER, ['[공지]']].concat(apply), '완료 내역': [DONE_HEADER], '설정': settings
} });
const form = (url) => ({ templateType: '직A', name: '오보연', phone: '010-2361-4412', placeUrl: url || URL,
  keyword1: '주안고시원', description: '140실', skipReceipt: true });
const count = (env, tab) => env.plain(env.sheet(tab).rows).length;

test('대기 행 없이 같은 지점이 1일 전에 낸 신청서가 있으면 거절하고 행·완료 내역을 만들지 않는다', () => {
  const env = env2([submitted(1)]);
  const r = env.plain(env.ctx.submitForm(form()));
  assert.deepStrictEqual(r, { success: false, reason: 'already_submitted' });
  assert.strictEqual(count(env, '신청 내역'), 3);
  assert.strictEqual(count(env, '완료 내역'), 1);
});

test('재구매: 이전 신청서가 있어도 새 대기 행이 있으면 그 행을 채워 접수한다', () => {
  const env = env2([submitted(5), pending(0)]);
  const r = env.plain(env.ctx.submitForm(form()));
  assert.strictEqual(r.success, true);
  const rows = env.plain(env.sheet('신청 내역').rows);
  assert.strictEqual(rows.length, 4);
  assert.strictEqual(rows[3][12], '직A');
  assert.strictEqual(count(env, '완료 내역'), 2);
});

test('같은 지점 신청서가 30일보다 오래됐으면 접수한다(대기 행 없는 옛 결제 안전망)', () => {
  const env = env2([submitted(40)]);
  assert.strictEqual(env.plain(env.ctx.submitForm(form())).success, true);
  assert.strictEqual(count(env, '신청 내역'), 4);
});

test('보류 행은 이미 낸 신청서로 세지 않는다', () => {
  const env = env2([submitted(1, '보류')]);
  assert.strictEqual(env.plain(env.ctx.submitForm(form())).success, true);
});

test('다른 지점 신청서는 막지 않는다', () => {
  const env = env2([submitted(1, '신청완료', 'https://gobang.kr/place/9999')]);
  assert.strictEqual(env.plain(env.ctx.submitForm(form())).success, true);
});

test('대기 행으로 첫 제출 뒤 하루 지나 또 내면 거절한다(오보연 8483 재현)', () => {
  const env = env2([pending(2)]);
  assert.strictEqual(env.plain(env.ctx.submitForm(form())).success, true);
  // 첫 제출 시각을 하루 전으로 돌려 10분 더블클릭 검사와 섞이지 않게 한다
  env.sheet('신청 내역').rows[2][0] = daysAgo(1);
  const r = env.plain(env.ctx.submitForm(form()));
  assert.strictEqual(r.reason, 'already_submitted');
  assert.strictEqual(count(env, '신청 내역'), 3);
  assert.strictEqual(count(env, '완료 내역'), 2);
});

// ── 대기 행이 없는 옛 건(휴식 교대점 20897): 발송 기록(PF_)으로 대신 시작 ──
const envPf = (props) => makeEnv({ props, sheets: {
  '신청 내역': [APPLY_HEADER, ['[공지]']], '완료 내역': [DONE_HEADER], '설정': settings
} });
const pfKey = (d) => 'PF_20897_' + [d.getFullYear(), d.getMonth() + 1, d.getDate(), d.getHours(), d.getMinutes()]
  .map((v, i) => (i ? String(v).padStart(2, '0') : String(v))).join('');
const fillReq = { token: 'tok', no: '20897', templateType: '직A', keywords: ['교대역 고시원'], description: 'x' };

test('옛 건 미리보기: 대기 행이 없어도 발송 기록으로 답하고 시트는 안 쓴다', () => {
  const env = envPf({ PF_20897_202611061001: '2026-11-24 10:00|' });
  const r = env.plain(env.ctx.previewFill({ token: 'tok', no: '20897' }));
  assert.strictEqual(r.success, true);
  assert.strictEqual(r.branch, '지점번호(20897)');
  assert.strictEqual(count(env, '신청 내역'), 2);
});

test('옛 건 채우기: 대기 행을 만든 뒤 직A로 바꾸고 완료 내역 행을 만든다', () => {
  const env = envPf({ PF_20897_202611061001: '2026-11-24 10:00|휴식 교대점' });
  const r = env.plain(env.ctx.fillPending(fillReq));
  assert.strictEqual(r.success, true);
  const rows = env.plain(env.sheet('신청 내역').rows);
  assert.strictEqual(rows.length, 3);
  assert.deepStrictEqual([rows[2][2], rows[2][4], rows[2][12]], ['휴식 교대점(20897)', 'https://gobang.kr/place/20897', '직A']);
  assert.strictEqual(count(env, '완료 내역'), 2);
});

test('옛 건이라도 5일이 안 지났거나 현황에서 지운 건은 채우지 않는다', () => {
  const recent = envPf({ [pfKey(daysAgo(1))]: 'x|' });
  assert.strictEqual(recent.plain(recent.ctx.fillPending(fillReq)).reason, 'not_due');
  const hidden = envPf({ PF_20897_202611061001: 'x|', PFX_20897_202611061001: '1' });
  assert.strictEqual(hidden.plain(hidden.ctx.fillPending(fillReq)).reason, 'stale');
  assert.strictEqual(count(hidden, '신청 내역'), 2);
});

test('주소를 고쳐 채우기(12.14): 고친 주소로 쓰고, 결제 알림과의 짝은 신청자 칸 번호로 이어져 대기 건이 다시 안 뜬다', () => {
  const env = envPf({ PF_20897_202611061001: '2026-11-24 10:00|휴식 교대점' });
  const pre = env.plain(env.ctx.previewFill({ token: 'tok', no: '20897', placeUrl: 'https://gobang.kr/place/90104' }));
  assert.strictEqual(pre.url, 'https://gobang.kr/place/90104');
  assert.strictEqual(pre.fillUrl, true);
  const r = env.plain(env.ctx.fillPending(Object.assign({}, fillReq, { placeUrl: 'https://gobang.kr/place/90104', deposit: '10만원' })));
  assert.strictEqual(r.success, true);
  const rows = env.plain(env.sheet('신청 내역').rows);
  assert.strictEqual(rows.length, 3);
  assert.deepStrictEqual([rows[2][2], rows[2][4], rows[2][9], rows[2][12]], ['휴식 교대점(20897)', 'https://gobang.kr/place/90104', '10만원', '직A']);
  assert.strictEqual(env.plain(env.sheet('완료 내역').rows)[1][3], 'https://gobang.kr/place/90104');
  const items = env.plain(env.ctx.listStatus('tok')).items;
  assert.strictEqual(items.filter((x) => x.stage === 'notified').length, 0);
  assert.strictEqual(items.filter((x) => x.kind === '고급형' && !x.pending).length, 1);
  env.ctx.backfillPendingRows();
  assert.strictEqual(count(env, '신청 내역'), 3);
});

// ── 고방 주소 번호와 결제 알림 번호가 다른 지점(휴식 신당점: 결제 20984 · 주소 90261, 12.24) ──
const SINDANG = 'https://gobang.kr/place/90261';
const withPage = (env, html) => {
  env.ctx.UrlFetchApp = { fetch: () => ({ getContentText: () => html }) };
  return env;
};
const PAGE = '<script>{"no":90261,"imageKey":"20984"}</script>';
function pendingSindang() {
  const r = appRow('직-대기', daysAgo(2), '휴식 신당점(20984)', 'https://gobang.kr/place/20984', '신청완료', 150000);
  r[3] = '010-2361-4412';
  return r;
}

test('번호가 다른 지점: 폼 주소가 결제 번호와 달라도 결제 행에 이어 쓰고 새 행을 만들지 않는다', () => {
  const env = withPage(env2([pendingSindang()]), PAGE);
  assert.strictEqual(env.plain(env.ctx.submitForm(form(SINDANG))).success, true);
  const rows = env.plain(env.sheet('신청 내역').rows);
  assert.strictEqual(rows.length, 3);
  assert.deepStrictEqual([rows[2][2], rows[2][4], rows[2][12]], ['오보연(20984)', SINDANG, '직A']);
  assert.strictEqual(count(env, '완료 내역'), 2);
});

test('번호가 다른 지점: 이미 쓴 결제면 다시 낸 신청서를 거절한다', () => {
  const row = submitted(1, '신청완료', SINDANG);
  row[2] = '휴식 신당점(20984)';
  const env = withPage(env2([row]), PAGE);
  assert.strictEqual(env.plain(env.ctx.submitForm(form(SINDANG))).reason, 'already_submitted');
  assert.strictEqual(count(env, '신청 내역'), 3);
});

test('지점 페이지를 못 읽으면 예전처럼 접수한다(결제한 사장님을 돌려보내지 않음)', () => {
  const env = env2([pendingSindang()]);
  env.ctx.UrlFetchApp = { fetch: () => { throw new Error('x'); } };
  assert.strictEqual(env.plain(env.ctx.submitForm(form(SINDANG))).success, true);
  assert.strictEqual(count(env, '신청 내역'), 4);
});

console.log('\n' + pass + ' passed, ' + failures.length + ' failed');
if (failures.length) process.exit(1);
