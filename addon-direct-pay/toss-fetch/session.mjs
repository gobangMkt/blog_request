// 토스 로그인 세션 저장·복원과 다운로드 팝업 판정(브라우저 호출 없는 순수 로직).
// 토스 대시보드 로그인은 세션 쿠키·세션 저장소에만 있어 크롬을 닫으면 사라진다.
// 그래서 쿠키·저장소를 data/toss-session.json(git 제외)에 남겼다가 다음 실행 때 되살린다.

export const SESSION_TTL_SEC = 7 * 24 * 3600;

const isTossHost = (host) => /(^|\.)(tosspayments\.com|toss\.im)$/.test(host);
const isTossPaymentsHost = (host) => /(^|\.)tosspayments\.com$/.test(host);

function parseUrls(urls) {
  return urls
    .map((u) => {
      try {
        return new URL(u);
      } catch {
        return null;
      }
    })
    .filter(Boolean);
}

/** 저장해도 되는 순간: 토스페이먼츠 화면이 있고 로그인 화면(/signin) 탭은 없을 때만. */
export function canSnapshot(urls) {
  const parsed = parseUrls(urls);
  if (!parsed.some((u) => isTossPaymentsHost(u.hostname))) return false;
  return !parsed.some((u) => u.pathname.includes('/signin'));
}

/** 로그인을 마친 모양: 저장해도 되는 순간이면서 대시보드 탭이 있을 때. */
export function looksLoggedIn(urls) {
  if (!canSnapshot(urls)) return false;
  return parseUrls(urls).some((u) => u.hostname === 'dashboard.tosspayments.com');
}

/** 이전 파일에서 세션 쿠키였던 것은 다시 세션 쿠키(-1)로 저장해 복원 때마다 만료를 새로 잡는다. */
export function keepSessionMarks(cookies, prev) {
  if (!prev) return cookies;
  const key = (c) => `${c.domain}|${c.path}|${c.name}`;
  const wasSession = new Set(prev.cookies.filter((c) => c.expires <= 0).map(key));
  return cookies.map((c) => (wasSession.has(key(c)) ? { ...c, expires: -1 } : c));
}

export function tossCookiesOnly(cookies) {
  return cookies.filter((c) => isTossHost(c.domain.replace(/^\./, '')));
}

/** 세션 쿠키는 만료를 now+TTL로 붙여 되살리고, 이미 만료된 쿠키와 TTL 지난 파일은 버린다. */
export function restorableCookies(saved, nowSec) {
  if (!saved || nowSec - saved.savedAt / 1000 > SESSION_TTL_SEC) return [];
  return saved.cookies
    .filter((c) => c.expires <= 0 || c.expires > nowSec)
    .map((c) => (c.expires <= 0 ? { ...c, expires: Math.floor(nowSec) + SESSION_TTL_SEC } : c));
}

export function restorableStorage(saved) {
  const out = {};
  if (!saved) return out;
  for (const [origin, v] of Object.entries(saved.storage ?? {})) {
    if (Object.keys(v.local ?? {}).length || Object.keys(v.session ?? {}).length) out[origin] = v;
  }
  return out;
}

/**
 * 「엑셀 다운로드」 뒤 뜨는 활용 목적 팝업을 눌러도 되는지.
 * 팝업이 예상 모양이고 목적이 이미 채워져 있을 때만 「다운로드」 하나를 누른다. 목적 문구는 직접 쓰지 않는다.
 */
export function modalVerdict(p) {
  if (!p.purposeLabelVisible) return { click: false, reason: '활용 목적 팝업이 보이지 않아' };
  if (p.textareaCount !== 1) return { click: false, reason: `글상자가 ${p.textareaCount}개라 팝업 모양이 달라` };
  if (!p.purposeValue.trim()) return { click: false, reason: '활용 목적이 비어 있어' };
  if (p.confirmButtonCount !== 1) {
    return { click: false, reason: `「다운로드」 버튼이 ${p.confirmButtonCount}개라 팝업 모양이 달라` };
  }
  return { click: true };
}

const kstYmd = (ms) => new Date(ms + 9 * 3600 * 1000).toISOString().slice(0, 10);

/** 주문내역 주소에 기간(한국 날짜, 오늘 포함 최근 days일)을 붙인다. 핫딜 어드민 range.ts와 같은 형식. */
export function ordersUrl(base, nowMs, days) {
  const q = (s) => encodeURIComponent(s).replace(/%20/g, '+');
  const from = kstYmd(nowMs - days * 86400000);
  return `${base}?dateRange=${q(`${from} 00:00:00`)}&dateRange=${q(`${kstYmd(nowMs)} 23:00:00`)}`;
}
