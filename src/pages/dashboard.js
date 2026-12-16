// 家屬會員後台：總覽、我的預約、看診紀錄、我的陪病員、錢包、設定，以及單筆預約明細
import { PACKAGES, ME, COMPANIONS, COMMISSION } from '../data.js';
import { icon, avatar, ratingLine, nt, esc, comp, parse, fd, fdLong, slotText, statusChip, RECORD_FIELDS, today, isFree, stars } from '../ui.js';
import { S } from '../store.js';
import { go, parseHash, toast } from '../main.js';
import { miniCard } from './home.js';

const NAV = [['overview', '總覽', 'home'], ['bookings', '我的預約', 'cal'], ['records', '看診紀錄', 'doc'], ['companions', '我的陪病員', 'users'], ['wallet', '錢包與付款', 'wallet'], ['settings', '帳戶設定', 'gear']];
const total = b => b.rate * PACKAGES[b.pkg].hours;
const pt = b => S().patients.find(p => p.id === b.pt) || { name: '—' };
const UPCOMING = ['pending', 'accepted'];
let rateDraft = { n: 0, text: '' };
let bkTab = 'upcoming';

export function render({ params: [tab], variant }) {
  const cur = variant === 'booking' ? 'bookings' : (NAV.some(n => n[0] === tab) ? tab : 'overview');
  const body = variant === 'booking' ? detail(tab) : { overview, bookings, records, companions, wallet, settings }[cur]();
  return '<div class="wrap dash"><aside class="dnav"><div class="dme"><span class="av lg" style="--h:150">怡</span><div><b>' + ME.name + '</b><small class="mut">家屬帳號</small></div></div>'
    + NAV.map(([k, l, i]) => '<a href="#/dashboard/' + k + '"' + (k === cur ? ' class="on"' : '') + '>' + icon(i) + l + '</a>').join('')
    + '<a class="btn primary block" href="#/companions">＋ 預約陪診</a></aside><div class="dmain">' + body + '</div></div>';
}

function row(b) {
  const c = comp(b.comp), d = parse(b.date);
  return '<a class="brow" href="#/booking/' + b.id + '"><div class="bdate"><b>' + (d.getMonth() + 1) + '/' + d.getDate() + '</b><small>' + slotText(b.slot).split(' ')[0] + '</small></div>'
    + (c ? avatar(c, 'sm') : '<span class="av sm" style="--h:160">' + icon('users', 'xs') + '</span>')
    + '<div class="bmid"><b>' + b.hosp + '・' + b.dept + '</b><small class="mut">' + PACKAGES[b.pkg].name + '・' + esc(pt(b).name) + '・' + (c ? c.name : '平台媒合中') + '</small></div>'
    + statusChip(b.status) + '<span class="amt">' + nt(total(b)) + '</span></a>';
}

