// 預約與付款（模擬）
import { PACKAGES, SLOTS, HOSPITALS, DEPTS, STD_RATE, COMPANIONS } from '../data.js';
import { icon, avatar, ratingLine, nt, esc, comp, isFree, addDays, iso, parse, W, fd, slotText } from '../ui.js';
import { S } from '../store.js';
import { go, parseHash, toast } from '../main.js';

let draft = null;

function freshDraft(id, q) {
  const c = comp(id);
  return {
    id, pkg: PACKAGES[q.pkg] ? q.pkg : 'h3', date: q.date || '', slot: q.slot || '',
    pt: S().patients[0]?.id || '', hosp: c ? c.hospitals[0] : HOSPITALS[0], dept: c ? c.specialties[0] : DEPTS[0],
    note: '', pay: 'card', agree: false, addPt: false,
  };
}

const auto = id => id === 'auto';

export function render({ params: [id], query: q }) {
  const c = comp(id);
  if (!c && !auto(id)) return '<section class="wrap sec"><div class="empty"><b>找不到這位陪診師</b><a class="btn ghost" href="#/companions">回到列表</a></div></section>';
  const qs = JSON.stringify(q);
  if (!draft || draft.id !== id || draft.qs !== qs) { draft = freshDraft(id, q); draft.qs = qs; }
  const d = draft, P = PKG(d.pkg), rate = c ? c.rate : STD_RATE, sum = rate * P.hours;
  const bookings = S().bookings;
  const days = [...Array(21)].map((_, i) => iso(addDays(new Date(), i + 1)));
  const freeOn = date => Object.keys(SLOTS).filter(s => c ? isFree(c, date, s, bookings) : COMPANIONS.some(x => isFree(x, date, s, bookings)));
  if (d.date && d.slot && !freeOn(d.date).includes(d.slot)) d.slot = '';
  const ready = d.date && d.slot && d.pt && d.agree;

  const steps = '<ol class="stepper"><li class="on">選擇方案與時段</li><li class="' + (d.date && d.slot ? 'on' : '') + '">就診資訊</li><li class="' + (ready ? 'on' : '') + '">確認付款</li></ol>';

  const form = '<form class="bk-main" data-submit="confirmBook">'
    + '<section class="card"><h2><span class="n">1</span>服務方案</h2><div class="plans">'
    + Object.entries(PACKAGES).map(([k, p]) => '<button type="button" class="plan' + (k === d.pkg ? ' on' : '') + '" data-act="bk" data-f="pkg" data-v="' + k + '"><b>' + p.name + '</b><small class="mut">' + p.desc + '</small><span>' + nt(rate * p.hours) + '</span></button>').join('')
    + '</div></section>'
    + '<section class="card"><h2><span class="n">2</span>日期與時段</h2><div class="datestrip">'
    + days.map(x => { const dt = parse(x), f = freeOn(x); return '<button type="button" class="dchip' + (x === d.date ? ' on' : '') + (f.length ? '' : ' none') + '" data-act="bk" data-f="date" data-v="' + x + '"' + (f.length ? '' : ' disabled') + '><small>週' + W[dt.getDay()] + '</small><b>' + (dt.getMonth() + 1) + '/' + dt.getDate() + '</b><i>' + (f.length ? f.length + ' 時段' : '額滿') + '</i></button>'; }).join('')
    + '</div>' + (d.date ? '<div class="slotrow">' + Object.entries(SLOTS).map(([k, s]) => { const ok = freeOn(d.date).includes(k); return '<button type="button" class="slotbtn' + (k === d.slot ? ' on' : '') + '" data-act="bk" data-f="slot" data-v="' + k + '"' + (ok ? '' : ' disabled') + '><b>' + s.label + '</b><small>' + s.time + (ok ? '' : '・已滿') + '</small></button>'; }).join('') + '</div>' : '<p class="mut small">先選日期，再選時段。</p>')
    + '</section>'
    + '<section class="card"><h2><span class="n">3</span>就診資訊</h2>'
    + '<div class="fgrid2"><label class="fl">醫院<select data-change="bkSel" data-f="hosp">' + HOSPITALS.map(h => '<option' + (h === d.hosp ? ' selected' : '') + '>' + h + '</option>').join('') + '</select></label>'
    + '<label class="fl">科別<select data-change="bkSel" data-f="dept">' + DEPTS.map(h => '<option' + (h === d.dept ? ' selected' : '') + '>' + h + '</option>').join('') + '</select></label></div>'
    + '<span class="fl">就診人</span><div class="ptlist">' + S().patients.map(p => '<button type="button" class="pt' + (p.id === d.pt ? ' on' : '') + '" data-act="bk" data-f="pt" data-v="' + p.id + '"><b>' + esc(p.name) + '（' + esc(p.rel) + '）</b><small class="mut">' + p.age + ' 歲・' + esc(p.mobility) + '・' + esc(p.cond) + '</small></button>').join('')
    + '<button type="button" class="pt add" data-act="bk" data-f="addPt" data-v="1">＋ 新增就診人</button></div>'
    + (d.addPt ? '<div class="addpt"><div class="fgrid2"><label class="fl">姓名<input id="np-name" placeholder="例：陳阿嬌"></label><label class="fl">關係<input id="np-rel" placeholder="例：外婆"></label><label class="fl">年齡<input id="np-age" type="number" min="40" max="110" placeholder="80"></label><label class="fl">行動能力<select id="np-mob"><option>可自行行走</option><option>使用助行器</option><option>使用輪椅（可自行移位）</option></select></label></div><label class="fl">病史／注意事項<input id="np-cond" placeholder="例：糖尿病、聽力較差"></label><p class="mut small">需移位、如廁協助或臥床的長輩，目前請改找長照或照服員服務。</p><button type="button" class="btn primary sm" data-act="savePt">儲存就診人</button></div>' : '')
    + '<label class="fl">想請陪診師幫忙問醫師的問題<textarea data-change="bkSel" data-f="note" rows="3" placeholder="例：最近晚上常咳嗽，藥需要調整嗎？">' + esc(d.note) + '</textarea></label>'
    + '</section>'
    + '<section class="card"><h2><span class="n">4</span>付款方式</h2><div class="paym">'
    + [['card', '信用卡 •••• 4242', '測試卡，不會扣款'], ['line', 'LINE Pay', ''], ['apple', 'Apple Pay', '']].map(([k, l, s]) => '<button type="button" class="pm' + (d.pay === k ? ' on' : '') + '" data-act="bk" data-f="pay" data-v="' + k + '"><b>' + l + '</b>' + (s ? '<small class="mut">' + s + '</small>' : '') + '</button>').join('')
    + '</div><label class="agree"><input type="checkbox" data-change="bkAgree"' + (d.agree ? ' checked' : '') + '><span>我已閱讀服務範圍：陪診師不接送、不提供醫療判斷，也不代簽重大醫療同意書；陪診師確認前可免費取消。</span></label></section>'
    + '</form>';

  const who = c
    ? '<div class="sum-who">' + avatar(c) + '<div><b>' + c.name + '</b><small class="mut">' + c.dept + ' ' + c.year + '</small>' + ratingLine(c) + '</div></div>'
    : '<div class="sum-who"><div class="av" style="--h:160">' + icon('users') + '</div><div><b>平台指派</b><small class="mut">由該時段有空的陪診師接單</small></div></div>';
  const summary = '<aside class="bk-side"><div class="card sticky"><h3>預約摘要</h3>' + who
    + '<dl class="kv"><div><dt>方案</dt><dd>' + P.name + '</dd></div><div><dt>時間</dt><dd>' + (d.date ? fd(d.date) + (d.slot ? ' ' + slotText(d.slot) : '') : '<span class="mut">尚未選擇</span>') + '</dd></div><div><dt>地點</dt><dd>' + d.hosp + '・' + d.dept + '</dd></div><div><dt>就診人</dt><dd>' + esc(S().patients.find(p => p.id === d.pt)?.name || '—') + '</dd></div></dl>'
    + '<div class="bill"><div><span>' + nt(rate) + ' × ' + P.hours + ' 小時</span><span>' + nt(sum) + '</span></div><div><span>平台服務費</span><span>已內含</span></div><div class="tot"><span>合計</span><span>' + nt(sum) + '</span></div></div>'
    + '<button class="btn primary block lg" data-act="submitBook"' + (ready ? '' : ' disabled') + '>確認付款 ' + nt(sum) + '</button>'
    + (ready ? '' : '<p class="mut small center">' + (!d.date || !d.slot ? '請選擇日期與時段' : !d.pt ? '請選擇就診人' : '請勾選同意服務範圍') + '</p>')
    + '<p class="mut small">款項由平台代收，服務完成並評價後才撥給陪診師。這是模擬，不會實際扣款。</p></div></aside>';

  return '<div class="wrap crumbs">' + (c ? '<a href="#/c/' + c.id + '">' + c.name + '</a> › ' : '<a href="#/companions">找陪診師</a> › ') + '預約陪診</div>'
    + '<div class="wrap"><h1 class="pagetitle">預約陪診</h1>' + steps + '</div><div class="wrap bk">' + form + summary + '</div>';
}

