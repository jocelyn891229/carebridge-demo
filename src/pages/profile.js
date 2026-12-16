// 陪病員個人頁：介紹、服務方案、可預約時段、評價、右側預約欄
import { PACKAGES, SLOTS, NOT_INCLUDED, COMPANIONS } from '../data.js';
import { icon, avatar, ratingLine, nt, esc, stars, comp, credit, reviewsOf, isFree, addDays, iso, parse, W, fd } from '../ui.js';
import { S } from '../store.js';
import { go, parseHash, toast } from '../main.js';
import { miniCard } from './home.js';

export function render({ params: [id], query: q }) {
  const c = comp(id);
  if (!c) return '<section class="wrap sec"><div class="empty"><b>找不到這位陪病員</b><a class="btn ghost" href="#/companions">回到列表</a></div></section>';
  const rv = reviewsOf(c.id);
  const fav = S().favorites.includes(c.id);
  const pkg = PACKAGES[q.pkg] ? q.pkg : 'h3';
  const cr = credit(c);
  const similar = COMPANIONS.filter(x => x.id !== c.id && x.specialties.some(s => c.specialties.includes(s))).slice(0, 3);

  const main = '<div class="pf-main">'
    + '<div class="pf-head card">' + avatar(c, 'xxl') + '<div><h1>' + c.name + ' <span class="vf">' + icon('check', 'xs') + '已驗證</span></h1>'
    + '<p class="school">' + icon('cap', 'xs') + c.school + '・' + c.dept + ' ' + c.year + '</p>'
    + '<p class="hl">' + esc(c.headline) + '</p>'
    + '<div class="pf-stats"><div><b>' + (cr || '—') + '</b><small>信用分</small></div><div><b>' + (c.reviews ? '★ ' + c.rating.toFixed(1) : '—') + '</b><small>' + c.reviews + ' 則評價</small></div><div><b>' + c.done + '</b><small>陪診次數</small></div><div><b>' + (c.onTime ? c.onTime + '%' : '—') + '</b><small>準時率</small></div><div><b>' + c.reply + '</b><small>平均回覆</small></div></div>'
    + '</div></div>'
    + '<nav class="pf-tabs"><a href="#/c/' + c.id + '" data-act="jump" data-to="about">介紹</a><a href="#/c/' + c.id + '" data-act="jump" data-to="plans">服務方案</a><a href="#/c/' + c.id + '" data-act="jump" data-to="cal">可預約時段</a><a href="#/c/' + c.id + '" data-act="jump" data-to="reviews">評價（' + rv.length + '）</a></nav>'
    + '<section class="card" id="about"><h2>關於我</h2><p class="bio">' + esc(c.bio) + '</p>'
    + '<dl class="kv"><div><dt>擅長科別</dt><dd>' + c.specialties.join('、') + '</dd></div><div><dt>常駐醫院</dt><dd>' + c.hospitals.join('、') + '</dd></div><div><dt>語言</dt><dd>' + c.langs.join('、') + '</dd></div><div><dt>特色</dt><dd><div class="tags">' + c.tags.map(t => '<span>' + t + '</span>').join('') + '</div></dd></div></dl>'
    + '<div class="verify">' + [['學校信箱驗證', true], ['學生證人工核對', true], ['4 堂入職培訓', true], ['情境測驗通過', true]].map(([t]) => '<span>' + icon('check', 'xs') + t + '</span>').join('') + '</div></section>'
    + '<section class="card" id="plans"><h2>服務方案</h2><div class="plans">'
    + Object.entries(PACKAGES).map(([k, p]) => '<a class="plan' + (k === pkg ? ' on' : '') + '" href="#/book/' + c.id + '?pkg=' + k + '"><b>' + p.name + '</b><small class="mut">' + p.desc + '</small><span>' + nt(c.rate * p.hours) + '</span></a>').join('')
    + '</div><p class="mut small">每項方案都不包含：' + NOT_INCLUDED.join('、') + '。超時以每 30 分鐘計，服務後補收。</p></section>'
    + '<section class="card" id="cal"><h2>可預約時段</h2>' + calendar(c, q) + '</section>'
    + '<section class="card" id="reviews"><h2>家屬評價</h2>' + reviewsBlock(c, rv) + '</section>'
    + (similar.length ? '<section class="sec"><h2>相似專長的陪病員</h2><div class="grid3">' + similar.map(miniCard).join('') + '</div></section>' : '')
    + '</div>';

  const side = '<aside class="pf-side"><div class="card sticky">'
    + '<div class="sp-price"><small class="mut">時薪</small><b>' + nt(c.rate) + '</b></div>'
    + '<label class="fl">方案<select data-change="pfPkg">' + Object.entries(PACKAGES).map(([k, p]) => '<option value="' + k + '"' + (k === pkg ? ' selected' : '') + '>' + p.name + '・' + nt(c.rate * p.hours) + '</option>').join('') + '</select></label>'
    + '<a class="btn primary block lg" href="#/book/' + c.id + '?pkg=' + pkg + (q.date ? '&date=' + q.date : '') + '">預約陪診</a>'
    + '<button class="btn ghost block" data-act="msg" data-id="' + c.id + '">' + icon('chat') + '傳訊息給 ' + c.name + '</button>'
    + '<button class="btn ghost block' + (fav ? ' faved' : '') + '" data-act="fav" data-id="' + c.id + '">' + icon('heart') + (fav ? '已收藏' : '加入收藏') + '</button>'
    + '<ul class="assure"><li>' + icon('lock', 'xs') + '款項由平台代收，評價後才撥款</li><li>' + icon('refresh', 'xs') + '陪病員確認前可免費取消</li><li>' + icon('shield', 'xs') + '服務後 24 小時內可申訴</li></ul>'
    + '</div></aside>';

  return '<div class="wrap crumbs"><a href="#/companions">找陪病員</a> › ' + c.name + '</div><div class="wrap pf">' + main + side + '</div>';
}