function overview() {
  const all = S().bookings;
  const up = all.filter(b => UPCOMING.includes(b.status)).sort((a, b) => (a.date + a.slot).localeCompare(b.date + b.slot));
  const toRate = all.filter(b => b.status === 'reported');
  const recs = all.filter(b => b.record).sort((a, b) => b.date.localeCompare(a.date));
  const next = up[0];
  const nc = next && comp(next.comp);
  const days = next ? Math.round((parse(next.date) - parse(today())) / 864e5) : 0;
  return '<h1 class="pagetitle">早安，' + ME.name + '</h1>'
    + '<div class="tiles"><div class="tile"><small>即將到來</small><b>' + up.length + '</b></div><div class="tile"><small>待評價</small><b>' + toRate.length + '</b></div><div class="tile"><small>看診紀錄</small><b>' + recs.length + '</b></div><div class="tile"><small>錢包餘額</small><b>' + nt(S().wallet) + '</b></div></div>'
    + (toRate.length ? '<div class="notice">' + icon('doc') + '<span><b>' + toRate.length + ' 份看診紀錄已送達</b>，請確認並評價，評價後平台才會撥款給陪病員。</span><a class="btn primary sm" href="#/booking/' + toRate[0].id + '">去評價</a></div>' : '')
    + '<div class="dgrid"><section class="card"><div class="sec-head sm"><h2>下一次陪診</h2><a class="more" href="#/dashboard/bookings">全部預約 →</a></div>'
    + (next ? '<div class="nextcard"><div class="countdown"><b>' + (days <= 0 ? '今天' : days + ' 天後') + '</b><small>' + fdLong(next.date) + '</small><small>' + slotText(next.slot) + '</small></div><div><p><b>' + next.hosp + '・' + next.dept + '</b></p><p class="mut">' + PACKAGES[next.pkg].name + '・就診人 ' + esc(pt(next).name) + '</p>'
      + (nc ? '<div class="who">' + avatar(nc, 'sm') + '<span>' + nc.name + '・' + nc.dept + '</span>' + statusChip(next.status) + '</div>' : '<div class="who">' + statusChip(next.status) + '<span class="mut">平台正在媒合陪病員</span></div>')
      + '<p class="mut small">' + (next.status === 'accepted' ? '陪病員會在看診前 15 分鐘到醫院一樓大廳等候。' : '等待確認中，確認後會通知你。') + '</p><a class="btn ghost sm" href="#/booking/' + next.id + '">查看明細</a></div></div>'
      : '<div class="empty sm"><p>目前沒有預約</p><a class="btn primary sm" href="#/companions">找陪病員</a></div>')
    + '</section><section class="card"><div class="sec-head sm"><h2>最近的看診紀錄</h2><a class="more" href="#/dashboard/records">全部 →</a></div>'
    + (recs.length ? recs.slice(0, 2).map(b => '<a class="recmini" href="#/booking/' + b.id + '"><b>' + fd(b.date) + ' ' + b.hosp + '・' + b.dept + '</b><small class="mut">' + esc(pt(b).name) + '・陪病員 ' + comp(b.comp).name + '</small><p>' + esc(b.record.doc) + '</p><small>下次回診：' + esc(b.record.next) + '</small></a>').join('') : '<p class="mut">還沒有紀錄</p>')
    + '</section></div>'
    + '<section class="sec"><div class="sec-head sm"><h2>我收藏的陪病員</h2><a class="more" href="#/dashboard/companions">管理 →</a></div><div class="grid4">' + (S().favorites.map(comp).filter(Boolean).map(miniCard).join('') || '<p class="mut">還沒有收藏</p>') + '</div></section>';
}

function bookings() {
  const all = S().bookings.slice().sort((a, b) => (b.date + b.slot).localeCompare(a.date + a.slot));
  const T = { upcoming: ['即將到來', b => UPCOMING.includes(b.status)], rate: ['待評價', b => b.status === 'reported'], past: ['已完成', b => b.status === 'done'], cancelled: ['已取消', b => b.status === 'cancelled'] };
  const list = all.filter(T[bkTab][1]);
  if (bkTab === 'upcoming') list.reverse();
  return '<h1 class="pagetitle">我的預約</h1><div class="tabs">' + Object.entries(T).map(([k, [l, f]]) => '<button data-act="bkTab" data-v="' + k + '"' + (k === bkTab ? ' class="on"' : '') + '>' + l + '<span>' + all.filter(f).length + '</span></button>').join('') + '</div>'
    + '<div class="card flush">' + (list.length ? list.map(row).join('') : '<div class="empty sm"><p>這裡沒有預約</p></div>') + '</div>';
}

function records() {
  const recs = S().bookings.filter(b => b.record).sort((a, b) => b.date.localeCompare(a.date));
  return '<h1 class="pagetitle">看診紀錄</h1><p class="mut">陪病員看完診當天回傳的紀錄。內容為轉述醫師說明，不構成醫療建議。</p>'
    + (recs.length ? recs.map(b => recordHTML(b, true)).join('') : '<div class="empty"><p>看完診後，陪病員回傳的紀錄會出現在這裡</p></div>');
}

