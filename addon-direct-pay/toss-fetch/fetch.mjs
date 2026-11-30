// 블로그 부가상품 토스 받기: 토스 상점관리자 링크페이 주문내역 엑셀을 받아 블로그 시트(GAS)에 보낸다.
// 화면(server.mjs)이 부르는 동작 모음. 누르는 것은 「엑셀 다운로드」와 활용 목적 팝업의 「다운로드」 두 개뿐이다.
// 비밀번호는 저장하지 않는다.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import {
  canSnapshot,
  keepSessionMarks,
  looksLoggedIn,
  modalVerdict,
  ordersUrl,
  restorableCookies,
  restorableStorage,
  tossCookiesOnly,
} from './session.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PROFILE_DIR = path.join(HERE, '.toss-profile');
const DATA_DIR = path.join(HERE, 'data');
const SESSION_FILE = path.join(DATA_DIR, 'toss-session.json');
const CONFIG_FILE = path.join(DATA_DIR, 'config.json');
const LOG_FILE = path.join(DATA_DIR, 'log.txt');
const DASHBOARD_URL = 'https://dashboard.tosspayments.com';
const ORDERS_URL = 'https://dashboard.tosspayments.com/linkpay-service/tm/12413/shop/link_Usarjhqkt/orders';
const GAS_URL =
  'https://script.google.com/macros/s/AKfycbysJEvbkNX8PU7C5zcdfGqtw5xbfejQmDOIONr9PwssxwPyv2-HIQPI6uZtV2AChYS7/exec';
const kstNow = () => new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Seoul' });

export function log(msg) {
  const line = `${kstNow()}  ${msg}`;
  console.log(line);
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.appendFileSync(LOG_FILE, line + '\n');
}

export const readJson = (f) => {
  try {
    return JSON.parse(fs.readFileSync(f, 'utf8'));
  } catch {
    return null;
  }
};

async function postGas(body) {
  const res = await fetch(GAS_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain' },
    body: JSON.stringify(body),
    redirect: 'follow',
  });
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    throw new Error('블로그 시트 응답을 읽지 못했습니다: ' + text.slice(0, 120));
  }
}

export class LoginRequired extends Error {}

async function launch(headed) {
  return chromium.launchPersistentContext(PROFILE_DIR, {
    channel: 'chrome',
    headless: !headed,
    acceptDownloads: true,
    viewport: headed ? null : { width: 1440, height: 900 },
    locale: 'ko-KR',
  });
}

async function snapshotSession(ctx) {
  const pages = ctx.pages().filter((p) => !p.isClosed());
  if (!canSnapshot(pages.map((p) => p.url()))) return;
  const cookies = keepSessionMarks(tossCookiesOnly(await ctx.cookies()), readJson(SESSION_FILE));
  const storage = {};
  for (const p of pages) {
    let origin;
    try {
      const u = new URL(p.url());
      if (!/tosspayments\.com$/.test(u.hostname)) continue;
      origin = u.origin;
    } catch {
      continue;
    }
    const dump = await p
      .evaluate(() => {
        const toObj = (s) => Object.fromEntries(Array.from({ length: s.length }, (_, i) => [s.key(i), s.getItem(s.key(i))]));
        return { local: toObj(localStorage), session: toObj(sessionStorage) };
      })
      .catch(() => null);
    if (dump) storage[origin] = dump;
  }
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(SESSION_FILE, JSON.stringify({ savedAt: Date.now(), cookies, storage }), { mode: 0o600 });
}

async function restoreSession(ctx) {
  const saved = readJson(SESSION_FILE);
  const cookies = restorableCookies(saved, Date.now() / 1000);
  if (cookies.length) await ctx.addCookies(cookies).catch(() => {});
  const storage = restorableStorage(saved);
  if (Object.keys(storage).length) {
    await ctx.addInitScript((data) => {
      try {
        const e = data[location.origin];
        if (!e) return;
        for (const [k, v] of Object.entries(e.local)) if (localStorage.getItem(k) === null) localStorage.setItem(k, v);
        for (const [k, v] of Object.entries(e.session)) if (sessionStorage.getItem(k) === null) sessionStorage.setItem(k, v);
      } catch {
        /* 저장소를 못 쓰는 화면은 건너뜀 */
      }
    }, storage);
  }
}

const onOrdersPage = (page) => {
  try {
    return new URL(page.url()).pathname.includes('/linkpay-service/');
  } catch {
    return false;
  }
};