function calendar(c, q) {
  const bookings = S().bookings;
  const w = Math.max(0, Math.min(3, +(q.w || 0)));
  const start = addDays(new Date(), 1 + w * 7);
  const days = [...Array(7)].map((_, i) => iso(addDays(start, i)));
  return '<div class="calnav"><button class="btn ghost sm" data-act="calWeek" data-w="' + (w - 1) + '"' + (w === 0 ? ' disabled' : '') + '>' + icon('left') + '上一週</button><b>' + fd(days[0]) + ' – ' + fd(days[6]) + '</b><button class="btn ghost sm" data-act="calWeek" data-w="' + (w + 1) + '"' + (w === 3 ? ' disabled' : '') + '>下一週' + icon('right') + '</button></div>'
    + '<div class="cal"><span></span>' + days.map(d => { const dt = parse(d); return '<span class="ch' + (d === q.date ? ' hi' : '') + '"><small>週' + W[dt.getDay()] + '</small><b>' + (dt.getMonth() + 1) + '/' + dt.getDate() + '</b></span>'; }).join('')
    + Object.entries(SLOTS).map(([s, info]) => '<span class="rh">' + info.label + '<small>' + info.time + '</small></span>' + days.map(d => isFree(c, d, s, bookings)
      ? '<a class="slot free" href="#/book/' + c.id + '?date=' + d + '&slot=' + s + '&pkg=' + (q.pkg || 'h3') + '">可預約</a>'
      : '<span class="slot">—</span>').join('')).join('')
    + '</div><p class="mut small">點選綠色時段直接預約。時間為看診開始時間，陪病員會提前 15 分鐘到醫院大廳。</p>';
}

function reviewsBlock(c, rv) {
  if (!c.reviews) return '<p class="mut">' + c.name + ' 剛加入平台，還沒有評價。首單完成後家屬就能留下評價。</p>';
  const dist = [5, 4, 3, 2, 1].map(n => [n, rv.filter(r => r.n === n).length]);
  return '<div class="rv-sum"><div class="big"><b>' + c.rating.toFixed(1) + '</b>' + stars(c.rating) + '<small class="mut">' + c.reviews + ' 則評價</small></div><div class="bars">'
    + dist.map(([n, k]) => '<div><span>' + n + ' 星</span><i><em style="width:' + (rv.length ? k / rv.length * 100 : 0) + '%"></em></i><small>' + k + '</small></div>').join('') + '</div></div>'
    + (rv.length ? rv.map(r => '<div class="rv"><div>' + stars(r.n, 'sm') + ' <b>' + r.who + '</b><small class="mut">' + r.date + '</small></div><p>' + esc(r.text) + '</p></div>').join('') : '')
    + (c.reviews > rv.length ? '<p class="mut small">僅顯示最近的評價。</p>' : '');
}

export function afterRender() {
  const { path, query } = parseHash();
  if (path.startsWith('c/') && query.date && !query.w) document.getElementById('cal')?.scrollIntoView({ block: 'center' });
}

export const actions = {
  jump: d => { document.getElementById(d.to)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); return false; },
  calWeek: d => { const { path, query } = parseHash(); query.w = d.w; go(path, query); return false; },
  pfPkg: (d, el) => { const { path, query } = parseHash(); query.pkg = el.value; go(path, query); return false; },
  msg: d => { toast('示範版本：訊息功能即將推出，' + comp(d.id).name + ' 平均 ' + comp(d.id).reply + '回覆'); return false; },
};