function recordHTML(b, link) {
  const c = comp(b.comp);
  return '<article class="record"><header><div><b>看診紀錄</b><small>' + fdLong(b.date) + '・' + b.hosp + ' ' + b.dept + '</small></div>' + (link ? '<a class="more" href="#/booking/' + b.id + '">預約明細 →</a>' : '') + '</header>'
    + '<p class="rmeta">就診人 ' + esc(pt(b).name) + '・陪病員 ' + c.name + '（' + c.dept + ' ' + c.year + '）</p><dl>'
    + RECORD_FIELDS.map(([k, l]) => '<div><dt>' + l + '</dt><dd>' + esc(b.record[k] || '—') + '</dd></div>').join('')
    + '</dl><p class="rfoot">本紀錄為陪病員轉述醫師說明，不構成醫療建議；如有疑問請洽原診治醫師。</p></article>';
}

function companions() {
  const used = [...new Set(S().bookings.filter(b => b.comp && b.status !== 'cancelled').map(b => b.comp))].map(comp);
  const favs = S().favorites.map(comp).filter(Boolean);
  const line = c => '<div class="crow">' + avatar(c) + '<div><b>' + c.name + '</b><small class="mut">' + c.school.replace('國立', '') + '・' + c.dept + '</small>' + ratingLine(c) + '</div><span class="mut small">陪過 ' + S().bookings.filter(b => b.comp === c.id && b.status === 'done').length + ' 次</span><a class="btn primary sm" href="#/book/' + c.id + '">再次預約</a><a class="btn ghost sm" href="#/c/' + c.id + '">介紹</a></div>';
  return '<h1 class="pagetitle">我的陪病員</h1>'
    + '<section class="card"><h2>陪過我家的陪病員</h2>' + (used.length ? used.map(line).join('') : '<p class="mut">還沒有</p>') + '</section>'
    + '<section class="card"><h2>收藏</h2>' + (favs.length ? favs.map(c => line(c).replace('</div>', '</div>')).join('') : '<p class="mut">在陪病員卡片上按「收藏」就會出現在這裡。</p>') + '</section>';
}

function wallet() {
  const tx = S().bookings.slice().sort((a, b) => b.date.localeCompare(a.date)).flatMap(b => {
    const r = [{ d: b.date, t: '付款・' + PACKAGES[b.pkg].name + '（' + b.id + '）', a: -total(b), m: b.pay }];
    if (b.status === 'cancelled') r.unshift({ d: b.date, t: '退款・' + b.id, a: total(b), m: b.pay });
    return r;
  });
  return '<h1 class="pagetitle">錢包與付款</h1><div class="tiles"><div class="tile key"><small>錢包餘額</small><b>' + nt(S().wallet) + '</b><small>可折抵下次預約</small></div><div class="tile"><small>累計付款</small><b>' + nt(S().bookings.filter(b => b.status !== 'cancelled').reduce((s, b) => s + total(b), 0)) + '</b></div><div class="tile"><small>預設付款方式</small><b class="sm">信用卡 •••• 4242</b></div></div>'
    + '<section class="card"><h2>交易紀錄</h2><table class="tbl"><thead><tr><th>日期</th><th>項目</th><th>方式</th><th class="r">金額</th></tr></thead><tbody>'
    + tx.map(x => '<tr><td>' + fd(x.d) + '</td><td>' + x.t + '</td><td>' + x.m + '</td><td class="r ' + (x.a > 0 ? 'pos' : '') + '">' + (x.a > 0 ? '+' : '−') + nt(Math.abs(x.a)) + '</td></tr>').join('')
    + '</tbody></table></section>'
    + '<section class="card"><h2>付款方式</h2><div class="crow"><b>信用卡 •••• 4242</b><span class="mut small">測試卡，不會實際扣款</span><span class="chip jade">預設</span></div><div class="crow"><b>LINE Pay</b><span class="mut small">已綁定</span></div></section>';
}

