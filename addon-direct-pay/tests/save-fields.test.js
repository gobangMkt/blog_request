// 실행: node tests/save-fields.test.js (addon-direct-pay 폴더에서)
// 작성 창 저장(saveFields): 운영 도구 [작성하기] 창 값을 그 행 E~L에 쓰고, listStatus가 그 값을 fields로 다시 준다.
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

const PAID = new Date(2026, 11, 5, 10, 30);
const basic = () => appRow('직-일반', PAID, '교연고시텔(14992)', '', '신청완료', 70000);
const legacy = () => {
  const r = appRow('B', PAID, '김원장', 'https://gobang.kr/place/8483', '', 100000);
  r[5] = '주안고시원'; r[6] = '주안역고시원'; r[8] = '140실'; r[9] = '0'; r[10] = '30만원'; r[11] = '주안역 도보 3분';
  return r;
};
const premium = () => appRow('직A', PAID, '오보연', 'https://gobang.kr/place/7777', '신청완료', 150000);
const envOf = (rows) => makeEnv({ sheets: { '신청 내역': [APPLY_HEADER].concat(rows) } });
const F = { placeUrl: 'https://gobang.kr/place/31337', keyword1: '권곡동 고시원', keyword2: '아산 고시텔', keyword3: '',
  description: '여학생 많음', deposit: '0', monthly: '25만원', walking: '' };

test('일반형 빈 행에 지점 링크·키워드·강조 내용을 쓴다(E~L만)', () => {
  const env = envOf([basic()]);
  const r = env.plain(env.ctx.saveFields({ token: 'tok', row: 2, who: '교연고시텔(14992)', type: '직-일반', fields: F }));
  assert.strictEqual(r.success, true);
  const row = env.sheet('신청 내역').rows[1];
  assert.deepStrictEqual(row.slice(4, 12), [F.placeUrl, '권곡동 고시원', '아산 고시텔', '', '여학생 많음', '0', '25만원', '']);
  assert.strictEqual(row[12], '직-일반');
  assert.strictEqual(row[13], '신청완료');
  assert.strictEqual(r.fields.keyword1, '권곡동 고시원');
});

test('listStatus가 행 번호·작성 타입·신청자·입력값을 준다(기존 폼·일반형)', () => {
  const env = envOf([basic(), legacy()]);
  const items = env.plain(env.ctx.listStatus('tok')).items;
  const b = items.find((x) => x.kind === '일반형');
  const l = items.find((x) => x.kind === '기존 폼');
  assert.strictEqual(b.sheetRow, 2);
  assert.strictEqual(b.sheetType, '직-일반');
  assert.strictEqual(b.who, '교연고시텔(14992)');
  assert.strictEqual(b.fields.placeUrl, '');
  assert.strictEqual(l.sheetRow, 3);
  assert.strictEqual(l.sheetType, 'B');
  assert.deepStrictEqual(l.fields, { placeUrl: 'https://gobang.kr/place/8483', keyword1: '주안고시원', keyword2: '주안역고시원',
    keyword3: '', description: '140실', deposit: '0', monthly: '30만원', walking: '주안역 도보 3분' });
});

test('신청자나 작성 타입이 다르면(행이 밀림) 쓰지 않는다', () => {
  const env = envOf([basic()]);
  assert.strictEqual(env.ctx.saveFields({ token: 'tok', row: 2, who: '다른지점', type: '직-일반', fields: F }).reason, 'stale');
  assert.strictEqual(env.ctx.saveFields({ token: 'tok', row: 2, who: '교연고시텔(14992)', type: 'B', fields: F }).reason, 'stale');
  assert.strictEqual(env.ctx.saveFields({ token: 'tok', row: 9, who: '교연고시텔(14992)', type: '직-일반', fields: F }).reason, 'stale');
  assert.strictEqual(env.sheet('신청 내역').rows[1][5], '');
});

