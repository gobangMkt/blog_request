// 블로그 부가상품 토스 받기: 토스 상점관리자 링크페이 주문내역 엑셀을 받아 블로그 시트(GAS)에 보낸다.
//   node fetch.mjs login  : 크롬 창에서 토스에 직접 로그인(한 번). 블로그 페이지 접근 코드도 이때 한 번 입력.
//   node fetch.mjs once   : 지금 한 번 받기
//   node fetch.mjs run    : 켜 두면 08~22시 1시간마다 받고, 그 사이 20분마다 로그인 유지 확인(보기만)
// 누르는 것은 「엑셀 다운로드」와 활용 목적 팝업의 「다운로드」 두 개뿐이다. 비밀번호는 저장하지 않는다.
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import {
  canSnapshot,
  dueForDownload,
  keepSessionMarks,
  looksLoggedIn,
  modalVerdict,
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
const KEEPALIVE_MS = 20 * 60 * 1000;

const kstNow = () => new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Seoul' });
const kstHour = () => Number(kstNow().split(' ')[1].split(':')[0]);

function log(msg) {
  const line = `${kstNow()}  ${msg}`;
  console.log(line);
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.appendFileSync(LOG_FILE, line + '\n');
}

const readJson = (f) => {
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

class LoginRequired extends Error {}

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
async function openOrdersPage(page) {
  await page.goto(ORDERS_URL, { waitUntil: 'domcontentloaded', timeout: 30000 });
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
  if (first === 'left' || !onOrdersPage(page)) throw new LoginRequired('토스 로그인이 풀렸습니다. 「토스 받기 로그인.bat」으로 다시 로그인해 주세요.');
  if (first === 'timeout') throw new Error('주문내역에서 「엑셀 다운로드」 버튼이 안 보였습니다. 토스 화면이 바뀌었는지 확인이 필요합니다.');
  return button;
}

async function downloadExcel() {
  const ctx = await launch(false);
  let page;
  try {
    await restoreSession(ctx);
    page = ctx.pages()[0] ?? (await ctx.newPage());
    const button = await openOrdersPage(page);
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

async function once() {
  const cfg = readJson(CONFIG_FILE);
  if (!cfg?.token) throw new Error('접근 코드가 없습니다. 「토스 받기 로그인.bat」을 먼저 실행해 주세요.');
  const { name, file } = await downloadExcel();
  const r = await postGas({
    action: 'importTossXlsx',
    token: cfg.token,
    fileName: name,
    base64: fs.readFileSync(file).toString('base64'),
  });
  if (!r.success) throw new Error('블로그 시트가 받지 못했습니다: ' + (r.message || r.reason || r.error || '알 수 없음'));
  log('받기 완료 · ' + r.result);
}

async function keepAlive() {
  const ctx = await launch(false);
  try {
    await restoreSession(ctx);
    await openOrdersPage(ctx.pages()[0] ?? (await ctx.newPage()));
    await snapshotSession(ctx).catch(() => {});
    return true;
  } finally {
    await ctx.close().catch(() => {});
  }
}

async function login() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const cfg = readJson(CONFIG_FILE) ?? {};
  for (;;) {
    const hint = cfg.token ? ' (엔터 = 저장된 코드 그대로)' : '';
    const t = (await rl.question(`블로그 부가상품 페이지 접근 코드${hint}: `)).trim() || cfg.token;
    if (!t) continue;
    const r = await postGas({ action: 'checkToken', token: t }).catch((e) => ({ error: e.message }));
    if (r.success) {
      cfg.token = t;
      fs.mkdirSync(DATA_DIR, { recursive: true });
      fs.writeFileSync(CONFIG_FILE, JSON.stringify(cfg), { mode: 0o600 });
      break;
    }
    console.log('접근 코드가 맞지 않습니다. 다시 입력해 주세요.');
  }
  rl.close();

  console.log('\n크롬 창이 열리면 토스페이먼츠에 로그인해 주세요. 로그인이 확인되면 창이 저절로 닫힙니다.');
  const ctx = await launch(true);
  const page = ctx.pages()[0] ?? (await ctx.newPage());
  await page.goto(DASHBOARD_URL);
  for (;;) {
    await new Promise((r) => setTimeout(r, 3000));
    if (ctx.pages().length === 0) throw new Error('로그인 창이 닫혔습니다. 다시 실행해 주세요.');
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
  await ctx.close().catch(() => {});
  log('토스 로그인 저장 완료');
  console.log('\n지금 한 번 받아 블로그 시트에 넣어 봅니다...');
  await once();
}

async function run() {
  log('토스 받기 켜짐 (08~22시 1시간마다, 이 창을 닫으면 멈춤)');
  let lastDownload = 0;
  let lastKeep = Date.now();
  let warned = false;
  for (;;) {
    const now = Date.now();
    try {
      if (dueForDownload(kstHour(), lastDownload, now)) {
        lastDownload = now;
        lastKeep = now;
        await once();
        warned = false;
      } else if (now - lastKeep >= KEEPALIVE_MS) {
        lastKeep = now;
        await keepAlive();
        warned = false;
      }
    } catch (e) {
      if (!(e instanceof LoginRequired) || !warned) log('실패 · ' + e.message);
      if (e instanceof LoginRequired) warned = true;
    }
    await new Promise((r) => setTimeout(r, 30 * 1000));
  }
}

const cmd = process.argv[2] || 'run';
const jobs = { login, once, run };
if (!jobs[cmd]) {
  console.log('사용법: node fetch.mjs login | once | run');
  process.exit(1);
}
jobs[cmd]().catch((e) => {
  log('실패 · ' + e.message);
  process.exitCode = 1;
});