function settings() {
  return '<h1 class="pagetitle">帳戶設定</h1>'
    + '<section class="card"><h2>基本資料</h2><dl class="kv"><div><dt>姓名</dt><dd>' + ME.name + '</dd></div><div><dt>手機</dt><dd>' + ME.phone + '</dd></div><div><dt>Email</dt><dd>' + ME.email + '</dd></div></dl></section>'
    + '<section class="card"><h2>就診人</h2>' + S().patients.map(p => '<div class="crow"><b>' + esc(p.name) + '（' + esc(p.rel) + '）</b><span class="mut small">' + p.age + ' 歲・' + esc(p.mobility) + '・' + esc(p.cond) + '</span></div>').join('') + '<p class="mut small">新增就診人可在預約時填寫。</p></section>'
    + '<section class="card"><h2>通知</h2>' + [['陪病員確認、到院、送出紀錄時通知我', true], ['看診前一天提醒', true], ['優惠與新功能消息', false]].map(([l, on], i) => '<label class="toggle"><input type="checkbox"' + (on ? ' checked' : '') + ' data-change="noop"><span>' + l + '</span></label>').join('') + '</section>';
}

function detail(id) {
  const b = S().bookings.find(x => x.id === id);
  if (!b) return '<div class="empty"><b>找不到這筆預約</b><a class="btn ghost" href="#/dashboard/bookings">回到我的預約</a></div>';
  const c = comp(b.comp);
  const flow = [['pending', b.comp ? '已付款，等待陪病員確認' : '已付款，平台媒合中'], ['accepted', '陪病員已確認'], ['reported', '看診完成，紀錄已送達'], ['done', '已評價・平台撥款']];
  const idx = flow.findIndex(f => f[0] === b.status);
  const B = {
    pending: ['amber', b.comp ? '等待 ' + c.name + ' 確認' : '平台媒合中', b.comp ? '陪病員通常 2 小時內回覆' : '通常 30 分鐘內會有陪病員接單'],
    accepted: ['jade', '預約已確認', fdLong(b.date) + ' ' + slotText(b.slot) + '，陪病員會提前 15 分鐘在醫院一樓大廳等候'],
    reported: ['blue', '看診紀錄已送達', '請確認紀錄並評價，評價後平台才會撥款'],
    done: ['muted', '已完成', '謝謝你的評價'],
    cancelled: ['muted', '已取消', nt(total(b)) + ' 已退回原付款方式'],
  }[b.status];
  let h = '<div class="crumbs"><a href="#/dashboard/bookings">我的預約</a> › ' + b.id + '</div>'
    + '<div class="banner ' + B[0] + '"><b>' + B[1] + '</b><span>' + B[2] + '</span></div>';
  // 示範用：模擬下一步
  const demo = { pending: ['demoAccept', b.comp ? '模擬：' + c.name + ' 確認接單' : '模擬：陪病員接單'], accepted: ['demoReport', '模擬：看診結束，陪病員送出紀錄'] }[b.status];
  if (demo) h += '<div class="demo"><b>示範操作</b><span>正式版會由陪病員在手機上操作，這裡可以直接模擬下一步。</span><button class="btn ghost sm" data-act="' + demo[0] + '" data-id="' + b.id + '">' + demo[1] + ' →</button></div>';
  h += '<div class="dgrid wide"><div>';
  if (b.record) h += recordHTML(b, false);
  if (b.status === 'reported') h += '<section class="card"><h2>評價這次服務</h2><div class="starpick">' + [1, 2, 3, 4, 5].map(n => '<button data-act="rateStar" data-v="' + n + '" class="' + (n <= rateDraft.n ? 'on' : '') + '" aria-label="' + n + ' 顆星">★</button>').join('') + '</div><textarea id="rt" rows="3" placeholder="想對陪病員說的話（選填）">' + esc(rateDraft.text) + '</textarea><button class="btn primary" data-act="submitRating" data-id="' + b.id + '"' + (rateDraft.n ? '' : ' disabled') + '>送出評價</button><p class="mut small">送出後平台扣除 ' + COMMISSION * 100 + '% 服務費，撥款 ' + nt(total(b) * (1 - COMMISSION)) + ' 給 ' + c.name + '。</p></section>';
  if (b.rating) h += '<section class="card"><h2>你的評價</h2>' + stars(b.rating.n) + (b.rating.text ? '<p>' + esc(b.rating.text) + '</p>' : '') + '</section>';
  h += '<section class="card"><h2>預約資訊</h2><dl class="kv"><div><dt>預約編號</dt><dd class="mono">' + b.id + '</dd></div><div><dt>方案</dt><dd>' + PACKAGES[b.pkg].name + '</dd></div><div><dt>時間</dt><dd>' + fdLong(b.date) + ' ' + slotText(b.slot) + '</dd></div><div><dt>地點</dt><dd>' + b.hosp + ' 一樓大廳・' + b.dept + '</dd></div><div><dt>就診人</dt><dd>' + esc(pt(b).name) + '</dd></div>' + (b.note ? '<div><dt>想問醫師</dt><dd>' + esc(b.note) + '</dd></div>' : '') + '<div><dt>實付</dt><dd>' + nt(total(b)) + '（' + b.pay + '）</dd></div></dl>'
    + (UPCOMING.includes(b.status) ? '<button class="btn danger sm" data-act="cancelBk" data-id="' + b.id + '">取消預約（全額退款）</button>' : '')
    + (b.status === 'done' && c ? '<a class="btn primary sm" href="#/book/' + c.id + '?pkg=' + b.pkg + '">再約一次 ' + c.name + '</a>' : '')
    + '</section></div><div>';
  if (b.status !== 'cancelled') h += '<section class="card"><h2>進度</h2><ol class="tl">' + flow.map(([k, l], i) => '<li class="' + (i < idx || b.status === 'done' ? 'done' : i === idx ? 'now' : '') + '">' + l + '</li>').join('') + '</ol></section>';
  h += c ? '<section class="card"><h2>陪病員</h2><div class="sum-who">' + avatar(c) + '<div><b>' + c.name + '</b><small class="mut">' + c.dept + ' ' + c.year + '</small>' + ratingLine(c) + '</div></div><button class="btn ghost block sm" data-act="msg" data-id="' + c.id + '">' + icon('chat') + '傳訊息</button><a class="btn ghost block sm" href="#/c/' + c.id + '">查看介紹</a></section>' : '';
  h += '<section class="card"><h2>需要幫忙？</h2><p class="mut small">客服 LINE 官方帳號（示範）・週一至週六 08:00–20:00。服務結束後 24 小時內可申訴。</p></section></div></div>';
  return h;
}

