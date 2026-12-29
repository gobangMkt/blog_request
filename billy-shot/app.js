// 빌리투어 촬영 완료 제출 화면. 주소의 ?k=키로 주문을 불러오고 [제출]을 웹앱에 보낸다.
// 판정(키 확인 · 폴더 영상 수 세기 · 0개면 거절)은 웹앱이 하고 여기선 그리기만 한다.
(function () {
  'use strict';
  // 배포 ID는 바꾸지 않는다(CS허브 features/orders/billy-page/index.js PAGE.api와 같은 값)
  var API = 'https://script.google.com/macros/s/AKfycbxA6nJyL3zfE0hFvuzJ-eS6PGEpksE1K3vlEvTzGOx_grqo4abNOoE3G-yKHpZcJwU3FQ/exec';
  var WHY = {
    link: '링크가 맞지 않아요. 받은 글의 링크를 다시 눌러 주세요.',
    busy: '잠시 뒤 다시 눌러 주세요.',
    empty: '폴더에 영상 파일이 아직 없어요. 다 올라간 뒤 다시 눌러 주세요.',
    folder: '폴더를 열 수 없어요. 담당자에게 알려 주세요.'
  };
  var $ = function (id) { return document.getElementById(id); };
  var k = (new URLSearchParams(location.search).get('k') || '').trim();
  var busy = false;
  var sent = false;

  function call(body) {
    return fetch(API, { method: 'POST', body: JSON.stringify(body) }).then(function (r) { return r.json(); });
  }

  function doneText(at, videos) {
    return String(at || '').slice(0, 16) + ' 제출' + (videos ? ', 영상 ' + videos + '개 확인' : '');
  }

  function showMiss(text) {
    $('loading').hidden = true;
    $('body').hidden = true;
    if (text) $('missText').textContent = text;
    $('miss').hidden = false;
  }

  function sync() {
    $('n').textContent = $('note').value.length;
    $('go').disabled = busy || !$('ok').checked;
  }

  function render(o) {
    // 지점번호 · 주문 번호는 우리만 보는 값이라 감독님 화면에 안 보인다(12.29)
    $('name').textContent = String(o.name || '').replace(/\s*\(\d+\)\s*$/, '');
    // 링크가 없는 옛 주문은 줄을 숨긴다
    if (/^https:\/\/gobang\.kr\/place\/\d+$/.test(o.gobang || '')) {
      $('gobang').href = o.gobang;
      $('gobangRow').hidden = false;
    }
    var a = $('folder');
    if (/^https:\/\/drive\.google\.com\//.test(o.folder || '')) a.href = o.folder;
    else a.removeAttribute('href');
    $('note').value = o.note || '';
    sent = !!o.at;
    $('go').textContent = sent ? '다시 제출' : '제출';
    if (sent) {
      $('doneAt').textContent = doneText(o.at, o.videos);
      $('done').className = 'done on';
    }
    $('loading').hidden = true;
    $('body').hidden = false;
    sync();
  }

  function fail(text) {
    busy = false;
    $('go').textContent = sent ? '다시 제출' : '제출';
    $('err').textContent = '제출하지 못했어요. ' + text;
    $('err').className = 'err on';
    sync();
  }

  $('ok').addEventListener('change', sync);
  $('note').addEventListener('input', sync);
  $('f').addEventListener('submit', function (e) {
    e.preventDefault();
    if (busy || !$('ok').checked) return;
    busy = true;
    $('err').className = 'err';
    $('go').textContent = '보내는 중';
    sync();
    call({ action: 'submit', k: k, note: $('note').value })
      .then(function (r) {
        if (!r || !r.ok) return fail(WHY[r && r.error] || '다시 눌러 주세요.');
        busy = false;
        sent = true;
        $('doneAt').textContent = doneText(r.at, r.videos);
        $('done').className = 'done on';
        $('go').textContent = '다시 제출';
        $('ok').checked = false;
        sync();
        $('done').scrollIntoView({ behavior: 'smooth', block: 'center' });
      })
      .catch(function () { fail('인터넷 연결을 확인하고 다시 눌러 주세요.'); });
  });

  if (!/^[a-f0-9]{32}$/.test(k)) return showMiss();
  call({ action: 'get', k: k })
    .then(function (r) {
      if (!r || !r.ok) return showMiss(r && r.error === 'link' ? '' : '불러오지 못했어요. 잠시 뒤 다시 열어 주세요.');
      render(r.order);
    })
    .catch(function () { showMiss('불러오지 못했어요. 인터넷 연결을 확인하고 다시 열어 주세요.'); });
})();
