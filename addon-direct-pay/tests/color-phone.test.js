// 실행: node tests/color-phone.test.js (addon-direct-pay 폴더에서)
// 고급형 전화번호 보존 · 완료 내역 URL이 달라도 같은 건 짝짓기 · 발송완료 줄 주황 맞추기 · 공지 갱신 ·
// 15만원 시트 스크립트의 주황 칠하기를 시트 목(tests/gas-mock.js)으로 시험한다.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { makeEnv, appRow, kstDate, APPLY_HEADER, ROOT } = require('./gas-mock.js');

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
const NAME = '더스테이온 계양(20973)';
const PHONE = '010-4906-8700';
const NOTICE = '[공지]\n■ 흰색 열 -> 신청완료';
// 신청 내역 직A 행: 알림 지점번호로 만든 URL(place/20973)
function premRow(phone) {
  const r = appRow('직A', kstDate(2026, 11, 18, 9, 56), NAME, 'https://gobang.kr/place/20973', '신청완료', 150000);
  r[0] = kstDate(2026, 11, 26, 17, 1); r[3] = phone === undefined ? PHONE : phone;
  return r;
}
// 완료 내역 행: 담당자가 URL을 고방 주소(place/90104)로 고친 행
function doneRow(sent) {
  return [kstDate(2026, 12, 3, 17, 1), NAME, PHONE, 'https://gobang.kr/place/90104', '계양구 코리빙하우스',
    sent ? 'https://blog.naver.com/x/1' : '', sent ? kstDate(2026, 11, 27, 0, 0) : '', sent ? '발송완료' : '발송대기',
    sent ? '2026-11-30 14:21:07' : ''];
}
const settings = [['앱 활성화', 'ON'], ['신청 시작일', ''], ['신청 마감일', ''], ['최대 신청수', ''], ['키워드 제한일', 90], ['알림수신자', '']];
const env3 = (apply, done, extra) => makeEnv(Object.assign({ sheets: {
  '신청 내역': [APPLY_HEADER, [NOTICE]].concat(apply), '완료 내역': [DONE_HEADER].concat(done), '설정': settings
} }, extra || {}));

// ── 3. 색: 발송완료 줄 주황 맞추기 ──
test('listStatus: 완료 내역 URL이 달라도 신청자+번호로 짝지어 발송완료로 보고, 노랑 줄을 주황으로 칠한다', () => {
  const env = env3([premRow()], [doneRow(true)], { backgrounds: { '신청 내역': { 3: '#ffe599' } } });
  const r = env.plain(env.ctx.listStatus('tok'));
  const it = r.items.filter((x) => x.kind === '고급형')[0];
  assert.strictEqual(it.stage, 'sent');
  assert.strictEqual(env.bg['신청 내역'][3], '#ff9900');
});

test('listStatus: 이미 주황인 줄은 다시 칠하지 않고, 안 보낸 건은 칠하지 않는다', () => {
  const env = env3([premRow()], [doneRow(true)], { backgrounds: { '신청 내역': { 3: '#ff9900' } } });
  env.props.NOTICE_VER = env.ctx.NOTICE_VER;
  env.plain(env.ctx.listStatus('tok'));
  assert.deepStrictEqual(env.writes.filter((w) => w.indexOf('setBackground') === 0), []);
  const env2 = env3([premRow()], [doneRow(false)], { backgrounds: { '신청 내역': { 3: '#ffe599' } } });
  env2.plain(env2.ctx.listStatus('tok'));
  assert.strictEqual(env2.bg['신청 내역'][3], '#ffe599');
});

test('listStatus: URL이 달라도 안 보낸 건은 작성 체크가 열린다(doneRow·reqRow가 생긴다)', () => {
  const env = env3([premRow()], [doneRow(false)]);
  const it = env.plain(env.ctx.listStatus('tok')).items.filter((x) => x.kind === '고급형')[0];
  assert.strictEqual(it.stage, 'writing');
  assert.deepStrictEqual([it.reqRow, it.doneRow], [3, 2]);
});