export const actions = {
  bkTab: d => { bkTab = d.v; },
  cancelBk: d => { if (!confirm('確定取消這筆預約？款項會全額退回。')) return false; const b = S().bookings.find(x => x.id === d.id); b.status = 'cancelled'; toast('已取消，' + nt(total(b)) + ' 會退回原付款方式'); },
  demoAccept: d => {
    const b = S().bookings.find(x => x.id === d.id);
    if (!b.comp) {
      const c = COMPANIONS.filter(x => !x.isNew).find(x => isFree(x, b.date, b.slot, S().bookings));
      if (!c) { toast('這個時段暫時沒有陪病員有空'); return; }
      b.comp = c.id;
    }
    b.status = 'accepted'; toast(comp(b.comp).name + ' 已確認接單');
  },
  demoReport: d => {
    const b = S().bookings.find(x => x.id === d.id);
    b.status = 'reported';
    b.record = { doc: b.dept + '：整體狀況穩定，與上次相比沒有明顯變化', med: '目前用藥維持原劑量，醫師提醒按時服用', watch: '頭暈、食慾明顯變差、睡不好', early: '出現胸悶、喘、意識不清時立即就醫', next: '約 4 週後 同時段', prep: '回診前一週抽血，抽血當天空腹 8 小時' };
    rateDraft = { n: 0, text: '' }; toast('陪病員已送出看診紀錄');
  },
  rateStar: d => { rateDraft.text = document.getElementById('rt')?.value || rateDraft.text; rateDraft.n = +d.v; },
  submitRating: d => {
    const b = S().bookings.find(x => x.id === d.id);
    b.rating = { n: rateDraft.n, text: (document.getElementById('rt')?.value || '').trim() };
    b.status = 'done'; rateDraft = { n: 0, text: '' };
    toast('謝謝你的評價！平台已撥款給 ' + comp(b.comp).name);
  },
  noop: () => false,
};
