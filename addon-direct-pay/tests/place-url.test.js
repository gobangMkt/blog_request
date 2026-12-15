// 실행: node tests/place-url.test.js (addon-direct-pay 폴더에서)
// 12.15 고급형 작성 요청 때 사람이 넣은 고방 지점 링크: 결제 알림 번호(U사장님 5555)와 고방 번호(8483)가 다른 지점.
// E열 = 사람이 넣은 주소, 대기 행 찾기·발송 기록 짝·대신 작성은 결제 알림 번호로, 사장님 폼은 E열 번호로 붙는다.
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
const settings = [['앱 활성화', 'ON'], ['신청 시작일', ''], ['신청 마감일', ''], ['최대 신청수', ''], ['키워드 제한일', 90], ['알림수신자', '']];
const GOBANG = 'https://gobang.kr/place/8483';
const env2 = (apply) => {
  const env = makeEnv({ sheets: {
    '신청 내역': [APPLY_HEADER, ['[공지]']].concat(apply || []), '완료 내역': [DONE_HEADER], '설정': settings
  } });
  env.ctx.sendAlimtalk = () => ({ ok: true });
  return env;
};
const req = (extra) => Object.assign({ token: 'tok', branch: '인천고시원', branchNo: '5555', paidAt: '2026-12-15 10:00',
  phone: '010-2361-4412', placeUrl: GOBANG }, extra || {});
const rows = (env) => env.plain(env.sheet('신청 내역').rows);

test('지점 링크를 넣으면 새 대기 행 E열에 그 주소를 쓰고 신청자 칸 끝엔 결제 알림 번호를 둔다', () => {
  const env = env2();
  assert.deepStrictEqual(env.plain(env.ctx.registerPremium(req())), { success: true, status: 'sent' });
  const r = rows(env)[2];
  assert.strictEqual(r[2], '인천고시원(5555)');
  assert.strictEqual(r[4], GOBANG);
  assert.ok(env.props.PF_5555_202612151000);
});

test('지점 링크 모양이 틀리면 보내지 않고 bad_place', () => {
  const env = env2();
  env.ctx.sendAlimtalk = () => { throw new Error('보내면 안 됨'); };
  assert.deepStrictEqual(env.plain(env.ctx.registerPremium(req({ placeUrl: 'https://naver.com/place/1' }))), { success: false, reason: 'bad_place' });
});

test('지점 링크가 없으면 옛 방식(결제 알림 번호 주소): 스티브 페이지 호환', () => {
  const env = env2();
  env.ctx.registerPremium(req({ placeUrl: '' }));
  assert.strictEqual(rows(env)[2][4], 'https://gobang.kr/place/5555');
});

test('번호필요 대기 행에 번호·링크를 넣으면 같은 행의 E열을 덮고 새 행을 만들지 않는다', () => {
  const r = appRow('직-대기', kstDate(2026, 12, 15, 10, 0), '인천고시원(5555)', 'https://gobang.kr/place/5555', '번호필요', 150000);
  const env = env2([r]);
  env.ctx.registerPremium(req());
  const all = rows(env);
  assert.strictEqual(all.length, 3);
  assert.strictEqual(all[2][4], GOBANG);
  assert.strictEqual(all[2][3], '010-2361-4412');
});

test('다시 보내기에 링크를 넣으면 E열도 고친다', () => {
  const env = env2();
  env.ctx.registerPremium(req({ placeUrl: 'https://gobang.kr/place/1' }));
  env.ctx.registerPremium(req({ resend: true, phone: '010-1111-2222' }));
  const r = rows(env)[2];
  assert.strictEqual(r[4], GOBANG);
  assert.strictEqual(r[3], '010-1111-2222');
});

test('사장님이 고방 주소로 폼을 내면 그 대기 행에 붙고 신청자 칸 끝에 결제 알림 번호를 남긴다', () => {
  const env = env2();
  env.ctx.registerPremium(req());
  const out = env.plain(env.ctx.submitForm({ templateType: '직A', name: '오보연', phone: '010-2361-4412', placeUrl: GOBANG,
    keyword1: '주안고시원', description: '140실', skipReceipt: true }));
  assert.strictEqual(out.success, true);
  const all = rows(env);
  assert.strictEqual(all.length, 3);
  assert.strictEqual(all[2][12], '직A');
  assert.strictEqual(all[2][2], '오보연(5555)');
});

test('5일 뒤 대신 작성은 결제 알림 번호로 대기 행을 찾는다(새 행을 만들지 않는다)', () => {
  const env = env2();
  env.ctx.registerPremium(req({ paidAt: '2026-12-01 10:00' }));
  const r = env.plain(env.ctx.pendingForFill_(env.sheet('신청 내역'), '5555', true));
  assert.strictEqual(r.row, 3);
  assert.strictEqual(r.url, GOBANG);
  assert.strictEqual(rows(env).length, 3);
});

console.log(`\n${pass} passed, ${failures.length} failed`);
if (failures.length) process.exit(1);
