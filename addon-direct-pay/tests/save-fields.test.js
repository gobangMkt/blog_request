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

test('고급형 지점URL은 완료 내역 짝이라 바꾸지 않고 나머지만 쓴다', () => {
  const env = envOf([premium()]);
  const r = env.plain(env.ctx.saveFields({ token: 'tok', row: 2, who: '오보연', type: '직A', fields: F }));
  assert.strictEqual(r.success, true);
  const row = env.sheet('신청 내역').rows[1];
  assert.strictEqual(row[4], 'https://gobang.kr/place/7777');
  assert.strictEqual(row[5], '권곡동 고시원');
});

test('고방 지점 주소가 아니면 거절, 토큰이 틀리면 거절', () => {
  const env = envOf([basic()]);
  const bad = Object.assign({}, F, { placeUrl: 'https://example.com/x' });
  assert.strictEqual(env.ctx.saveFields({ token: 'tok', row: 2, who: '교연고시텔(14992)', type: '직-일반', fields: bad }).reason, 'bad_url');
  assert.strictEqual(env.ctx.saveFields({ token: 'x', row: 2, who: '교연고시텔(14992)', type: '직-일반', fields: F }).reason, 'unauthorized');
});

console.log(`\n${pass} passed, ${failures.length} failed`);
if (failures.length) process.exit(1);
