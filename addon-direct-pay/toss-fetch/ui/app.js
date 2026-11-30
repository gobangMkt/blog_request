// 토스 받기 화면: 상태를 그리고 버튼을 PC 프로그램(server.mjs)에 보낸다.
const $ = (id) => document.getElementById(id);
let pollTimer = null;

const pad = (n) => String(n).padStart(2, '0');
function when(ms) {
  const d = new Date(ms);
  return `${pad(d.getMonth() + 1)}.${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
// 시트 값 '2026-11-29 16:43' → '11.29 16:43'
const short = (s) => {
  const m = String(s || '').match(/\d{4}-(\d{2})-(\d{2})\s+(\d{2}:\d{2})/);
  return m ? `${m[1]}.${m[2]} ${m[3]}` : String(s || '');
};
const won = (v) => {
  const n = Number(String(v || '').replace(/[^\d]/g, ''));
  return n ? n.toLocaleString('ko-KR') + '원' : '-';
};

function chip(el, tone, text) {
  el.className = 'chip ' + tone;
  el.textContent = text;
}

/** 로그인 줄: 배지 · 설명 · 버튼 노출을 상태 하나로 정한다. */
function loginView(s) {
  if (s.busy === 'login') return { tone: 'mine', label: '로그인 창 열림', text: '열린 크롬 창에서 토스에 로그인하세요. 확인되면 창이 저절로 닫힙니다.' };
  if (s.busy === 'check' || !s.login) return { tone: 'wait', label: '확인 중', text: '' };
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

/**
 * 받기 결과를 건수 · 목록으로 나눈다. 시트가 나눈 값(detail)을 주면 그대로 쓰고,
 * 옛 시트 스크립트처럼 문구만 주면 문구에서 건수만 읽는다(목록은 없음).
 */
function resultOf(last) {
  if (last.detail) return last.detail;
  const t = String(last.text || '');
  const num = (re) => Number((t.match(re) || [])[1] || 0);
  return {
    blog: null,
    blogCount: num(/블로그 (\d+)건/),
    added: num(/신규 (\d+)/),
    updated: num(/갱신 (\d+)/),
    otherCount: num(/블로그 외 (\d+)건/),
    others: null,
  };
}

function span(cls, text) {
  const el = document.createElement('span');
  if (cls) el.className = cls;
  el.textContent = text;
  return el;
}

const SHEET_URL = 'https://docs.google.com/spreadsheets/d/1lgAsrtoeqv1-g3Nh3D21zTyuGLdAZuP5jSXxftlIxh0/edit';

/** 이 결제가 부가상품 페이지에서 어떻게 보이는지 한 칸으로: 바뀜(파랑 칩 + 지점) · 이미 있음 · 없음 */
function pageCell(pg, isNew) {
  const cell = document.createElement('span');
  cell.className = 'c-page';
  if (!pg) {
    cell.append(span('pl dim', '-'));
    return cell;
  }
  if (pg.effect === 'paid') {
    const c = span('', '');
    chip(c, isNew ? 'new' : 'ok', isNew ? '결제 완료로 바뀜' : '결제 완료로 보임');
    const l = span('pl', pg.label);
    l.title = pg.label;
    cell.append(c, l);
  } else if (pg.effect === 'exists') {
    const t = `이미 있음 · ${pg.label}(${pg.state})`;
    const l = span('pl', t);
    l.title = t;
    cell.append(l);
  } else {
    cell.append(span('pl dim', '같은 연락처 건 없음'));
  }
  return cell;
}

/** 이번 받기로 바뀐 것 한 줄: 새 줄·페이지 변화가 있으면 그것만, 없으면 왜 없는지 */
function verdictOf(blogCount, added, pageChanged) {
  const changes = [];
  if (added) changes.push(`시트에 새 결제 ${added}건 추가`);
  if (pageChanged) changes.push(`부가상품 페이지 ${pageChanged}건 결제 완료로 바뀜`);
  if (changes.length) return changes.join(' · ');
  if (!blogCount) return '바뀐 것 없음. 기간 안에 블로그 결제가 없습니다.';
  return `바뀐 것 없음. 블로그 결제 ${blogCount}건이 모두 이미 시트에 있던 건입니다.`;
}

function renderResult(s) {
  const last = s.last;
  const busy = s.busy === 'fetch';
  $('result').hidden = !last && !busy;
  if (!last && !busy) return;

  if (busy) {
    chip($('lastChip'), 'mine', '받는 중');
    $('lastMeta').textContent = '20~40초 걸려요';
    return; // 받는 동안은 지난 결과를 그대로 둔다
  }
  const days = last.days ? ` · 최근 ${last.days}일` : '';
  $('lastMeta').textContent = when(last.at) + days;
  $('lastErr').hidden = last.ok;
  $('lastBody').hidden = !last.ok;
  if (!last.ok) {
    chip($('lastChip'), 'bad', '실패');
    $('lastErr').textContent = last.text;
    return;
  }
  chip($('lastChip'), 'ok', '완료');

  const r = resultOf(last);
  const blogCount = r.blog ? r.blog.length : r.blogCount;
  const pageKnown = typeof r.pageChanged === 'number';
  // 지난 받기 때 넣은 결제도 매번 다시 짝지어지므로, 이번에 새로 바뀐 건 = 새 줄 중 짝지어진 것
  const newPaid = (r.blog || []).filter((o) => o.isNew && o.page && o.page.effect === 'paid').length;
  $('verdict').textContent = verdictOf(blogCount, r.added, newPaid);
  $('kAll').textContent = (blogCount + r.otherCount) + '건';
  $('kAllSub').textContent = `블로그 ${blogCount}건 · 블로그 아님 ${r.otherCount}건(안 넣음)`;
  $('kSheet').textContent = `새 줄 ${r.added}개`;
  $('kSheetSub').textContent = r.updated
    ? `이미 있던 ${r.updated}건은 새 줄 없이 최신 값으로 덮어씀`
    : '이미 있던 결제 없음';
  $('kPage').textContent = pageKnown ? `이번에 결제 완료로 바뀜 ${newPaid}건` : '아직 못 셈';
  $('kPageSub').textContent = pageKnown
    ? `받은 블로그 결제 중 결제 완료로 보이는 건 모두 ${r.pageChanged}건`
    : '시트 스크립트 배포 뒤 다음 받기부터 보임';
  $('kPage').classList.toggle('dim', !pageKnown);
  if (r.tabGid !== undefined) $('tabLink').href = SHEET_URL + '#gid=' + r.tabGid;

  $('blogSec').hidden = !(r.blog && r.blog.length);
  if (r.blog && r.blog.length) {
    $('blogH').textContent = `블로그 결제 ${r.blog.length}건, 결제마다 어디에 어떻게 들어갔나`;
    $('blogList').replaceChildren(...r.blog.map((o) => {
      const row = document.createElement('div');
      row.className = 'tr';
      const prod = o.option ? `${o.product} · ${o.option}` : o.product;
      const p = span('c-prod', prod);
      p.title = prod;
      const c = span('', '');
      chip(c, o.isNew ? 'new' : 'wait', o.isNew ? '새 줄 추가' : '이미 있음');
      const st = document.createElement('span');
      st.className = 'c-st';
      st.appendChild(c);
      row.append(span('c-at', short(o.at)), span('c-who', o.buyer || '-'), p, span('num', won(o.amount)), st, pageCell(o.page, o.isNew));
      return row;
    }));
  }

  // 묶음별 건수는 시트가 나눠 줄 때만(옛 문구에선 위 숫자 카드가 이미 건수를 말한다)
  const groups = r.others || [];
  $('otherSec').hidden = !groups.length;
  if (groups.length) {
    $('otherH').textContent = `블로그 아님, 시트에 안 넣은 주문 ${r.otherCount}건`;
    $('otherList').replaceChildren(...groups.map((g) => {
      const row = document.createElement('div');
      row.className = 'sumrow';
      row.append(span('sum-name', g.name), span('sum-n', g.count + '건'));
      return row;
    }));
  }
}

function render(s) {
  $('gate').hidden = s.hasToken;
  $('main').hidden = !s.hasToken;
  if (!s.hasToken) {
    $('result').hidden = true;
    return;
  }

  const lv = loginView(s);
  chip($('loginChip'), lv.tone, lv.label);
  setText($('loginText'), lv.text, lv.meta, lv.bad);
  const loggedIn = !!s.login?.ok && !s.busy;
  $('loginBtn').hidden = loggedIn;
  $('loginBtn').disabled = !!s.busy;

  renderResult(s);

  $('fetchBtn').disabled = !!s.busy || s.login?.ok === false;
  $('fetchBtn').textContent = s.busy === 'fetch'
    ? '받는 중…'
    : s.login?.ok === false ? '토스 로그인을 먼저 해 주세요' : '받기';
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
    setText($('loginText'), '토스 받기 프로그램이 꺼졌습니다. "시작 3170.bat"을 다시 실행하세요.', '', true);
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
