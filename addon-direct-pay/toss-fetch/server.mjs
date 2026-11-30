// 토스 받기 PC 화면: http://localhost:3170 (이 PC 안에서만 열린다).
// 화면이 버튼으로 부르는 것: 접근 코드 저장, 토스 로그인 창, 로그인 확인, 받기.
// 켜 두는 동안 20분마다 로그인 확인을 돌려 토스 로그인이 풀리지 않게 한다(보기만, 누르지 않음).
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkLogin, fetchOnce, LoginRequired, log, loginWindow, readJson, savedToken, saveToken } from './fetch.mjs';

const PORT = 3170;
const HERE = path.dirname(fileURLToPath(import.meta.url));
const UI_DIR = path.join(HERE, 'ui');
const STATE_FILE = path.join(HERE, 'data', 'state.json');
const KEEPALIVE_MS = 20 * 60 * 1000;
// 받는 기간: 처음(성공 기록 없음)은 지난 결제까지 채우려고 90일, 그다음부터는 31일. 주문번호로 합쳐서 겹쳐도 중복이 안 생긴다.
const FIRST_DAYS = 90;
const NEXT_DAYS = 31;
const ALLOWED_HOSTS = new Set([`localhost:${PORT}`, `127.0.0.1:${PORT}`]);

const state = { login: null, last: null, ...(readJson(STATE_FILE) ?? {}) };
let busy = null;

function save() {
  fs.mkdirSync(path.dirname(STATE_FILE), { recursive: true });
  fs.writeFileSync(STATE_FILE, JSON.stringify({ login: state.login, last: state.last }));
}

function setLogin(ok, reason) {
  state.login = { ok, checkedAt: Date.now(), reason: reason || '' };
  save();
}

/** 한 번에 하나만: 크롬 프로필을 같이 쓰므로 확인·로그인·받기가 겹치면 안 된다. */
async function job(name, fn) {
  if (busy) return false;
  busy = name;
  try {
    await fn();
  } finally {
    busy = null;
  }
  return true;
}

async function runCheck() {
  try {
    await checkLogin();
    setLogin(true);
  } catch (e) {
    setLogin(false, e instanceof LoginRequired ? 'expired' : e.message);
  }
}

async function runFetch() {
  try {
    const days = state.last?.ok ? NEXT_DAYS : FIRST_DAYS;
    const { text, detail } = await fetchOnce(days);
    state.last = { at: Date.now(), ok: true, text, detail, days };
    setLogin(true);
  } catch (e) {
    if (e instanceof LoginRequired) setLogin(false, 'expired');
    state.last = { at: Date.now(), ok: false, text: e.message };
    log('실패 · ' + e.message);
  }
  save();
}

async function runLogin() {
  try {
    await loginWindow();
    setLogin(true);
  } catch (e) {
    log('로그인 실패 · ' + e.message);
    state.login = { ...(state.login ?? { ok: false }), loginError: e.message };
    save();
  }
}

const status = () => ({ hasToken: !!savedToken(), busy, login: state.login, last: state.last });

function send(res, code, body, type = 'application/json; charset=utf-8') {
  res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
}

const readBody = (req) =>
  new Promise((resolve) => {
    let d = '';
    req.on('data', (c) => {
      d += c;
      if (d.length > 10_000) req.destroy();
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(d || '{}'));
      } catch {
        resolve({});
      }
    });
  });

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8' };

const server = http.createServer(async (req, res) => {
  // 다른 사이트가 이 PC의 화면을 몰래 부르지 못하게: 주소와 출처가 이 화면일 때만 받는다.
  if (!ALLOWED_HOSTS.has(req.headers.host || '')) return send(res, 403, { error: 'host' });
  const origin = req.headers.origin;
  if (req.method === 'POST' && origin && !ALLOWED_HOSTS.has(origin.replace(/^https?:\/\//, ''))) {
    return send(res, 403, { error: 'origin' });
  }
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (req.method === 'GET' && url.pathname === '/api/status') return send(res, 200, status());

  if (req.method === 'POST' && url.pathname === '/api/token') {
    const { token } = await readBody(req);
    const ok = await saveToken(token).catch(() => false);
    return send(res, ok ? 200 : 400, ok ? status() : { error: '접근 코드가 맞지 않습니다.' });
  }

  if (req.method === 'POST' && url.pathname === '/api/login') {
    if (busy) return send(res, 409, { error: '다른 작업 중입니다.' });
    void job('login', runLogin);
    return send(res, 200, status());
  }

  if (req.method === 'POST' && url.pathname === '/api/check') {
    if (busy) return send(res, 409, { error: '다른 작업 중입니다.' });
    void job('check', runCheck);
    return send(res, 200, status());
  }

  if (req.method === 'POST' && url.pathname === '/api/fetch') {
    if (!savedToken()) return send(res, 400, { error: '접근 코드를 먼저 넣어 주세요.' });
    if (busy) return send(res, 409, { error: '다른 작업 중입니다.' });
    void job('fetch', runFetch);
    return send(res, 200, status());
  }

  if (req.method === 'GET') {
    const rel = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
    const file = path.join(UI_DIR, rel);
    if (!file.startsWith(UI_DIR + path.sep) || !fs.existsSync(file)) return send(res, 404, 'not found', 'text/plain');
    return send(res, 200, fs.readFileSync(file), TYPES[path.extname(file)] || 'application/octet-stream');
  }
  send(res, 405, { error: 'method' });
});

server.on('error', (e) => {
  if (e.code === 'EADDRINUSE') console.log(`이미 켜져 있습니다. 브라우저에서 http://localhost:${PORT} 를 여세요.`);
  else console.log(e.message);
  process.exit(1);
});

server.listen(PORT, '127.0.0.1', () => {
  log(`토스 받기 화면 켜짐 · http://localhost:${PORT} (이 창을 닫으면 꺼짐)`);
  void job('check', runCheck);
  setInterval(() => void job('check', runCheck), KEEPALIVE_MS);
});