test('completePremium: URL이 달라도 같은 사람이면 보내고, 알림톡 지점 링크는 완료 내역 URL, 줄은 주황', () => {
  const env = env3([premRow()], [doneRow(false)]);
  let sentVars = null;
  env.ctx.sendAlimtalk = (to, tmpl, vars) => { sentVars = vars; return { ok: true }; };
  const r = env.plain(env.ctx.completePremium({ token: 'tok', reqRow: 3, doneRow: 2, keyword: '계양구 코리빙하우스',
    blogUrl: 'https://blog.naver.com/x/2', paidAt: '2026-11-18 09:56' }));
  assert.strictEqual(r.status, 'sent');
  assert.strictEqual(sentVars['#{지점URL}'], 'https://gobang.kr/place/90104');
  assert.strictEqual(env.bg['신청 내역'][3], '#ff9900');
});

test('completePremium: URL도 다르고 사람도 다르면 stale(다른 건에 보내지 않는다)', () => {
  const other = doneRow(false); other[1] = '다른지점(1)';
  const env = env3([premRow()], [other]);
  env.ctx.sendAlimtalk = () => { throw new Error('보내면 안 됨'); };
  const r = env.plain(env.ctx.completePremium({ token: 'tok', reqRow: 3, doneRow: 2, keyword: 'k',
    blogUrl: 'https://blog.naver.com/x/2', paidAt: '2026-11-18 09:56' }));
  assert.deepStrictEqual(r, { success: false, reason: 'stale' });
});

// 시트에 번호가 없는 건(5일 지나 대신 시작·옛 건): 팝업에서 받은 번호로 시트를 채운 뒤 보낸다
function noPhoneRows() {
  const req = premRow(''); req[4] = 'https://gobang.kr/place/20897'; req[2] = '휴식 교대점(20897)';
  const done = doneRow(false); done[1] = '휴식 교대점(20897)'; done[2] = ''; done[3] = 'https://gobang.kr/place/20897';
  return [req, done];
}
test('completePremium: 시트에 번호가 없고 팝업 번호도 없으면 no_phone, 보내지 않는다', () => {
  const [req, done] = noPhoneRows();
  const env = env3([req], [done]);
  env.ctx.sendAlimtalk = () => { throw new Error('보내면 안 됨'); };
  const r = env.plain(env.ctx.completePremium({ token: 'tok', reqRow: 3, doneRow: 2, keyword: 'k',
    blogUrl: 'https://blog.naver.com/x/2', paidAt: '2026-11-18 09:56' }));
  assert.strictEqual(r.status, 'no_phone');
  assert.strictEqual(env.plain(env.sheet('완료 내역').rows)[1][2], '');
});

test('completePremium: 팝업에서 받은 번호를 완료 내역 C·신청 내역 D에 적고 그 번호로 보낸다', () => {
  const [req, done] = noPhoneRows();
  const env = env3([req], [done]);
  let to = null;
  env.ctx.sendAlimtalk = (t) => { to = t; return { ok: true }; };
  const r = env.plain(env.ctx.completePremium({ token: 'tok', reqRow: 3, doneRow: 2, keyword: '교대역 고시원',
    blogUrl: 'https://blog.naver.com/x/2', paidAt: '2026-11-18 09:56', phone: '01012345678' }));
  assert.strictEqual(r.status, 'sent');
  assert.strictEqual(to, '01012345678');
  assert.strictEqual(env.plain(env.sheet('완료 내역').rows)[1][2], '010-1234-5678');
  assert.strictEqual(env.plain(env.sheet('신청 내역').rows)[2][3], '010-1234-5678');
});

