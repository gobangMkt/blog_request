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

console.log('\n' + pass + ' passed, ' + failures.length + ' failed');
if (failures.length) process.exit(1);
