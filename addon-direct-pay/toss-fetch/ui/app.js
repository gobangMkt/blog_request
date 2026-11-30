// 토스 받기 화면: 상태를 그리고 버튼을 PC 프로그램(server.mjs)에 보낸다.
const $ = (id) => document.getElementById(id);
let pollTimer = null;

const pad = (n) => String(n).padStart(2, '0');
function when(ms) {
  const d = new Date(ms);
  return `${pad(d.getMonth() + 1)}.${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function chip(el, tone, text) {
  el.className = 'chip ' + tone;
  el.textContent = text;
}

/** 로그인 줄: 배지 · 설명 · 버튼 노출을 상태 하나로 정한다. */
function loginView(s) {
  if (s.busy === 'login') return { tone: 'mine', label: '로그인 창 열림', text: '열린 크롬 창에서 토스에 로그인하세요. 확인되면 창이 저절로 닫힙니다.' };
  if (s.busy === 'check' || !s.login) return { tone: 'wait', label: '확인 중', text: '저장한 로그인으로 토스 주문내역이 열리는지 보는 중입니다.' };
  if (s.login.ok) return { tone: 'ok', label: '됨', text: '', meta: when(s.login.checkedAt) + ' 확인' };
  const why = s.login.loginError
    ? s.login.loginError
    : s.login.reason === 'expired'
      ? '토스 로그인이 풀렸습니다. [토스 로그인]을 눌러 다시 로그인하세요.'
      : s.login.reason;
  return { tone: 'bad', label: '풀림', text: why, meta: when(s.login.checkedAt) + ' 확인', bad: true };
}

function setText(el, text, meta, bad) {
  el.textContent = text || '';
  el.classList.toggle('bad', !!bad);
  if (meta) {
    const m = document.createElement('span');
    m.className = 'meta';
    m.textContent = meta;
    el.appendChild(m);
  }
}

function render(s) {
  $('gate').hidden = s.hasToken;
  $('main').hidden = !s.hasToken;
  if (!s.hasToken) return;

  const lv = loginView(s);
  chip($('loginChip'), lv.tone, lv.label);
  setText($('loginText'), lv.text, lv.meta, lv.bad);
  const loggedIn = !!s.login?.ok && !s.busy;
  $('loginBtn').hidden = loggedIn;
  $('loginBtn').disabled = !!s.busy;

  if (s.busy === 'fetch') {
    chip($('lastChip'), 'mine', '받는 중');
    setText($('lastText'), '토스에서 엑셀을 받아 시트에 넣는 중입니다. 20~40초 걸립니다.');
  } else if (!s.last) {
    chip($('lastChip'), 'wait', '없음');
    setText($('lastText'), '');
  } else if (s.last.ok) {
    chip($('lastChip'), 'ok', '완료');
    setText($('lastText'), s.last.text, when(s.last.at));
  } else {
    chip($('lastChip'), 'bad', '실패');
    setText($('lastText'), s.last.text, when(s.last.at), true);
  }

  $('fetchBtn').disabled = !!s.busy || s.login?.ok === false;
  $('fetchBtn').textContent = s.busy === 'fetch' ? '받는 중…' : '받기';
  schedule(s.busy ? 2000 : 30000);
}

function schedule(ms) {
  clearTimeout(pollTimer);
  pollTimer = setTimeout(refresh, ms);
}

async function refresh() {
  try {
    const r = await fetch('/api/status');
    render(await r.json());
  } catch {
    chip($('loginChip'), 'bad', '꺼짐');
    setText($('loginText'), '토스 받기 프로그램이 꺼졌습니다. 「토스 받기 시작 3170.bat」을 다시 실행하세요.', '', true);
    $('fetchBtn').disabled = true;
    $('loginBtn').disabled = true;
    schedule(5000);
  }
}

async function post(path, body) {
  const r = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body || {}),
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || '요청이 실패했습니다.');
  return data;
}

$('gate').addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = e.submitter;
  btn.disabled = true;
  $('gateErr').hidden = true;
  try {
    render(await post('/api/token', { token: $('token').value }));
  } catch (err) {
    $('gateErr').textContent = err.message;
    $('gateErr').hidden = false;
  } finally {
    btn.disabled = false;
  }
});

for (const [id, path] of [['loginBtn', '/api/login'], ['fetchBtn', '/api/fetch']]) {
  $(id).addEventListener('click', async () => {
    $(id).disabled = true;
    try {
      render(await post(path));
    } catch {
      refresh(); // 409(다른 작업 중)·400(코드 없음)은 상태를 다시 그리면 화면에 그대로 보인다
    }
  });
}

refresh();