test('completePremium: 팝업에서 고친 고방 주소로 보내고 완료 내역 D에 남긴다, 고방 주소 모양이 아니면 거절', () => {
  const [req, done] = noPhoneRows();
  const env = env3([req], [done]);
  let vars = null;
  env.ctx.sendAlimtalk = (t, tm, v) => { vars = v; return { ok: true }; };
  const base = { token: 'tok', reqRow: 3, doneRow: 2, keyword: 'k', blogUrl: 'https://blog.naver.com/x/2',
    paidAt: '2026-11-18 09:56', phone: '01012345678' };
  const bad = env.plain(env.ctx.completePremium(Object.assign({}, base, { link: 'https://evil.example/x' })));
  assert.strictEqual(bad.reason, 'bad_link');
  assert.strictEqual(vars, null);
  const r = env.plain(env.ctx.completePremium(Object.assign({}, base, { link: 'https://gobang.kr/place/27009' })));
  assert.strictEqual(r.status, 'sent');
  assert.strictEqual(vars['#{지점URL}'], 'https://gobang.kr/place/27009');
  assert.strictEqual(env.plain(env.sheet('완료 내역').rows)[1][3], 'https://gobang.kr/place/27009');
});

// ── 1. 전화번호 ──
test('addPendingRow_: 번호 없이 되살린 대기 행이 있으면 새 행 대신 그 행 D열에 번호를 채운다', () => {
  const pend = appRow('직-대기', kstDate(2026, 11, 18, 9, 56), NAME, 'https://gobang.kr/place/20973', '신청완료', 150000);
  const env = env3([pend], []);
  env.ctx.addPendingRow_('더스테이온 계양', '20973', kstDate(2026, 11, 18, 9, 56), '01049068700');
  const rows = env.plain(env.sheet('신청 내역').rows);
  assert.strictEqual(rows.length, 3);
  assert.strictEqual(rows[2][3], PHONE);
});

test('addPendingRow_: 새 대기 행에는 알림톡에 넣은 번호가 D열에 들어간다', () => {
  const env = env3([], []);
  env.ctx.addPendingRow_('이레고시원', '16861', kstDate(2026, 11, 23, 11, 12), '01025717590');
  const rows = env.plain(env.sheet('신청 내역').rows);
  assert.strictEqual(rows[2][3], '010-2571-7590');
  assert.strictEqual(rows[2][12], '직-대기');
});

test('submitForm(담당자가 대신 시작, 번호 없음): 대기 행 D열 번호를 지우지 않고 완료 내역 C열에도 넣는다', () => {
  const pend = appRow('직-대기', kstDate(2026, 11, 23, 11, 12), '이레고시원(16861)', 'https://gobang.kr/place/16861', '신청완료', 150000);
  pend[3] = '010-2571-7590';
  const env = env3([pend], []);
  const r = env.plain(env.ctx.submitForm({ templateType: '직A', name: '이레고시원(16861)', phone: '',
    placeUrl: 'https://gobang.kr/place/16861', keyword1: '신갈동고시원', description: 'x', skipReceipt: true }));
  assert.strictEqual(r.success, true);
  const req = env.plain(env.sheet('신청 내역').rows)[2];
  assert.deepStrictEqual([req[3], req[12]], ['010-2571-7590', '직A']);
  const done = env.plain(env.sheet('완료 내역').rows)[1];
  assert.strictEqual(done[2], '010-2571-7590');
});

test('submitForm(사장님 폼): 폼에 적은 번호가 우선이다', () => {
  const pend = appRow('직-대기', kstDate(2026, 11, 23, 11, 12), '이레고시원(16861)', 'https://gobang.kr/place/16861', '신청완료', 150000);
  pend[3] = '010-2571-7590';
  const env = env3([pend], []);
  env.plain(env.ctx.submitForm({ templateType: '직B', name: '김원장', phone: '010-1111-2222',
    placeUrl: 'https://gobang.kr/place/16861', keyword1: '신갈동고시원', description: 'x', skipReceipt: true }));
  assert.strictEqual(env.plain(env.sheet('신청 내역').rows)[2][3], '010-1111-2222');
});