/** 주문내역을 열고 「엑셀 다운로드」 버튼이 뜰 때까지 기다린다(누르지 않음). 로그인 화면으로 밀리면 LoginRequired. */
async function openOrdersPage(page, url = ORDERS_URL) {
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
  const button = page.getByText('엑셀 다운로드', { exact: true });
  const ready = button
    .first()
    .waitFor({ timeout: 20000 })
    .then(
      () => 'ready',
      () => 'timeout',
    );
  const left = page
    .waitForURL((u) => !u.pathname.includes('/linkpay-service/'), { timeout: 20000 })
    .then(
      () => 'left',
      () => 'stay',
    );
  const first = await Promise.race([ready, left.then((r) => (r === 'left' ? r : ready))]);
  if (first === 'left' || !onOrdersPage(page)) throw new LoginRequired('토스 로그인이 풀렸습니다. [토스 로그인]으로 다시 로그인해 주세요.');
  if (first === 'timeout') throw new Error('주문내역에서 「엑셀 다운로드」 버튼이 안 보였습니다. 토스 화면이 바뀌었는지 확인이 필요합니다.');
  return button;
}

async function downloadExcel(days) {
  const ctx = await launch(false);
  let page;
  try {
    await restoreSession(ctx);
    page = ctx.pages()[0] ?? (await ctx.newPage());
    const button = await openOrdersPage(page, ordersUrl(ORDERS_URL, Date.now(), days));
    await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
    const n = await button.count();
    if (n !== 1) throw new Error(`「엑셀 다운로드」 버튼이 ${n}개라 누르지 않았습니다.`);
    await button.click();
    await page.getByText('활용 목적').first().waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
    const confirm = page.getByText('다운로드', { exact: true });
    const verdict = modalVerdict({
      purposeLabelVisible: await page.getByText('활용 목적').first().isVisible().catch(() => false),
      textareaCount: await page.locator('textarea').count(),
      purposeValue: await page.locator('textarea').first().inputValue().catch(() => ''),
      confirmButtonCount: await confirm.count(),
    });
    if (!verdict.click) throw new Error(`다운로드 팝업을 누르지 않고 멈췄습니다: ${verdict.reason}`);
    const [download] = await Promise.all([page.waitForEvent('download', { timeout: 30000 }), confirm.click()]);
    const name = download.suggestedFilename();
    const file = path.join(DATA_DIR, 'last-orders.xlsx');
    await download.saveAs(file);
    await snapshotSession(ctx).catch(() => {});
    return { name, file };
  } catch (e) {
    if (page && !page.isClosed()) await page.screenshot({ path: path.join(DATA_DIR, 'last-error.png') }).catch(() => {});
    throw e;
  } finally {
    await ctx.close().catch(() => {});
  }
}

export const savedToken = () => readJson(CONFIG_FILE)?.token || '';

/** 블로그 페이지 접근 코드를 시트에 확인하고 맞으면 저장한다. */
export async function saveToken(token) {
  const t = String(token || '').trim();
  if (!t) return false;
  const r = await postGas({ action: 'checkToken', token: t });
  if (!r.success) return false;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(CONFIG_FILE, JSON.stringify({ token: t }), { mode: 0o600 });
  return true;
}

/** 지금 받기: 최근 days일 엑셀을 받아 블로그 시트에 넣고, 시트가 돌려준 결과(문구 + 나눈 값)를 돌려준다. */
export async function fetchOnce(days) {
  const token = savedToken();
  if (!token) throw new Error('접근 코드가 없습니다.');
  const { name, file } = await downloadExcel(days);
  const r = await postGas({
    action: 'importTossXlsx',
    token,
    fileName: name,
    base64: fs.readFileSync(file).toString('base64'),
  });
  if (!r.success) throw new Error('블로그 시트가 받지 못했습니다: ' + (r.message || r.reason || r.error || '알 수 없음'));
  log('받기 완료 · ' + r.result);
  return { text: r.result, detail: r.detail || null };
}

/** 로그인 확인: 저장한 로그인으로 주문내역이 열리는지만 본다(누르지 않음). 열리면 로그인 유지도 된다. */
export async function checkLogin() {
  const ctx = await launch(false);
  try {
    await restoreSession(ctx);
    await openOrdersPage(ctx.pages()[0] ?? (await ctx.newPage()));
    await snapshotSession(ctx).catch(() => {});
  } finally {
    await ctx.close().catch(() => {});
  }
}

/** 크롬 창을 띄워 토미가 직접 로그인하게 하고, 주문내역이 열리면 저장하고 창을 닫는다. */
export async function loginWindow() {
  const ctx = await launch(true);
  try {
    const page = ctx.pages()[0] ?? (await ctx.newPage());
    await page.goto(DASHBOARD_URL);
    const deadline = Date.now() + 10 * 60 * 1000;
    for (;;) {
      await new Promise((r) => setTimeout(r, 3000));
      if (ctx.pages().length === 0) throw new Error('로그인 창이 닫혔습니다.');
      if (Date.now() > deadline) throw new Error('10분 안에 로그인이 확인되지 않았습니다.');
      await snapshotSession(ctx).catch(() => {});
      if (!looksLoggedIn(ctx.pages().map((p) => p.url()))) continue;
      const check = await ctx.newPage();
      try {
        await openOrdersPage(check);
        await snapshotSession(ctx);
        break;
      } catch {
        await check.close().catch(() => {});
      }
    }
    log('토스 로그인 저장 완료');
  } finally {
    await ctx.close().catch(() => {});
  }
}