test('고급형 지점URL을 고치면 짝을 같이 옮긴다: 신청자 칸 끝에 결제 알림 번호, 완료 전 완료 내역 D도 새 주소(12.14)', () => {
  const done = [['D-day', '신청자', '전화', '지점URL', '장악', '블로그', '완료일', '발송상태', '발송시간'],
    ['', '오보연', '010-1', 'https://gobang.kr/place/7777', '', '', '', '발송대기', ''],
    ['', '오보연', '010-1', 'https://gobang.kr/place/7777', 'k', 'b', '', '발송완료', '']];
  const env = makeEnv({ sheets: { '신청 내역': [APPLY_HEADER, premium()], '완료 내역': done } });
  const r = env.plain(env.ctx.saveFields({ token: 'tok', row: 2, who: '오보연', type: '직A', fields: F }));
  assert.strictEqual(r.success, true);
  assert.strictEqual(r.who, '오보연(7777)');
  const row = env.sheet('신청 내역').rows[1];
  assert.strictEqual(row[2], '오보연(7777)');
  assert.strictEqual(row[4], F.placeUrl);
  assert.strictEqual(row[5], '권곡동 고시원');
  assert.strictEqual(env.sheet('완료 내역').rows[1][3], F.placeUrl);
  assert.strictEqual(env.sheet('완료 내역').rows[2][3], 'https://gobang.kr/place/7777');
});

test('고급형 지점URL을 비우면 원래 주소를 둔다', () => {
  const env = envOf([premium()]);
  const r = env.plain(env.ctx.saveFields({ token: 'tok', row: 2, who: '오보연', type: '직A', fields: Object.assign({}, F, { placeUrl: '' }) }));
  assert.strictEqual(r.success, true);
  assert.strictEqual(env.sheet('신청 내역').rows[1][4], 'https://gobang.kr/place/7777');
  assert.strictEqual(env.sheet('신청 내역').rows[1][2], '오보연');
});

test('신청자 이름 · 전화번호 · 작성 타입도 고친다(12.14): 완료 전 완료 내역 짝 행도 같이', () => {
  const done = [['D-day', '신청자', '전화', '지점URL', '장악', '블로그', '완료일', '발송상태', '발송시간'],
    ['', '오보연', '010-1111-2222', 'https://gobang.kr/place/7777', '', '', '', '발송대기', '']];
  const env = makeEnv({ sheets: { '신청 내역': [APPLY_HEADER, premium()], '완료 내역': done } });
  const G = Object.assign({}, F, { placeUrl: 'https://gobang.kr/place/7777' });
  const r = env.plain(env.ctx.saveFields({ token: 'tok', row: 2, who: '오보연', type: '직A', fields: G, edit: { name: '오보연 원장', phone: '010-3333-4444', type: '직B' } }));
  assert.strictEqual(r.success, true);
  assert.deepStrictEqual([r.who, r.type, r.phone], ['오보연 원장', '직B', '010-3333-4444']);
  const row = env.sheet('신청 내역').rows[1];
  assert.deepStrictEqual([row[2], row[3], row[12]], ['오보연 원장', '010-3333-4444', '직B']);
  assert.deepStrictEqual(env.sheet('완료 내역').rows[1].slice(1, 3), ['오보연 원장', '010-3333-4444']);
});

test('이름 끝 결제 알림 번호는 지워도 다시 붙고, 다른 폼 타입 · 틀린 번호는 거절', () => {
  const tagged = () => appRow('직A', PAID, '라엘르하우스(20562)', 'https://gobang.kr/place/90104', '신청완료', 150000);
  const env = envOf([tagged()]);
  const G = Object.assign({}, F, { placeUrl: 'https://gobang.kr/place/90104' });
  const r = env.plain(env.ctx.saveFields({ token: 'tok', row: 2, who: '라엘르하우스(20562)', type: '직A', fields: G, edit: { name: '라엘르하우스' } }));
  assert.strictEqual(r.who, '라엘르하우스(20562)');
  assert.strictEqual(env.ctx.saveFields({ token: 'tok', row: 2, who: '라엘르하우스(20562)', type: '직A', fields: G, edit: { type: 'A' } }).reason, 'bad_type');
  assert.strictEqual(env.ctx.saveFields({ token: 'tok', row: 2, who: '라엘르하우스(20562)', type: '직A', fields: G, edit: { phone: '123' } }).reason, 'bad_phone');
  assert.strictEqual(env.sheet('신청 내역').rows[1][12], '직A');
});

test('고방 지점 주소가 아니면 거절, 토큰이 틀리면 거절', () => {
  const env = envOf([basic()]);
  const bad = Object.assign({}, F, { placeUrl: 'https://example.com/x' });
  assert.strictEqual(env.ctx.saveFields({ token: 'tok', row: 2, who: '교연고시텔(14992)', type: '직-일반', fields: bad }).reason, 'bad_url');
  assert.strictEqual(env.ctx.saveFields({ token: 'x', row: 2, who: '교연고시텔(14992)', type: '직-일반', fields: F }).reason, 'unauthorized');
});

console.log(`\n${pass} passed, ${failures.length} failed`);
if (failures.length) process.exit(1);