const PKG = k => PACKAGES[k];

export const actions = {
  bk: d => {
    if (d.f === 'addPt') { draft.addPt = !draft.addPt; return; }
    draft[d.f] = d.v;
    if (d.f === 'date') draft.slot = '';
  },
  bkSel: (d, el) => { draft[d.f] = el.value; },
  bkAgree: (d, el) => { draft.agree = el.checked; },
  savePt: () => {
    const v = id => document.getElementById(id).value.trim();
    if (!v('np-name') || !v('np-age')) { toast('請填寫姓名與年齡'); return false; }
    const p = { id: 'p' + Date.now(), name: v('np-name'), rel: v('np-rel') || '家人', age: +v('np-age'), mobility: v('np-mob'), cond: v('np-cond') || '無特別病史' };
    S().patients.push(p); draft.pt = p.id; draft.addPt = false; toast('已新增就診人 ' + p.name);
  },
  submitBook: () => {
    const d = draft, c = comp(d.id);
    if (!d || !d.date || !d.slot || !d.pt || !d.agree) { toast('請先完成時段、就診人與同意事項'); return; }
    const id = 'CB' + (S().seq++);
    S().bookings.push({ id, comp: c ? c.id : null, pt: d.pt, pkg: d.pkg, hosp: d.hosp, dept: d.dept, date: d.date, slot: d.slot, rate: c ? c.rate : STD_RATE, status: 'pending', pay: { card: '信用卡', line: 'LINE Pay', apple: 'Apple Pay' }[d.pay], note: d.note.trim(), createdAt: Date.now() });
    draft = null;
    toast(c ? '付款完成！已通知 ' + c.name + '，通常 2 小時內確認' : '付款完成！平台正在為你媒合陪診師');
    go('booking/' + id);
    return false;
  },
  confirmBook: () => actions.submitBook(),
};

