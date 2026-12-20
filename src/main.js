// CareBridge 媒合網站：路由、外框、事件處理
import './site.css';
import { S, save, reset } from './store.js';
import { icon } from './ui.js';
import * as home from './pages/home.js';
import * as list from './pages/list.js';
import * as profile from './pages/profile.js';
import * as book from './pages/book.js';
import * as dashboard from './pages/dashboard.js';
import * as become from './pages/become.js';

// 網址用 # 路由（GitHub Pages 不支援伺服器端路由）
// #/                    首頁
// #/companions?...      找陪診師（可帶篩選條件）
// #/c/c1                陪診師個人頁
// #/book/c1?date=&slot= 預約與付款
// #/dashboard/overview  會員後台（overview|bookings|records|companions|wallet|settings）
// #/booking/CB10241     單筆預約明細
// #/become              成為陪診師
const ROUTES = [
  [/^$/, home],
  [/^companions$/, list],
  [/^c\/(\w+)$/, profile],
  [/^book\/(\w+)$/, book],
  [/^dashboard(?:\/(\w+))?$/, dashboard],
  [/^booking\/(\w+)$/, dashboard, 'booking'],
  [/^become$/, become],
];

export function parseHash() {
  const h = location.hash.replace(/^#\/?/, '');
  const [path, qs] = h.split('?');
  return { path, query: Object.fromEntries(new URLSearchParams(qs || '')) };
}
export function go(path, query) {
  const qs = query ? new URLSearchParams(Object.entries(query).filter(([, v]) => v !== '' && v != null)).toString() : '';
  location.hash = '#/' + path + (qs ? '?' + qs : '');
}

let toastMsg = '', toastTimer;
export function toast(m) {
  toastMsg = m;
  const t = document.getElementById('toast');
  if (t) { t.textContent = m; t.classList.add('show'); }
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toastMsg = ''; const el = document.getElementById('toast'); if (el) el.classList.remove('show'); }, 2600);
}

function header(path) {
  const upcoming = S().bookings.filter(b => ['pending', 'accepted', 'reported'].includes(b.status)).length;
  const on = p => path.startsWith(p) ? ' class="on"' : '';
  return '<header class="topbar"><div class="wrap"><a class="brand" href="#/">Care<span>Bridge</span></a>'
    + '<nav class="mainnav"><a href="#/companions"' + on('companions') + '>找陪診師</a><a href="#/#services">服務方案</a><a href="#/#how">如何運作</a><a href="#/become"' + on('become') + '>成為陪診師</a></nav>'
    + '<div class="userbox"><a class="btn ghost sm" href="#/companions">' + icon('search') + '立即預約</a>'
    + '<a class="me" href="#/dashboard/overview" title="我的帳戶"><span class="av sm" style="--h:150">怡</span><span class="me-name">陳怡君</span>' + (upcoming ? '<span class="dot">' + upcoming + '</span>' : '') + '</a></div></div></header>';
}

function footer() {
  return '<footer class="foot"><div class="wrap fgrid4">'
    + '<div><a class="brand" href="#/">Care<span>Bridge</span></a><p class="mut">讓醫學院學生陪爸媽看診。<br>看完診當天，收到一份看得懂的看診紀錄。</p></div>'
    + '<div><b>家屬</b><a href="#/companions">找陪診師</a><a href="#/#services">服務方案與價格</a><a href="#/#faq">常見問題</a><a href="#/dashboard/overview">我的帳戶</a></div>'
    + '<div><b>陪診師</b><a href="#/become">成為陪診師</a><a href="#/become">培訓與認證</a><a href="#/become">收入試算</a></div>'
    + '<div><b>關於</b><a href="#/#how">服務範圍</a><a href="prototype/">手機 App 原型</a><button class="linkbtn" data-act="resetDemo">重設示範資料</button></div>'
    + '</div><div class="wrap legal">這是展示用的互動 Demo。陪診師、家屬與評價皆為虛構，付款為模擬，不會實際扣款；操作紀錄只存在你自己的瀏覽器。陪診師只轉述醫師說明、協助記錄，不提供醫療判斷。</div></footer>';
}

let lastPath = null;
function render() {
  const { path, query } = parseHash();
  let page = home, params = [], variant;
  for (const [re, mod, v] of ROUTES) {
    const m = path.match(re);
    if (m) { page = mod; params = m.slice(1); variant = v; break; }
  }
  const body = page.render({ params, query, variant });
  document.getElementById('app').innerHTML = header(path) + '<main id="main">' + body + '</main>' + footer()
    + '<div id="toast" class="toast' + (toastMsg ? ' show' : '') + '" role="status">' + toastMsg + '</div>';
  if (path !== lastPath) {
    // 首頁錨點（#/#services）捲到對應區塊，其他換頁回到頂端
    const anchor = location.hash.match(/^#\/#(\w+)/);
    if (anchor) document.getElementById(anchor[1])?.scrollIntoView();
    else window.scrollTo(0, 0);
  }
  lastPath = path;
  page.afterRender?.();
  save();
}

// 全站動作：各頁面的 actions 合併在一起
const ACTIONS = {
  ...home.actions, ...list.actions, ...profile.actions, ...book.actions, ...dashboard.actions, ...become.actions,
  resetDemo: () => { if (confirm('要把示範資料還原成初始狀態嗎？')) { reset(); toast('示範資料已重設'); } },
  fav: d => {
    const f = S().favorites, i = f.indexOf(d.id);
    if (i < 0) { f.push(d.id); toast('已加入收藏'); } else { f.splice(i, 1); toast('已從收藏移除'); }
  },
};

document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const f = ACTIONS[el.dataset.act];
  if (!f) return;
  e.preventDefault();
  const keep = f(el.dataset, el, e);
  if (keep !== false) render();
});
document.addEventListener('change', e => {
  const el = e.target.closest('[data-change]');
  if (!el) return;
  const f = ACTIONS[el.dataset.change];
  if (f && f(el.dataset, el, e) !== false) render();
});
document.addEventListener('submit', e => {
  const el = e.target.closest('form[data-submit]');
  if (!el) return;
  e.preventDefault();
  const f = ACTIONS[el.dataset.submit];
  if (f && f(el.dataset, el, e) !== false) render();
});
window.addEventListener('hashchange', render);
render();

export { render };