// ── 2. 공지 ──
test('공지: 현황을 열면 2행 공지를 [상태] 설명 5줄 + 작성 타입 줄로 한 번만 바꾸고, 네모는 실제 줄 색이다', () => {
  const env = env3([], []);
  env.plain(env.ctx.listStatus('tok'));
  const rt = env.richText['신청 내역!2:1'];
  assert.ok(rt, '공지를 안 씀');
  const lines = rt.text.split('\n');
  assert.strictEqual(lines.length, 7);
  assert.ok(lines[0].indexOf('[공지]') === 0);
  [['[결제대기]', '(흰색)'], ['[신청서대기]', '(연회색)'], ['[작성대기·고급형]', '(노랑)'], ['[작성대기·일반형]', '(연파랑)'],
    ['[작성완료]', '(주황)']].forEach(([tag, color], i) => {
    assert.strictEqual(lines[i + 1].indexOf(tag), 2, tag);
    assert.ok(lines[i + 1].endsWith(color), color);
  });
  assert.ok(lines[6].indexOf('[작성 타입]') === 0 && lines[6].indexOf('설명형') > 0 && lines[6].indexOf('후기형') > 0);
  const bold = rt.styles.filter((x) => x.st.bold).map((x) => rt.text.slice(x.a, x.z));
  assert.deepStrictEqual(bold, ['[공지]', '[작성 타입]']);
  const colors = rt.styles.filter((x) => x.st.color).map((x) => x.st.color.toLowerCase());
  assert.deepStrictEqual(colors, ['#999999', '#efefef', '#ffe599', '#cfe2f3', '#ff9900']);
  rt.styles.filter((x) => x.st.color).forEach((x) => {
    assert.strictEqual(x.z - x.a, 1);
    assert.ok('■□'.indexOf(rt.text[x.a]) >= 0, '네모 자리가 아님: ' + rt.text[x.a]);
  });
  const before = env.writes.length;
  env.plain(env.ctx.listStatus('tok'));
  assert.strictEqual(env.writes.filter((w) => w.indexOf('setRichTextValue') === 0).length, 1);
  assert.ok(env.writes.length >= before);
});

test('공지: 2행이 공지가 아니면 건드리지 않는다', () => {
  const env = makeEnv({ sheets: { '신청 내역': [APPLY_HEADER, premRow()], '완료 내역': [DONE_HEADER], '설정': settings } });
  env.plain(env.ctx.listStatus('tok'));
  assert.deepStrictEqual(env.richText, {});
});

// ── 15만원 시트 스크립트: 시트에서 직접 "발송하기" ──
function load15(sheets) {
  const env = makeEnv({ sheets });
  const ctx = vm.createContext({ SpreadsheetApp: env.ctx.SpreadsheetApp, PropertiesService: env.ctx.PropertiesService });
  vm.runInContext(fs.readFileSync(path.join(ROOT, '../15만원-여름특가/gas-code/Code.gs'), 'utf8'), ctx);
  return { env, ctx };
}
test('15만원 highlightRequestRow_: URL이 다르면 신청자+번호로 찾아 칠한다', () => {
  const { env, ctx } = load15({ '신청 내역': [APPLY_HEADER, [NOTICE], premRow()] });
  ctx.highlightRequestRow_(env.ss, NAME, PHONE, 'https://gobang.kr/place/90104');
  assert.strictEqual(env.bg['신청 내역'][3], '#ff9900');
});
test('15만원 highlightRequestRow_: 같은 URL이 여러 줄이면 맨 아래(최근) 줄을 칠한다', () => {
  const a = appRow('A', kstDate(2026, 5, 7, 0, 0), '김원장', 'https://gobang.kr/place/7776');
  const b = appRow('A', kstDate(2026, 11, 7, 0, 0), '김원장', 'https://gobang.kr/place/7776');
  const { env, ctx } = load15({ '신청 내역': [APPLY_HEADER, [NOTICE], a, b] });
  ctx.highlightRequestRow_(env.ss, '김원장', '', 'https://gobang.kr/place/7776');
  assert.deepStrictEqual(env.bg['신청 내역'], { 4: '#ff9900' });
});

console.log('\n' + pass + ' passed, ' + failures.length + ' failed');
if (failures.length) process.exit(1);
