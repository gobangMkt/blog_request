import test from 'node:test';
import assert from 'node:assert';
import { canSnapshot, looksLoggedIn, modalVerdict, restorableCookies, dueForDownload } from './session.mjs';

test('로그인 화면 탭이 있으면 저장 안 함', () => {
  assert.equal(canSnapshot(['https://dashboard.tosspayments.com/x', 'https://auth.tosspayments.com/signin']), false);
  assert.equal(looksLoggedIn(['https://dashboard.tosspayments.com/linkpay-service/a']), true);
});

test('팝업: 목적이 채워진 예상 모양일 때만 누름', () => {
  const ok = { purposeLabelVisible: true, textareaCount: 1, purposeValue: '정산', confirmButtonCount: 1 };
  assert.deepEqual(modalVerdict(ok), { click: true });
  assert.equal(modalVerdict({ ...ok, purposeValue: ' ' }).click, false);
  assert.equal(modalVerdict({ ...ok, confirmButtonCount: 2 }).click, false);
});

test('세션 쿠키는 7일 만료를 붙여 복원, 만료 쿠키는 버림', () => {
  const now = 1_000_000;
  const saved = { savedAt: now * 1000, cookies: [
    { name: 'SESSION', domain: '.tosspayments.com', path: '/', expires: -1 },
    { name: 'old', domain: '.tosspayments.com', path: '/', expires: now - 1 },
  ], storage: {} };
  const out = restorableCookies(saved, now);
  assert.equal(out.length, 1);
  assert.equal(out[0].expires, now + 7 * 24 * 3600);
});

test('받을 차례: 08~22시, 60분 간격', () => {
  const h = 3600 * 1000;
  assert.equal(dueForDownload(7, 0, 10 * h), false);
  assert.equal(dueForDownload(22, 0, 10 * h), false);
  assert.equal(dueForDownload(9, 10 * h - 30 * 60 * 1000, 10 * h), false);
  assert.equal(dueForDownload(9, 9 * h, 10 * h), true);
});
