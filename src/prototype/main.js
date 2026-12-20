// CareBridge 陪診媒合 App：互動原型
// 三個視角（家屬端、陪診師端、平台後台）都在這個檔案裡。
// 示範資料存在瀏覽器的 localStorage，不會傳到任何伺服器。
import './style.css';

const KEY = 'carebridge-demo-v1';
const W = '日一二三四五六';
const COMM = 0.25, FEE = 0.025, STD = 800;
const pad = n => String(n).padStart(2, '0');
const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const fd = s => { const d = parse(s); return (d.getMonth() + 1) + '/' + d.getDate() + '（' + W[d.getDay()] + '）'; };
const wd = s => parse(s).getDay();
const DATES = (() => { const a = []; for (let i = 1; a.length < 10; i++) { const d = new Date(2026, 8, 25 + i); if (d.getDay() >= 1 && d.getDay() <= 5) a.push(iso(d)); } return a; })();
const SLOT = { am: ['上午診', '09:00'], pm: ['下午診', '14:00'], ev: ['夜診', '18:30'] };
const HOSP = ['北醫附醫', '萬芳醫院', '雙和醫院', '台大醫院', '台北榮總', '馬偕醫院'];
const DEPT = ['心臟內科', '新陳代謝科', '骨科', '神經內科', '眼科', '腎臟科', '胸腔內科', '家醫科', '影像醫學部'];
const PKG = {
  h2: { name: '2 小時陪診', hours: 2, icon: 'clock', desc: '慢性病回診、拿處方箋', inc: ['醫院大廳會合、協助掛號報到', '候診陪伴、陪同進診間', '協助提問、記錄醫囑', '領藥、確認下次回診'] },
  h3: { name: '3 小時陪診', hours: 3, icon: 'clock', hot: true, desc: '一般門診＋抽血或簡單檢查', inc: ['2 小時陪診全部內容', '陪同抽血、X 光等簡單檢查', '確認檢查前準備事項'] },
  half: { name: '半天陪診', hours: 4, icon: 'sun', desc: '門診加多項檢查、跑多個櫃台', inc: ['3 小時陪診全部內容', '多項檢查排程與陪同', '批價、預約下次檢查'] },
  full: { name: '全天陪診', hours: 8, icon: 'calendar', desc: '多科別、大型檢查、術前評估', inc: ['半天陪診全部內容', '跨科別看診陪同', '午餐時段陪伴（餐費另計）'] },
  report: { name: '代取報告', hours: 1.5, icon: 'file', desc: '代領報告、影像光碟，拍照回傳', inc: ['代至櫃台領取報告或光碟', '拍照上傳給家屬', '依指示送達或寄出（郵資另計）'] },
  ask: { name: '代問診', hours: 2, icon: 'chat', off: true, desc: '長輩不到場、代向醫師說明病情', inc: [] }
};
const NOTINC = ['接送交通', '醫療判斷或建議', '代簽重大醫療同意書', '換藥、抽痰等侵入性照護'];
const ST = { open: ['待接單', 'amber'], pending: ['待確認', 'amber'], accepted: ['待服務', 'jade'], met: ['服務中', 'jade'], visiting: ['服務中', 'jade'], pharmacy: ['服務中', 'jade'], reported: ['待評價', 'ink'], done: ['已完成', 'muted'], declined: ['陪診師婉拒', 'rose'], cancelled: ['已取消', 'muted'] };
const RF = [['doc', '醫師主要判斷'], ['med', '用藥是否調整'], ['watch', '回家需觀察的症狀'], ['early', '何時需提前就醫'], ['next', '下次回診日期'], ['prep', '檢查前注意事項']];
const RF_R = [['items', '取得的報告／項目'], ['handover', '交付方式'], ['note', '備註']];
const REQ = { doc: 1, med: 1, next: 1, items: 1, handover: 1 };
const RTAGS = ['醫囑記得很清楚', '很有耐心', '準時', '溝通順暢', '長輩很喜歡'];
const CREASONS = ['遲到或未到', '紀錄內容不清楚', '服務態度', '超出服務範圍', '其他'];
const COURSES = ['看診陪同流程', '看診紀錄怎麼寫', '緊急狀況處理', '與長輩溝通'];
const QUIZ = [
  ['長輩問你：「這個藥可以先停嗎？」你應該？', ['依自己所學回答', '請長輩直接問醫師，並記錄醫師的回答', '請長輩自己決定'], 1],
  ['候診時長輩突然胸痛、冒冷汗，第一步是？', ['立即通知院內醫護人員', '先打給家屬問意見', '扶長輩去藥局'], 0],
  ['家屬說：「下次直接轉帳給你比較便宜。」你應該？', ['答應，雙方都省錢', '婉拒，所有交易都須透過平台', '收一半就好'], 1]
];
const TESTI = [['張小姐・女兒', '媽媽第一次做胃鏡很緊張，陪診師一路解釋流程，報告也幫忙問得很清楚。', 5], ['劉先生・兒子', '人在新竹上班，看完診半小時就收到紀錄，連要空腹幾小時都寫了。', 5]];
const nt = n => 'NT$' + Math.round(n).toLocaleString('en-US');
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const clock = () => { const d = new Date(); return '今天 ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };
const total = o => o.rate * o.hours;
const mask = n => n[0] + '○○';

const ICON = {
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8 14h2M12 14h2M16 14h1M8 17h2M12 17h2"/>',
  doc: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/>',
  file: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 14l2 2 4-4"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
  inbox: '<path d="M4 13l2-8h12l2 8v6H4z"/><path d="M4 13h5l1 2h4l1-2h5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h8M8 13h5"/>',
  wallet: '<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M3 10h18M16 15h2"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  pin: '<path d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  cap: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  refresh: '<path d="M20 12a8 8 0 1 1-2.3-5.7L20 8"/><path d="M20 3v5h-5"/>',
  down: '<path d="M6 9l6 6 6-6"/>'
};
const icon = (n, c) => '<svg class="i' + (c ? ' ' + c : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + ICON[n] + '</svg>';

/* =================== 示範資料 =================== */
function seed() {
  const C = (id, name, dept, year, rate, rating, reviews, done, tags, bio, slots, extra) => Object.assign({ id, name, school: '臺北醫學大學', dept, year, rate, rating, reviews, done, tags, bio, slots, verified: true, courses: [true, true, true, true], trained: true, onTime: 98 }, extra || {});
  return {
    role: 'family',
    fam: { tab: 'home', stack: [], draft: null, rate: { n: 0, tags: [], text: '' }, cancelArm: false, filter: 'all', addPt: false, cp: { reason: '', text: '' }, pay: 'card' },
    comp: { id: 'c1', tab: 'hall', stack: [], rec: {}, hallTab: 'hall', taskTab: 'active', quiz: {} },
    admin: { tab: 'overview' },
    seq: 10241, withdrawn: {},
    patients: [
      { id: 'e1', name: '王秀英', rel: '母親', sex: '女', age: 78, cond: '高血壓、第二型糖尿病', mobility: '可自行行走' },
      { id: 'e2', name: '陳金水', rel: '父親', sex: '男', age: 81, cond: '退化性膝關節炎', mobility: '使用助行器' }
    ],
    companions: [
      C('c1', '林予安', '醫學系', '五年級', 850, 4.9, 23, 24, ['台語', '慢性病回診', '有耐心'], '外婆也是我陪著回診的，習慣先把要問醫師的事列好，看完診當天就把紀錄整理給家屬。', { 1: ['am', 'pm'], 2: ['pm'], 3: ['am'], 4: ['am', 'pm'], 5: ['ev'] }),
      C('c2', '張詠晴', '藥學系', '四年級', 800, 4.8, 15, 16, ['用藥說明', '日文'], '藥學背景，特別會幫長輩整理用藥變化和服藥時間。', { 1: ['am'], 2: ['am', 'pm'], 3: ['pm'], 5: ['am', 'pm'] }),
      C('c3', '黃柏睿', '醫學系', '六年級', 950, 5.0, 9, 9, ['神經內科見習', '台語'], '正在醫院見習，熟悉院內動線，能把檢查流程講清楚。', { 2: ['am'], 4: ['pm', 'ev'], 5: ['am'] }, { onTime: 100 }),
      C('c4', '吳心妤', '護理學系', '四年級', 800, 4.7, 31, 33, ['輪椅推行', '細心'], '陪過三十多位長輩看診，擅長安撫緊張的長輩。', { 1: ['pm', 'ev'], 3: ['am', 'pm'], 4: ['am'], 5: ['pm'] }, { onTime: 96 }),
      C('c5', '陳冠廷', '牙醫學系', '三年級', 800, 0, 0, 0, ['口腔衛教'], '新加入，希望多了解長輩就醫的真實情況。', { 1: ['am', 'pm'], 2: ['am', 'pm'], 3: ['am', 'pm'], 4: ['am', 'pm'], 5: ['am', 'pm'] }, { verified: false, trained: false, courses: [true, false, false, false], onTime: 0 })
    ],
    orders: [
      { id: 'PB10231', fam: 'me', pt: 'e2', pkg: 'h3', hosp: '萬芳醫院', dept: '骨科', date: '2026-09-09', slot: 'pm', hours: 3, rate: 800, assign: 'self', compId: 'c4', q: '膝蓋打玻尿酸的效果大概多久？', pay: 'LINE Pay', status: 'done',
        log: { pending: '9/5 21:10', accepted: '9/5 22:02', met: '9/9 13:48', visiting: '9/9 14:05', pharmacy: '9/9 15:20', reported: '9/9 17:32', done: '9/9 20:15' },
        record: { doc: '右膝退化第三期，目前不需手術', med: '止痛藥改為需要時再吃；維持復健', watch: '膝蓋紅腫發熱、無法站立', early: '跌倒或膝蓋突然腫脹', next: '12/2（三）下午診', prep: '回診前一週照膝蓋 X 光（已預約）' },
        rating: { n: 4, tags: ['很有耐心'], text: '爸爸說陪的人很溫柔，下次想再找她。' }, famRating: 5 },
      { id: 'PB10234', fam: 'me', pt: 'e1', pkg: 'h3', hosp: '北醫附醫', dept: '心臟內科', date: '2026-09-11', slot: 'am', hours: 3, rate: 850, assign: 'self', compId: 'c1', q: '最近早上血壓偏高，藥需要調整嗎？', pay: '信用卡', status: 'done',
        log: { pending: '9/8 12:30', accepted: '9/8 13:05', met: '9/11 08:47', visiting: '9/11 09:02', pharmacy: '9/11 10:40', reported: '9/11 12:10', done: '9/11 19:22' },
        record: { doc: '血壓控制尚可，心電圖與上次相比無明顯變化', med: '降壓藥維持原劑量；利尿劑改為早上服用，避免夜間頻尿', watch: '腳踝水腫、夜間躺下會喘', early: '胸悶持續超過 15 分鐘，或收縮壓持續高於 180', next: '10/23（五）上午診', prep: '抽血前空腹 8 小時，降壓藥照常服用' },
        rating: { n: 5, tags: ['醫囑記得很清楚', '很有耐心'], text: '以前都要打電話問媽媽醫生說什麼，這次紀錄一目了然。' }, famRating: 5 },
      { id: 'PB10236', fam: 'me', pt: 'e2', pkg: 'h2', hosp: '萬芳醫院', dept: '骨科', date: '2026-10-01', slot: 'am', hours: 2, rate: 850, assign: 'self', compId: 'c1', q: '', pay: '信用卡', status: 'accepted', log: { pending: '9/22 20:41', accepted: '9/22 21:03' } },
      { id: 'PB10238', fam: '林先生', ptInfo: { name: '林美珠', sex: '女', age: 82, cond: '帕金森氏症', mobility: '使用輪椅' }, pkg: 'half', hosp: '台大醫院', dept: '神經內科', date: '2026-09-29', slot: 'am', hours: 4, rate: STD, assign: 'platform', compId: null, q: '最近手抖變嚴重，需要調整劑量嗎？', pay: 'LINE Pay', status: 'open', log: { open: '今天 08:12' } },
      { id: 'PB10239', fam: '周小姐', ptInfo: { name: '周文雄', sex: '男', age: 75, cond: '肺結節追蹤', mobility: '可自行行走' }, pkg: 'report', hosp: '北醫附醫', dept: '影像醫學部', date: '2026-09-30', slot: 'pm', hours: 1.5, rate: STD, assign: 'platform', compId: null, q: '領 CT 報告與光碟，拍照後寄到家裡', pay: '信用卡', status: 'open', log: { open: '今天 09:40' } },
      { id: 'PB10240', fam: '黃先生', ptInfo: { name: '黃阿滿', sex: '女', age: 86, cond: '慢性腎臟病第三期', mobility: '可自行行走，走久會喘' }, pkg: 'h3', hosp: '北醫附醫', dept: '腎臟科', date: '2026-09-30', slot: 'am', hours: 3, rate: 850, assign: 'self', compId: 'c1', q: '腎功能指數有沒有變差？飲食要注意什麼？', pay: '信用卡', status: 'pending', log: { pending: '今天 10:05' } }
    ]
  };
}

let S;
try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; }
if (!S || !S.orders) S = seed();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } };

const $ = id => document.getElementById(id);
const comp = id => S.companions.find(c => c.id === id);
const order = id => S.orders.find(o => o.id === id);
const pt = o => o.ptInfo || S.patients.find(p => p.id === o.pt);
const credit = c => c.reviews ? Math.min(100, Math.round(55 + c.rating * 7 + Math.min(c.done, 40) / 4)) : null;
const chip = st => '<span class="chip ' + ST[st][1] + '">' + ST[st][0] + '</span>';
const byDate = (a, b) => (a.date + a.slot).localeCompare(b.date + b.slot);
const flowOf = o => [o.assign === 'platform' ? 'open' : 'pending'].concat(o.pkg === 'report' ? ['accepted', 'met', 'reported', 'done'] : ['accepted', 'met', 'visiting', 'pharmacy', 'reported', 'done']);
const LBL = o => o.pkg === 'report'
  ? { open: '已付款，平台媒合中', pending: '已付款，等待陪診師確認', accepted: '陪診師已接單', met: '已到院，前往櫃台', reported: '報告已回傳', done: '已評價・平台撥款' }
  : { open: '已付款，平台媒合中', pending: '已付款，等待陪診師確認', accepted: '陪診師已接單', met: '醫院現場會合', visiting: '陪同看診中', pharmacy: '領藥・確認下次回診', reported: '看診紀錄已回傳', done: '已評價・平台撥款' };
const fieldsOf = o => o.pkg === 'report' ? RF_R : RF;
const ACTIVE = ['accepted', 'met', 'visiting', 'pharmacy'];
let toastMsg = '', modal = null, resetArm = false;
const toast = m => { toastMsg = m; };
const top = side => S[side].stack[S[side].stack.length - 1];
const push = (side, v) => { S[side].stack.push(v); };

function available(d) {
  const day = wd(d.date);
  return S.companions.filter(c => c.verified === true && c.trained
    && (c.slots[day] || []).includes(d.slot)
    && !S.orders.some(o => o.compId === c.id && o.date === d.date && o.slot === d.slot && !['cancelled', 'declined'].includes(o.status)));
}
const busy = (c, o) => S.orders.some(x => x !== o && x.compId === c.id && x.date === o.date && x.slot === o.slot && !['cancelled', 'declined', 'done'].includes(x.status));

function orderRow(o, who) {
  const dt = parse(o.date), p = pt(o), c = comp(o.compId);
  const sub = who === 'fam' ? PKG[o.pkg].name + '・' + p.name + (c ? '・' + c.name : '・平台媒合中') : PKG[o.pkg].name + '・' + SLOT[o.slot][1] + '・' + mask(p.name);
  return '<button class="row" data-act="' + (who === 'fam' ? 'openOrder' : 'openJob') + '" data-id="' + o.id + '"><div class="date"><b>' + (dt.getMonth() + 1) + '/' + dt.getDate() + '</b><small>週' + W[dt.getDay()] + '</small></div><div class="mid"><b>' + o.hosp + '・' + o.dept + '</b><small>' + sub + '</small></div>' + chip(o.status) + '</button>';
}

function recordHTML(o) {
  const p = pt(o), c = comp(o.compId);
  return '<article class="record"><header><b>' + (o.pkg === 'report' ? '代取報告回報' : '看診紀錄') + '</b><small>' + fd(o.date) + '・' + o.hosp + ' ' + o.dept + '</small></header>'
    + '<p class="rmeta">' + p.name + '・陪診師 ' + c.name + '（' + c.dept + c.year + '）・回傳於 ' + (o.log.reported || '') + '</p><dl>'
    + fieldsOf(o).map(([k, l]) => '<div><dt>' + l + '</dt><dd>' + (esc(o.record[k]) || '—') + '</dd></div>').join('')
    + '</dl><p class="rfoot">本紀錄為陪診師轉述醫師說明，不構成醫療建議；如有疑問請洽原診治醫師。</p></article>';
}
const stars = n => '<span class="starline">' + '★'.repeat(n) + '<span style="opacity:.25">' + '★'.repeat(5 - n) + '</span></span>';
const scopeHTML = () => '<div class="scope"><div class="y"><b>✓ 包含</b><ul><li>掛號與報到</li><li>候診陪伴、陪同進診間</li><li>協助提問、記錄醫囑</li><li>領藥、確認下次回診</li></ul></div><div class="n"><b>✕ 不包含</b><ul>' + NOTINC.map(x => '<li>' + x + '</li>').join('') + '</ul></div></div>';
const minPrice = k => nt(Math.min(...S.companions.filter(c => c.verified === true).map(c => c.rate), STD) * PKG[k].hours);

/* =================== 家屬端 =================== */
function famScreen() {
  const v = top('fam');
  const tabs = [['home', '首頁', 'home'], ['orders', '訂單', 'cal'], ['records', '紀錄', 'doc'], ['me', '我的', 'user']];
  const act = S.orders.filter(o => o.fam === 'me' && (o.status === 'reported' || o.status === 'declined')).length;
  if (v) {
    if (v.name === 'pkg') return pkgScreen(v.k);
    if (v.name === 'profile') return profileScreen(v.id);
    if (v.name === 'book') return bookScreen();
    if (v.name === 'pickComp') return pickScreen();
    if (v.name === 'order') return famOrder(v.id);
    if (v.name === 'record') { const o = order(v.id); return { key: 'rec' + v.id, title: '看診紀錄', back: true, body: recordHTML(o) + '<div class="card"><div style="display:flex;justify-content:space-between;align-items:center"><b>用藥與回診提醒</b><span class="chip muted">即將推出</span></div><small class="mut">之後可依這份紀錄自動設定服藥與回診提醒。</small></div><button class="btn ghost block" data-act="openOrder" data-id="' + o.id + '">查看訂單</button>' }; }
  }
  const t = S.fam.tab, mine = S.orders.filter(o => o.fam === 'me');
  let body = '', title = 'CareBridge', bare = false;
  if (t === 'home') {
    bare = true;
    const active = mine.filter(o => !['done', 'cancelled'].includes(o.status)).sort(byDate);
    const rec = S.companions.filter(c => c.verified === true).sort((a, b) => credit(b) - credit(a));
    body = '<div class="city"><b>' + icon('pin', 's') + '台北市' + icon('down', 's') + '</b><small>目前優先服務北醫附醫周邊</small></div>'
      + '<div class="hero"><h2>爸媽看病，<br>有醫學生陪著。</h2><p>看完診當天，收到一份看得懂的看診紀錄。</p><button class="btn pill" data-act="newBook" data-k="h3">立即預約</button></div>'
      + '<div class="trust"><div>' + icon('cap') + '醫學生實名驗證</div><div>' + icon('doc') + '標準化看診紀錄</div><div>' + icon('lock') + '病歷個資加密</div><div>' + icon('refresh') + '24 小時申訴</div></div>'
      + '<div class="sec">服務項目<small>依陪診師時薪 × 時數計價</small></div><div class="pkgs">'
      + Object.keys(PKG).map(k => { const p = PKG[k]; return '<button class="pkg" data-act="openPkg" data-k="' + k + '"' + (p.off ? ' aria-disabled="true"' : '') + '>' + (p.hot ? '<span class="hot">最多人選</span>' : '') + '<span class="ic">' + icon(p.icon) + '</span><b>' + p.name + '</b>' + (p.off ? '<small class="off">評估中</small>' : '<small>' + minPrice(k) + ' 起</small>') + '</button>'; }).join('') + '</div>';
    if (active.length) body += '<div class="sec">進行中的訂單</div>' + active.map(o => orderRow(o, 'fam')).join('');
    body += '<div class="sec">推薦陪診師<small>依綜合信用分排序</small></div><div class="hscroll">'
      + rec.map(c => '<button class="pc" data-act="openProfile" data-id="' + c.id + '"><div class="av">' + c.name[0] + '</div><b>' + c.name + '<span class="vf">已驗證</span></b><small>' + c.dept + ' ' + c.year + '</small><span class="credit">信用分 ' + credit(c) + '</span><small>★ ' + c.rating.toFixed(1) + '・陪診 ' + c.done + ' 次</small></button>').join('') + '</div>'
      + '<div class="sec">服務流程</div><div class="card"><div class="steps4"><div><i>1</i>線上預約付款</div><div><i>2</i>陪診師接單</div><div><i>3</i>醫院大廳會合全程陪同</div><div><i>4</i>當天回傳看診紀錄</div></div></div>'
      + '<div class="sec">家屬怎麼說</div><div class="hscroll">' + mine.filter(o => o.rating && o.rating.text).map(o => ['陳小姐・女兒', o.rating.text, o.rating.n]).concat(TESTI).map(([w, tx, n]) => '<div class="testi">' + stars(n) + '<span>「' + esc(tx) + '」</span><small class="mut">' + w + '</small></div>').join('') + '</div>'
      + '<div class="sec">常見問題</div><div class="card faq">'
      + [['有接送嗎？', '沒有。陪診師會在醫院一樓大廳與長輩會合，全程陪同到領完藥。'], ['陪診師是誰？', '醫學院在學生（目前以北醫為主）。經學校信箱與學生證實名驗證，並通過平台培訓測驗才能接單。'], ['陪診師會給醫療建議嗎？', '不會。陪診師只轉述醫師說明、協助記錄，不做醫療判斷。'], ['「平台指派」和「自己選」差在哪？', '平台指派以標準價 NT$800／小時計，由有空的陪診師接單，通常最快；自己選則依該陪診師自訂時薪。'], ['不滿意怎麼辦？', '服務結束後 24 小時內可在訂單中申訴，查核後退款或重新安排。']].map(([q, a]) => '<details><summary>' + q + '</summary><p>' + a + '</p></details>').join('') + '</div>';
  } else if (t === 'orders') {
    title = '我的訂單';
    const F = [['all', '全部'], ['wait', '待接單'], ['todo', '待服務'], ['rate', '待評價'], ['done', '已完成']];
    const f = S.fam.filter;
    const match = o => f === 'all' || (f === 'wait' && ['open', 'pending', 'declined'].includes(o.status)) || (f === 'todo' && ACTIVE.includes(o.status)) || (f === 'rate' && o.status === 'reported') || (f === 'done' && ['done', 'cancelled'].includes(o.status));
    const list = mine.filter(match).sort((a, b) => byDate(b, a));
    body = '<div class="seg" role="group" aria-label="訂單篩選">' + F.map(([k, l]) => '<button data-act="famFilter" data-v="' + k + '" aria-pressed="' + (f === k) + '">' + l + '</button>').join('') + '</div>'
      + (list.length ? list.map(o => orderRow(o, 'fam')).join('') : '<p class="empty">這裡沒有訂單</p>') + '<button class="btn primary block" data-act="newBook" data-k="h3">＋ 預約陪診</button>';
  } else if (t === 'records') {
    title = '看診紀錄';
    const recs = mine.filter(o => o.record).sort((a, b) => byDate(b, a));
    body = recs.length ? recs.map(o => { const p = pt(o); return '<button class="card" data-act="openRecord" data-id="' + o.id + '"><div style="display:flex;justify-content:space-between;gap:8px"><b>' + o.hosp + '・' + o.dept + '</b><small class="mut">' + fd(o.date) + '</small></div><small class="mut">' + p.name + '・陪診師 ' + comp(o.compId).name + '</small>' + (o.pkg === 'report' ? '' : '<dl class="kv"><div><dt>醫師判斷</dt><dd>' + esc(o.record.doc) + '</dd></div><div><dt>下次回診</dt><dd>' + esc(o.record.next) + '</dd></div></dl>') + '</button>'; }).join('') : '<p class="empty">看完診後，陪診師回傳的紀錄會出現在這裡</p>';
  } else {
    title = '我的';
    body = '<div class="card" style="grid-template-columns:auto 1fr;align-items:center"><div class="av">怡</div><div><b>陳怡君</b><br><small class="mut">0912-***-678・子女帳號</small></div></div>'
      + '<div class="card"><b>就診人管理</b>' + S.patients.map(p => '<div class="listrow"><span>' + esc(p.name) + '（' + esc(p.rel) + '，' + p.age + ' 歲）<small>' + esc(p.cond) + '・' + esc(p.mobility) + '</small></span></div>').join('') + ptForm() + '</div>'
      + '<div class="card"><b>付款方式</b><div class="listrow"><span>信用卡 •••• 4242<small>測試卡，不會實際扣款</small></span><span class="ok">預設</span></div><div class="listrow"><span>LINE Pay</span></div></div>'
      + '<div class="card"><b>服務範圍</b>' + scopeHTML() + '</div>'
      + '<div class="card"><b>聯絡客服</b><small class="mut">LINE 官方帳號（示範）・週一至週六 08:00–20:00</small></div>';
  }
  return { key: 'fam-' + t, title, bare, body, tabs, tab: t, tabAct: 'famTab', badge: { orders: act } };
}

function ptForm() {
  if (!S.fam.addPt) return '<button class="link" data-act="addPt" style="justify-self:start">＋ 新增就診人</button>';
  return '<div class="form" style="border-top:1px solid var(--line);padding-top:10px"><div class="fgrid"><div><label class="fl" for="pt-name">姓名</label><input type="text" id="pt-name" placeholder="例：陳阿嬌"></div><div><label class="fl" for="pt-rel">關係</label><input type="text" id="pt-rel" placeholder="例：外婆"></div><div><label class="fl" for="pt-age">年齡</label><input type="number" id="pt-age" min="40" max="110" placeholder="80"></div><div><label class="fl" for="pt-mob">行動能力</label><select id="pt-mob"><option>可自行行走</option><option>使用助行器</option><option>使用輪椅（可自行移位）</option></select></div></div><label class="fl" for="pt-cond">病史／注意事項</label><input type="text" id="pt-cond" placeholder="例：糖尿病、聽力較差"><small class="mut xs">需移位、如廁協助或臥床的長輩，目前請改找長照或照服員服務。</small><div class="two"><button class="btn ghost sm" data-act="addPtNo">取消</button><button class="btn primary sm" data-act="savePt">儲存就診人</button></div></div>';
}

function pkgScreen(k) {
  const p = PKG[k];
  let body = '<div class="card" style="justify-items:start"><span class="pkg" style="border:0;padding:0;background:none"><span class="ic">' + icon(p.icon) + '</span></span><h2 style="font-size:1.3rem">' + p.name + '</h2><p class="mut" style="font-size:.88rem">' + p.desc + '</p>'
    + (p.off ? '<span class="chip amber" style="justify-self:start">評估中</span>' : '<div><b class="num" style="color:var(--rose);font-size:1.3rem">' + minPrice(k) + '</b> <small class="mut">起／' + p.hours + ' 小時</small></div>') + '</div>';
  if (p.off) {
    body += '<div class="warn">代問診需要陪診師在長輩不在場時向醫師轉述病情，涉及醫學生可執行範圍與個資，正在請律師確認，暫不開放預約。</div>';
    return { key: 'pkg' + k, title: '服務說明', back: true, body };
  }
  body += '<div class="card"><b>服務內容</b><ul class="inc">' + p.inc.map(x => '<li>' + x + '</li>').join('') + '</ul></div>'
    + '<div class="card"><b>不包含</b><ul class="inc no">' + NOTINC.map(x => '<li>' + x + '</li>').join('') + '</ul></div>'
    + '<div class="card"><b>怎麼計價</b><p style="font-size:.86rem">陪診師時薪 × ' + p.hours + ' 小時。選「平台指派」以標準價 NT$800／小時計；自己選則依陪診師自訂時薪（NT$800–950）。超時以每 30 分鐘計，服務後補收。</p></div>';
  return { key: 'pkg' + k, title: '服務說明', back: true, body, foot: '<div class="sum"><small>' + p.name + '</small><b>' + minPrice(k) + ' 起</b></div><button class="btn primary pill" data-act="newBook" data-k="' + k + '">預約此服務</button>' };
}

function profileScreen(id) {
  const c = comp(id), got = S.orders.filter(o => o.compId === id && o.rating);
  const body = '<div class="card" style="justify-items:center;text-align:center"><div class="av lg">' + c.name[0] + '</div><b style="font-size:1.15rem">' + c.name + '<span class="vf">已驗證</span></b><small class="mut">' + c.school + '・' + c.dept + ' ' + c.year + '</small>'
    + '<div class="stats" style="width:100%"><div><b style="color:var(--jade)">' + credit(c) + '</b><small>信用分</small></div><div><b>★ ' + c.rating.toFixed(1) + '</b><small>' + c.reviews + ' 則評價</small></div><div><b>' + c.done + '</b><small>陪診次數</small></div></div></div>'
    + '<div class="card"><b>關於我</b><p class="bio">' + c.bio + '</p><div class="tags">' + c.tags.map(t => '<span>' + t + '</span>').join('') + '</div></div>'
    + '<div class="card"><b>每週可預約時段</b>' + slotGrid(c, false) + '</div>'
    + '<div class="card"><b>家屬評價</b>' + (got.length ? got.map(o => '<div class="listrow" style="display:block">' + stars(o.rating.n) + (o.rating.text ? '<small>「' + esc(o.rating.text) + '」</small>' : '') + '</div>').join('') : '<small class="mut">平台上累積 ' + c.reviews + ' 則評價，平均 ' + c.rating.toFixed(1) + ' 星。</small>') + '</div>';
  return { key: 'prof' + id, title: '陪診師檔案', back: true, body, foot: '<div class="sum"><small>時薪</small><b>' + nt(c.rate) + '</b></div><button class="btn primary pill" data-act="bookWith" data-id="' + id + '">指定 ' + c.name + ' 陪診</button>' };
}

function slotGrid(c, edit) {
  return '<div class="slotgrid"><span></span>' + [1, 2, 3, 4, 5].map(d => '<span class="h">週' + W[d] + '</span>').join('')
    + Object.keys(SLOT).map(s => '<span class="h" style="text-align:left">' + SLOT[s][0] + '</span>' + [1, 2, 3, 4, 5].map(d => { const on = (c.slots[d] || []).includes(s); return edit ? '<button data-act="slot" data-d="' + d + '" data-s="' + s + '" aria-pressed="' + on + '" aria-label="週' + W[d] + SLOT[s][0] + '">' + (on ? '可接' : '—') + '</button>' : '<span class="v' + (on ? ' on' : '') + '">' + (on ? '可約' : '—') + '</span>'; }).join('')).join('') + '</div>';
}

function draftRate(d) { const c = d.assign === 'self' && d.compId ? comp(d.compId) : null; return c ? c.rate : STD; }

function bookScreen() {
  const d = S.fam.draft, P = PKG[d.pkg], rate = draftRate(d), sum = rate * P.hours;
  const avail = available(d), c = d.compId ? comp(d.compId) : null;
  const cOk = d.assign === 'platform' || (c && avail.includes(c));
  let body = '<div class="card"><b>服務項目</b><div class="chips scroll">' + Object.keys(PKG).filter(k => !PKG[k].off).map(k => '<button class="c" data-act="dset" data-f="pkg" data-v="' + k + '" aria-pressed="' + (d.pkg === k) + '">' + PKG[k].name + '</button>').join('') + '</div><small class="mut xs">' + P.desc + '・預估 ' + P.hours + ' 小時</small></div>';
  body += '<div class="card"><b>就診資訊</b><div class="fgrid"><div><label class="fl" for="bk-hosp">醫院</label><select id="bk-hosp">' + HOSP.map(h => '<option' + (h === d.hosp ? ' selected' : '') + '>' + h + '</option>').join('') + '</select></div><div><label class="fl" for="bk-dept">科別</label><select id="bk-dept">' + DEPT.map(h => '<option' + (h === d.dept ? ' selected' : '') + '>' + h + '</option>').join('') + '</select></div></div>'
    + '<span class="fl">日期</span><div class="chips scroll">' + DATES.map(x => { const dt = parse(x); return '<button class="dc" data-act="dset" data-f="date" data-v="' + x + '" aria-pressed="' + (d.date === x) + '"><small>週' + W[dt.getDay()] + '</small><b>' + (dt.getMonth() + 1) + '/' + dt.getDate() + '</b></button>'; }).join('') + '</div>'
    + '<span class="fl">時段</span><div class="chips">' + Object.keys(SLOT).map(k => '<button class="c" data-act="dset" data-f="slot" data-v="' + k + '" aria-pressed="' + (d.slot === k) + '">' + SLOT[k][0] + ' ' + SLOT[k][1] + '</button>').join('') + '</div></div>';
  body += '<div class="card"><b>就診人</b><div class="chips">' + S.patients.map(p => '<button class="c" data-act="dset" data-f="pt" data-v="' + p.id + '" aria-pressed="' + (d.pt === p.id) + '">' + esc(p.name) + '（' + esc(p.rel) + '）</button>').join('') + '</div>'
    + (function () { const p = S.patients.find(x => x.id === d.pt); return p ? '<small class="mut xs">' + p.sex + '・' + p.age + ' 歲・' + esc(p.mobility) + '・' + esc(p.cond) + '</small>' : ''; })() + ptForm() + '</div>';
  body += '<div class="card"><b>陪診師</b><div class="seg" role="group"><button data-act="dset" data-f="assign" data-v="platform" aria-pressed="' + (d.assign === 'platform') + '">平台指派（最快）</button><button data-act="dset" data-f="assign" data-v="self" aria-pressed="' + (d.assign === 'self') + '">自己選</button></div>';
  if (d.assign === 'platform') body += '<small class="mut xs">由這個時段有空的陪診師接單，標準價 NT$800／小時。目前有 ' + avail.length + ' 位陪診師有空。</small>';
  else body += c ? '<button class="pickrow" data-act="openPick"><div class="av sm">' + c.name[0] + '</div><div><b>' + c.name + '</b> <span class="credit">信用分 ' + credit(c) + '</span><br><small class="mut">' + c.dept + ' ' + c.year + '・' + nt(c.rate) + '／時</small></div><span class="link">更換</span></button>' + (avail.includes(c) ? '' : '<div class="warn">' + c.name + ' 這個時段沒空，請換時段或改選其他人。</div>') : '<button class="btn ghost block" data-act="openPick">選擇陪診師（' + avail.length + ' 位有空）</button>';
  body += '</div>';
  body += '<div class="card"><label class="fl" for="bk-q" style="color:var(--ink);font-size:.95rem">需求備註</label><textarea id="bk-q" rows="3" placeholder="' + (d.pkg === 'report' ? '例：領 CT 報告與光碟，拍照後寄到家裡' : '想請陪診師幫忙問醫師的問題，例如：晚上常咳嗽，藥需要調整嗎？') + '">' + esc(d.q) + '</textarea></div>';
  body += '<div class="card"><b>費用明細</b><div class="bill"><div><span>' + P.name + '（' + nt(rate) + ' × ' + P.hours + ' 小時）</span><span class="n">' + nt(sum) + '</span></div><div><span>平台服務費</span><span class="n">已內含</span></div><div><span>合計</span><span class="n">' + nt(sum) + '</span></div></div>'
    + '<label class="agree" for="bk-agree"><input type="checkbox" id="bk-agree"' + (d.agree ? ' checked' : '') + '><span>我已閱讀服務範圍：陪診師不接送、不提供醫療判斷；陪診師接單前可免費取消。</span></label></div>';
  return { key: 'book', title: '預約陪診', back: true, body, foot: '<div class="sum"><small>合計</small><b>' + nt(sum) + '</b></div><button class="btn primary pill" id="bk-go" data-act="openPay"' + (cOk && d.pt ? '' : ' disabled') + '>立即預約</button>' };
}

function pickScreen() {
  const d = S.fam.draft, P = PKG[d.pkg];
  const list = available(d).sort((a, b) => d.sort === 'price' ? a.rate - b.rate : credit(b) - credit(a));
  let body = '<div class="info">' + fd(d.date) + ' ' + SLOT[d.slot][0] + '・' + d.hosp + '・' + P.name + '</div>'
    + '<div class="seg" role="group" aria-label="排序"><button data-act="dset" data-f="sort" data-v="credit" aria-pressed="' + (d.sort !== 'price') + '">綜合信用分</button><button data-act="dset" data-f="sort" data-v="price" aria-pressed="' + (d.sort === 'price') + '">價格低到高</button></div>';
  body += list.length ? list.map(c => '<article class="cc' + (d.compId === c.id ? ' sel' : '') + '"><div class="cc-top"><div class="av">' + c.name[0] + '</div><div class="cc-id"><span><b>' + c.name + '</b><span class="vf">已驗證</span></span><small>' + c.dept + ' ' + c.year + '</small></div><div class="cc-price"><b>' + nt(c.rate) + '</b><small>每小時</small></div></div>'
    + '<div class="cc-meta"><span class="credit">信用分 ' + credit(c) + '</span><span class="star">★ ' + c.rating.toFixed(1) + '</span><span>陪診 ' + c.done + ' 次</span><span>準時率 ' + c.onTime + '%</span></div>'
    + '<div class="tags">' + c.tags.map(t => '<span>' + t + '</span>').join('') + '</div><p class="bio">' + c.bio + '</p>'
    + '<button class="btn primary block" data-act="pickComp" data-id="' + c.id + '">選擇・' + nt(c.rate * P.hours) + '</button></article>').join('') : '<p class="empty">這個時段沒有可接案的陪診師，請返回更換時段，或改用平台指派。</p>';
  return { key: 'pick', title: '選擇陪診師', back: true, body };
}

function famOrder(id) {
  const o = order(id), c = comp(o.compId), p = pt(o), F = flowOf(o), i = F.indexOf(o.status), L = LBL(o);
  const B = {
    open: ['amber', '平台媒合中', '已通知這個時段有空的陪診師，通常 30 分鐘內會有人接單'],
    pending: ['amber', '等待 ' + (c && c.name) + ' 確認', '陪診師通常會在 2 小時內回覆'],
    accepted: ['jade', (c && c.name) + ' 已接單', fd(o.date) + ' ' + SLOT[o.slot][1] + ' 前 15 分鐘在醫院一樓大廳會合'],
    met: ['jade', o.pkg === 'report' ? '陪診師已到院' : '已和長輩會合', '正在協助報到'],
    visiting: ['jade', '陪同看診中', '看完診後會回傳看診紀錄給你'],
    pharmacy: ['jade', '正在領藥', '陪診師正在確認用藥與下次回診'],
    reported: ['ink', o.pkg === 'report' ? '報告已回傳' : '看診紀錄已送達', '請確認並評價，評價後平台才會撥款'],
    done: ['muted', '已完成', o.complaint ? '申訴處理中' : '感謝你的評價'],
    declined: ['rose', (c && c.name) + ' 無法接這個時段', '可改由平台指派，或取消並全額退款'],
    cancelled: ['muted', '已取消', nt(total(o)) + ' 已退回原付款方式']
  }[o.status];
  let body = '<div class="banner ' + B[0] + '"><b>' + B[1] + '</b><small>' + B[2] + '</small></div>';
  if (o.status === 'open') body += '<div class="demo"><b>示範提示</b><span>這張訂單已經進到陪診師端的「接單大廳」。</span><button data-act="gotoHall">切換到陪診師端搶單 →</button></div>';
  if (o.status === 'pending') body += '<div class="demo"><b>示範提示</b><span>訂單已送給 ' + c.name + '。</span><button data-act="gotoComp" data-id="' + o.id + '">以 ' + c.name + ' 的身分接單 →</button></div>';
  if (ACTIVE.includes(o.status)) body += '<div class="demo"><b>示範提示</b><span>服務進度由陪診師在現場更新。</span><button data-act="gotoComp" data-id="' + o.id + '">切換到 ' + c.name + ' 推進進度 →</button></div>';
  if (o.status === 'reported') body += recordHTML(o) + rateForm(o);
  if (o.status === 'done' && o.record) {
    body += recordHTML(o) + '<div class="card"><b>你的評價</b>' + stars(o.rating.n) + '<div class="tags">' + o.rating.tags.map(t => '<span>' + t + '</span>').join('') + '</div>' + (o.rating.text ? '<p class="bio">' + esc(o.rating.text) + '</p>' : '') + '<small class="mut">平台已撥款 ' + nt(total(o) * (1 - COMM)) + ' 給 ' + c.name + '</small></div>';
    body += o.complaint ? '<div class="card"><b>申訴紀錄</b><small class="mut">' + o.complaint.reason + (o.complaint.text ? '：' + esc(o.complaint.text) : '') + '・' + o.complaint.at + '</small><span class="chip amber" style="justify-self:start">客服處理中</span></div>' : '<button class="btn ghost block" data-act="openComplain" data-id="' + o.id + '">服務有問題？24 小時內申訴</button>';
  }
  if (F.includes(o.status)) body += '<div class="card"><b>訂單進度</b><ol class="tl">' + F.map((s, k) => '<li class="' + (k < i || o.status === 'done' ? 'done' : k === i ? 'now' : '') + '">' + L[s] + '<small>' + (o.log[s] || '') + '</small></li>').join('') + '</ol></div>';
  if (c) body += '<button class="card pickrow" data-act="openProfile" data-id="' + c.id + '"><div class="av sm">' + c.name[0] + '</div><div><b>' + c.name + '</b><span class="vf">已驗證</span><br><small class="mut">' + c.dept + ' ' + c.year + '・信用分 ' + credit(c) + '</small></div><span class="link">檔案</span></button>';
  body += '<div class="card"><dl class="kv"><div><dt>訂單編號</dt><dd class="num">' + o.id + '</dd></div><div><dt>服務</dt><dd>' + PKG[o.pkg].name + '（' + (o.assign === 'platform' ? '平台指派' : '指定陪診師') + '）</dd></div><div><dt>就診人</dt><dd>' + esc(p.name) + '</dd></div><div><dt>醫院科別</dt><dd>' + o.hosp + '・' + o.dept + '</dd></div><div><dt>時間</dt><dd>' + fd(o.date) + ' ' + SLOT[o.slot][0] + ' ' + SLOT[o.slot][1] + '</dd></div><div><dt>實付</dt><dd>' + nt(total(o)) + '（' + o.pay + '）</dd></div>' + (o.q ? '<div><dt>需求備註</dt><dd>' + esc(o.q) + '</dd></div>' : '') + '</dl></div>';
  if (o.status === 'declined') body += '<button class="btn primary block" data-act="toPlatform" data-id="' + o.id + '">改由平台指派</button><button class="btn danger block" data-act="cancel" data-id="' + o.id + '">取消並全額退款</button>';
  if (['open', 'pending'].includes(o.status)) body += S.fam.cancelArm ? '<div class="warn">確定取消？' + nt(total(o)) + ' 會全額退回。<div class="two" style="margin-top:8px"><button class="btn ghost sm" data-act="cancelNo">保留訂單</button><button class="btn danger sm" data-act="cancel" data-id="' + o.id + '">確定取消</button></div></div>' : '<button class="btn danger block" data-act="cancelArm">取消訂單（免費）</button>';
  return { key: 'order' + id, title: '訂單詳情', back: true, body };
}

function rateForm(o) {
  const r = S.fam.rate, c = comp(o.compId);
  return '<div class="card"><b>評價這次服務</b><div class="stars">' + [1, 2, 3, 4, 5].map(n => '<button data-act="star" data-v="' + n + '" class="' + (n <= r.n ? 'on' : '') + '" aria-label="' + n + ' 顆星">★</button>').join('') + '</div>'
    + '<div class="chips">' + RTAGS.map(t => '<button class="c" data-act="rtag" data-v="' + t + '" aria-pressed="' + r.tags.includes(t) + '">' + t + '</button>').join('') + '</div>'
    + '<textarea id="rt-text" rows="2" placeholder="想對陪診師說的話（選填）">' + esc(r.text) + '</textarea>'
    + '<button class="btn primary block" data-act="submitRating" data-id="' + o.id + '"' + (r.n ? '' : ' disabled') + '>送出評價</button>'
    + '<small class="mut xs">送出後平台扣除 25% 服務費，撥款 ' + nt(total(o) * (1 - COMM)) + ' 給 ' + c.name + '。</small></div>';
}

/* =================== 陪診師端 =================== */
function compScreen() {
  const me = comp(S.comp.id), v = top('comp');
  const pend = S.orders.filter(o => o.compId === me.id && o.status === 'pending').length;
  const tabs = [['hall', '接單', 'inbox'], ['tasks', '任務', 'cal'], ['income', '收入', 'wallet'], ['me', '我的', 'user']];
  if (v) {
    if (v.name === 'job') return jobScreen(v.id);
    if (v.name === 'form') return formScreen(v.id);
    if (v.name === 'slots') return { key: 'slots', title: '接案設定', back: true, body: '<p class="mut" style="font-size:.86rem">點選每週可以接案的時段。家屬「自己選」時只會在這些時段看到你；大廳的平台指派單不受限制。</p>' + slotGrid(me, true) + '<div class="card"><label for="rate-in" style="display:flex;justify-content:space-between"><b>我的時薪</b><b class="num" id="rate-out">' + nt(me.rate) + '</b></label><input type="range" id="rate-in" min="500" max="1500" step="50" value="' + me.rate + '"><small class="mut">平台建議 NT$800／小時以上。扣 25% 抽成後實拿 <b class="num" id="rate-net">' + nt(me.rate * (1 - COMM)) + '</b>／小時。平台指派單一律以標準價 NT$800 計。</small></div>' };
    if (v.name === 'exam') return examScreen();
  }
  const mine = S.orders.filter(o => o.compId === me.id);
  const t = S.comp.tab;
  let body = '', title = '陪診師・接單';
  const gate = me.verified !== true || !me.trained;
  if (t === 'hall') {
    const hall = S.orders.filter(o => o.status === 'open' && !busy(me, o)).sort(byDate);
    const des = mine.filter(o => o.status === 'pending').sort(byDate);
    const up = mine.filter(o => ACTIVE.includes(o.status)).length;
    body = '<div class="scorecard"><small>' + me.name + '・' + me.dept + ' ' + me.year + '</small><span class="big">' + (credit(me) || '新人') + '</span><small>綜合信用分' + (credit(me) ? '・排名影響家屬看到你的順序' : '・完成首單後開始計算') + '</small><div class="r"><span>待服務 <b>' + up + '</b></span><span>準時率 <b>' + (me.onTime || '—') + (me.onTime ? '%' : '') + '</b></span><span>★ <b>' + (me.reviews ? me.rating.toFixed(1) : '—') + '</b></span></div></div>';
    if (gate) body += '<div class="warn"><b>還不能接單</b><br>' + (!me.trained ? '請先完成 4 堂入職培訓與測驗。' : '') + (me.verified !== true ? (me.verified === 'rejected' ? '學生證驗證未通過，請重新上傳。' : '身分審核中，平台正在核對學校信箱與學生證。') : '') + '</div>'
      + (!me.trained ? '<button class="btn primary block" data-act="compTab" data-v="me">前往培訓與測驗</button>' : me.verified === false ? '<div class="demo"><b>示範提示</b><span>到平台後台核准這位陪診師。</span><button data-act="role" data-v="admin" data-admintab="comps">前往平台後台 →</button></div>' : '');
    body += '<div class="seg" role="group"><button data-act="hallTab" data-v="hall" aria-pressed="' + (S.comp.hallTab === 'hall') + '">接單大廳（' + hall.length + '）</button><button data-act="hallTab" data-v="des" aria-pressed="' + (S.comp.hallTab === 'des') + '">指定給我（' + des.length + '）</button></div>';
    const list = S.comp.hallTab === 'hall' ? hall : des;
    body += list.length ? list.map(o => hallCard(o, S.comp.hallTab === 'des', gate)).join('') : '<p class="empty">' + (S.comp.hallTab === 'hall' ? '大廳目前沒有新訂單，家屬選「平台指派」時會出現在這裡。' : '目前沒有家屬指定你。') + '</p>';
  } else if (t === 'tasks') {
    title = '我的任務';
    const T = [['active', '待服務'], ['rate', '待評價'], ['done', '已完成']];
    const f = S.comp.taskTab;
    const list = mine.filter(o => f === 'active' ? ACTIVE.includes(o.status) : f === 'rate' ? o.status === 'reported' : o.status === 'done').sort(f === 'active' ? byDate : (a, b) => byDate(b, a));
    body = '<div class="seg" role="group">' + T.map(([k, l]) => '<button data-act="taskTab" data-v="' + k + '" aria-pressed="' + (f === k) + '">' + l + '</button>').join('') + '</div>' + (list.length ? list.map(o => orderRow(o, 'comp')).join('') : '<p class="empty">沒有任務</p>');
  } else if (t === 'income') {
    title = '收入';
    const done = mine.filter(o => o.status === 'done'), wait = mine.filter(o => o.status === 'reported'), up = mine.filter(o => ACTIVE.includes(o.status));
    const sum = a => a.reduce((s, o) => s + total(o) * (1 - COMM), 0);
    const bal = sum(done) - (S.withdrawn[me.id] || 0);
    body = '<div class="scorecard"><small>可提領餘額</small><span class="big">' + nt(bal) + '</span><small>累計收入 ' + nt(sum(done)) + '</small><div class="r"><button class="btn sm" style="background:var(--jade-ink);color:var(--jade)" data-act="withdraw"' + (bal > 0 ? '' : ' disabled') + '>提領</button></div></div>'
      + '<div class="stats"><div><b>' + nt(sum(wait)) + '</b><small>待家屬評價</small></div><div><b>' + nt(sum(up)) + '</b><small>待服務</small></div><div><b>' + done.length + '</b><small>已完成單</small></div></div>'
      + '<div class="card"><b>收入明細</b>' + (done.concat(wait, up).length ? done.concat(wait, up).sort((a, b) => byDate(b, a)).map(o => '<div class="listrow"><span>' + fd(o.date) + ' ' + PKG[o.pkg].name + '<small>家屬付 ' + nt(total(o)) + '・平台 25% ' + nt(total(o) * COMM) + '</small></span><span style="text-align:right"><b class="num">+' + nt(total(o) * (1 - COMM)) + '</b><br>' + chip(o.status) + '</span></div>').join('') : '<p class="empty">還沒有收入</p>') + '</div>'
      + '<small class="mut xs">以獨立接案者身分計酬，平台依法代扣代繳所得。家屬評價後撥入餘額，提領 3 個工作天內入帳。</small>';
  } else {
    title = '我的';
    const vs = me.verified === true ? '<span class="ok">已通過</span>' : me.verified === 'rejected' ? '<span style="color:var(--rose)">未通過</span>' : '<span style="color:var(--amber)">審核中</span>';
    const cr = credit(me);
    body = '<div class="card" style="grid-template-columns:auto 1fr;align-items:center"><div class="av">' + me.name[0] + '</div><div><b>' + me.name + '</b>' + (me.verified === true ? '<span class="vf">已驗證</span>' : '') + '<br><small class="mut">' + me.school + '・' + me.dept + ' ' + me.year + '</small></div></div>'
      + '<div class="card"><b>信用分組成' + (cr ? ' ・ ' + cr : '') + '</b>' + [['家屬評價', me.reviews ? me.rating / 5 : 0, me.reviews ? me.rating.toFixed(1) + ' 星' : '—'], ['準時率', (me.onTime || 0) / 100, me.onTime ? me.onTime + '%' : '—'], ['服務經驗', Math.min(me.done, 40) / 40, me.done + ' 次'], ['申訴紀錄', 1, S.orders.filter(o => o.compId === me.id && o.complaint).length + ' 件']].map(([l, r, v]) => '<div class="listrow"><span>' + l + '</span><span style="display:flex;gap:10px;align-items:center"><span class="meter"><i style="width:' + Math.round(r * 100) + '%"></i></span><small class="num" style="min-width:4em;text-align:right">' + v + '</small></span></div>').join('') + '</div>'
      + '<div class="card"><b>身分驗證</b><div class="listrow"><span>學校信箱<small>b10xxxxxx@tmu.edu.tw</small></span><span class="ok">已驗證</span></div><div class="listrow"><span>學生證正反面</span>' + vs + '</div></div>'
      + '<div class="card"><b>入職培訓</b>' + COURSES.map((x, i) => '<div class="listrow"><span>' + x + '<small>線上課程・約 20 分鐘</small></span>' + (me.courses[i] ? '<span class="ok">已完成</span>' : '<button class="btn primary sm" data-act="course" data-i="' + i + '">上課</button>') + '</div>').join('')
      + '<div class="listrow"><span>結業測驗<small>3 題情境題，全對才能接單</small></span>' + (me.trained ? '<span class="ok">已通過</span>' : '<button class="btn primary sm" data-act="openExam"' + (me.courses.every(Boolean) ? '' : ' disabled') + '>開始測驗</button>') + '</div></div>'
      + '<button class="card pickrow" data-act="openSlots"><span>' + icon('clock') + '</span><div><b>接案時段與時薪</b><br><small class="mut">目前 ' + nt(me.rate) + '／小時・每週 ' + Object.values(me.slots).reduce((s, a) => s + a.length, 0) + ' 個時段</small></div><span class="link">設定</span></button>'
      + '<div class="info">行為守則：只轉述醫師說明、協助記錄，不提供醫療判斷；不代簽重大醫療同意書；不私下收款。</div>';
  }
  return { key: 'comp-' + t + me.id, title, body, tabs, tab: t, tabAct: 'compTab', badge: { hall: pend } };
}

function hallCard(o, designated, gate) {
  const p = pt(o), P = PKG[o.pkg];
  return '<article class="hall"><div class="top"><span class="pkgtag' + (designated ? ' to' : '') + '">' + (designated ? '指定・' : '') + P.name + '</span><span class="plus">+' + nt(total(o) * (1 - COMM)) + '</span></div>'
    + '<span class="when">' + fd(o.date) + ' ' + SLOT[o.slot][0] + ' ' + SLOT[o.slot][1] + '</span><span class="where">' + o.hosp + '・' + o.dept + '・' + o.hours + ' 小時</span>'
    + '<span class="who">就診人：' + esc(mask(p.name)) + '・' + p.sex + ' ' + p.age + ' 歲・' + esc(p.mobility) + '・' + esc(p.cond) + '</span>'
    + (o.q ? '<div class="ask"><b>家屬備註</b>' + esc(o.q) + '</div>' : '')
    + (designated ? '<div class="two"><button class="btn ghost" data-act="decline" data-id="' + o.id + '">婉拒</button><button class="btn primary" data-act="accept" data-id="' + o.id + '"' + (gate ? ' disabled' : '') + '>接受</button></div>' : '<button class="btn primary block" data-act="grab" data-id="' + o.id + '"' + (gate ? ' disabled' : '') + '>搶單</button>')
    + '<small class="mut xs">接單後才會顯示就診人全名與家屬聯絡方式</small></article>';
}

function jobScreen(id) {
  const o = order(id), p = pt(o), F = flowOf(o).slice(1, -1), i = F.indexOf(o.status);
  const short = o.pkg === 'report' ? ['接單', '到院', '回傳'] : ['接單', '會合', '看診', '領藥', '紀錄'];
  let body = '<div class="jsteps" style="--n:' + short.length + '">' + short.map((s, k) => '<span class="' + (k <= i || o.status === 'done' ? 'on' : '') + '">' + s + '</span>').join('') + '</div>';
  body += '<div class="card"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><span class="pkgtag">' + PKG[o.pkg].name + '</span>' + chip(o.status) + '</div><dl class="kv"><div><dt>時間</dt><dd>' + fd(o.date) + ' ' + SLOT[o.slot][0] + '，' + SLOT[o.slot][1] + ' 前 15 分鐘到</dd></div><div><dt>地點</dt><dd>' + o.hosp + ' 一樓大廳・' + o.dept + '</dd></div><div><dt>就診人</dt><dd>' + esc(p.name) + '，' + p.sex + ' ' + p.age + ' 歲・' + esc(p.mobility) + '</dd></div><div><dt>病史</dt><dd>' + esc(p.cond) + '</dd></div><div><dt>家屬</dt><dd>' + (o.fam === 'me' ? '陳怡君（子女）' : o.fam) + '・透過 App 訊息聯絡</dd></div><div><dt>收入</dt><dd>' + nt(total(o) * (1 - COMM)) + '</dd></div></dl></div>';
  if (o.q) body += '<div class="ask"><b>家屬備註</b>' + esc(o.q) + '</div>';
  const next = o.pkg === 'report' ? { accepted: '我已到院，前往櫃台' } : { accepted: '我已到院，和長輩會合', met: '已報到，開始陪同看診', visiting: '看診結束，前往領藥' };
  if (next[o.status]) body += '<button class="btn primary block" data-act="advance" data-id="' + o.id + '">' + next[o.status] + '</button>';
  if ((o.pkg === 'report' && o.status === 'met') || o.status === 'pharmacy') body += '<button class="btn primary block" data-act="openForm" data-id="' + o.id + '">' + (o.pkg === 'report' ? '填寫取件回報' : '填寫看診紀錄') + '</button>';
  if (o.status === 'reported' || o.status === 'done') {
    body += recordHTML(o);
    body += o.status === 'reported'
      ? '<div class="banner ink"><b>等待家屬評價</b><small>評價後 ' + nt(total(o) * (1 - COMM)) + ' 撥入你的餘額</small></div>' + (o.fam === 'me' ? '<div class="demo"><b>示範提示</b><span>切換到用戶端查看紀錄並評價。</span><button data-act="gotoFam" data-id="' + o.id + '">以家屬身分查看 →</button></div>' : '')
      : '<div class="card"><b>家屬的評價</b>' + stars(o.rating.n) + (o.rating.text ? '<p class="bio">「' + esc(o.rating.text) + '」</p>' : '') + '<small class="ok">已撥款 ' + nt(total(o) * (1 - COMM)) + '</small></div>';
    body += '<div class="card"><b>評價這次的家屬（雙向評價）</b><div class="stars sm">' + [1, 2, 3, 4, 5].map(n => '<button data-act="rateFam" data-id="' + o.id + '" data-v="' + n + '" class="' + (n <= (o.famRating || 0) ? 'on' : '') + '" aria-label="' + n + ' 顆星">★</button>').join('') + '</div></div>';
  }
  if (ACTIVE.includes(o.status)) body += '<small class="mut xs">提醒：只轉述醫師說明、協助記錄，不提供醫療判斷，也不代簽重大醫療同意書。</small><button class="btn sos block" data-act="sos">緊急狀況處理</button>';
  return { key: 'job' + id, title: '任務詳情', back: true, body };
}

function formScreen(id) {
  const o = order(id), p = pt(o), d = S.comp.rec[id] || {};
  const ph = { doc: '例：血糖控制比上次差，醫師認為飲食需再調整', med: '例：降血糖藥維持，晚餐後新增一顆（依處方箋）', watch: '例：頭暈、手抖、冒冷汗', early: '例：血糖低於 70 且吃糖後未改善', next: '例：10/30（五）上午診', prep: '例：回診當天空腹抽血', items: '例：胸部 CT 報告 1 份、影像光碟 1 片', handover: '例：已拍照上傳，正本明天掛號寄出', note: '例：報告第 2 頁醫師有手寫註記' };
  let body = '<div class="info">' + esc(p.name) + '・' + o.hosp + ' ' + o.dept + '・' + fd(o.date) + '<br>照醫師的原話轉述，不加入自己的判斷。標 * 為必填。</div>'
    + '<button class="link" data-act="fillSample" data-id="' + o.id + '" style="justify-self:start">帶入範例內容（示範用）</button>';
  body += fieldsOf(o).map(([k, l]) => '<label class="fl" for="rf-' + k + '">' + l + (REQ[k] ? ' *' : '') + '</label><textarea id="rf-' + k + '" data-rf="' + k + '" data-id="' + id + '" rows="2" placeholder="' + ph[k] + '">' + esc(d[k]) + '</textarea>').join('');
  return { key: 'form' + id, title: o.pkg === 'report' ? '取件回報' : '看診紀錄', back: true, body, foot: '<button class="btn primary block" data-act="submitRecord" data-id="' + id + '">送出給家屬</button>' };
}

function examScreen() {
  const a = S.comp.quiz;
  const body = '<div class="info">3 題情境題，全部答對即通過。</div>' + QUIZ.map(([q, opts], qi) => '<div class="card quiz"><b>' + (qi + 1) + '. ' + q + '</b>' + opts.map((o, oi) => '<button class="opt" data-act="ans" data-q="' + qi + '" data-v="' + oi + '" aria-pressed="' + (a[qi] === oi) + '">' + o + '</button>').join('') + '</div>').join('');
  return { key: 'exam', title: '結業測驗', back: true, body, foot: '<button class="btn primary block" data-act="submitExam"' + (Object.keys(a).length === QUIZ.length ? '' : ' disabled') + '>交卷</button>' };
}

/* =================== 平台後台 =================== */
function adminScreen() {
  const t = S.admin.tab;
  const tabs = [['overview', '總覽'], ['orders', '訂單'], ['comps', '陪診師'], ['reviews', '評價與申訴']];
  let body = '<div class="seg" role="group" aria-label="後台分頁" style="align-self:start">' + tabs.map(([k, l]) => '<button data-act="adminTab" data-v="' + k + '" aria-pressed="' + (t === k) + '">' + l + '</button>').join('') + '</div>';
  const paid = S.orders.filter(o => !['cancelled', 'declined'].includes(o.status));
  const gmv = paid.reduce((s, o) => s + total(o), 0);
  const doneG = S.orders.filter(o => o.status === 'done').reduce((s, o) => s + total(o), 0);
  if (t === 'overview') {
    body += '<div class="tiles"><div class="tile key"><small>交易總額 GMV（已付款）</small><b>' + nt(gmv) + '</b></div><div class="tile"><small>平台抽成 25%</small><b>' + nt(gmv * COMM) + '</b></div><div class="tile"><small>平台淨收（扣金流 2.5%）</small><b>' + nt(gmv * (COMM - FEE)) + '</b></div>'
      + '<div class="tile"><small>已撥款給陪診師</small><b>' + nt(doneG * (1 - COMM)) + '</b></div><div class="tile"><small>代收待撥款</small><b>' + nt((gmv - doneG) * (1 - COMM)) + '</b></div><div class="tile"><small>大廳待接單</small><b>' + S.orders.filter(o => o.status === 'open').length + ' 筆</b></div></div>';
    const pend = S.companions.filter(c => c.verified === false);
    if (pend.length) body += '<div class="demo"><b>待處理</b><span>' + pend.length + ' 位陪診師等待身分審核。</span><button data-act="adminTab" data-v="comps">前往審核 →</button></div>';
    const cps = S.orders.filter(o => o.complaint).length;
    if (cps) body += '<div class="warn">' + cps + ' 件申訴待處理</div>';
    body += '<div class="info">單位經濟：3 小時 × NT$800 = 家屬付 NT$2,400 → 平台淨收約 NT$540、陪診師實拿 NT$1,800。</div>';
  } else if (t === 'orders') {
    body += '<div class="tbl"><table><thead><tr><th>單號</th><th>服務</th><th>看診</th><th>家屬</th><th>陪診師</th><th class="r">金額</th><th>狀態</th></tr></thead><tbody>'
      + S.orders.slice().sort((a, b) => byDate(b, a)).map(o => '<tr><td class="num">' + o.id + '</td><td>' + PKG[o.pkg].name + '<br><small class="mut">' + (o.assign === 'platform' ? '平台指派' : '指定') + '</small></td><td>' + fd(o.date) + ' ' + SLOT[o.slot][0] + '<br><small class="mut">' + o.hosp + '・' + o.dept + '</small></td><td>' + (o.fam === 'me' ? '陳怡君' : o.fam) + '</td><td>' + (o.compId ? comp(o.compId).name : '—') + '</td><td class="r">' + nt(total(o)) + '</td><td>' + chip(o.status) + '</td></tr>').join('')
      + '</tbody></table></div>';
  } else if (t === 'comps') {
    body += S.companions.filter(c => c.verified === false).map(c => '<div class="card"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><b>身分審核：' + c.name + '</b><span class="chip amber">待審核</span></div><dl class="kv"><div><dt>學校科系</dt><dd>' + c.school + '・' + c.dept + ' ' + c.year + '</dd></div><div><dt>學校信箱</dt><dd>已驗證</dd></div><div><dt>學生證</dt><dd>已上傳正反面，待人工比對</dd></div><div><dt>培訓測驗</dt><dd>' + (c.trained ? '<span class="ok">已通過</span>' : '尚未完成（' + c.courses.filter(Boolean).length + '/4 堂）') + '</dd></div></dl><div class="two"><button class="btn danger sm" data-act="reject" data-id="' + c.id + '">退回</button><button class="btn primary sm" data-act="approve" data-id="' + c.id + '">核准</button></div></div>').join('');
    body += '<div class="tbl"><table><thead><tr><th>陪診師</th><th>科系</th><th class="r">信用分</th><th class="r">時薪</th><th class="r">評價</th><th class="r">完成</th><th>狀態</th></tr></thead><tbody>'
      + S.companions.slice().sort((a, b) => (credit(b) || 0) - (credit(a) || 0)).map(c => '<tr><td><b>' + c.name + '</b></td><td>' + c.dept + ' ' + c.year + '</td><td class="r">' + (credit(c) || '—') + '</td><td class="r">' + nt(c.rate) + '</td><td class="r">' + (c.reviews ? c.rating.toFixed(1) : '—') + '</td><td class="r">' + c.done + '</td><td>' + (c.verified === true ? (c.trained ? '<span class="chip jade">可接單</span>' : '<span class="chip amber">待培訓</span>') : c.verified === 'rejected' ? '<span class="chip rose">已退回</span>' : '<span class="chip amber">待審核</span>') + '</td></tr>').join('')
      + '</tbody></table></div>';
  } else {
    const cs = S.orders.filter(o => o.complaint);
    body += cs.map(o => '<div class="card" style="border-color:var(--rose)"><b>申訴・' + o.id + '</b><small class="mut">' + comp(o.compId).name + '・' + o.complaint.reason + (o.complaint.text ? '：' + esc(o.complaint.text) : '') + '</small></div>').join('');
    const rs = S.orders.filter(o => o.rating).sort((a, b) => byDate(b, a));
    body += rs.length ? rs.map(o => '<div class="card"><div style="display:flex;justify-content:space-between;gap:8px"><span>' + stars(o.rating.n) + ' <b>' + comp(o.compId).name + '</b></span><small class="mut">' + fd(o.date) + '・' + o.id + '</small></div>' + (o.rating.text ? '<p class="bio">「' + esc(o.rating.text) + '」</p>' : '') + '<small class="mut">陪診師給家屬：' + (o.famRating ? o.famRating + ' 星' : '未評') + '</small></div>').join('') : '<p class="empty">還沒有評價</p>';
  }
  return { key: 'admin-' + t, title: 'CareBridge・營運後台', body, wide: true };
}

/* =================== 外框 =================== */
function side() {
  const R = [['family', '用戶端（家屬）', '預約、付款、看紀錄'], ['comp', '陪診師端（學生）', '搶單、陪診、寫紀錄'], ['admin', '平台後台', '訂單、抽成、審核']];
  return '<aside class="side"><div><div class="logo">Care<span>Bridge</span></div><div class="tag">醫學生陪同看診媒合 App・互動 Demo</div></div>'
    + '<div class="roles" role="group" aria-label="切換視角">' + R.map(([k, l, s]) => '<button data-act="role" data-v="' + k + '" aria-pressed="' + (S.role === k) + '">' + l + '<small>' + s + '</small></button>').join('') + '</div>'
    + (S.role === 'comp' ? '<label for="comp-id">登入的陪診師帳號<select id="comp-id">' + S.companions.map(c => { const n = S.orders.filter(o => o.compId === c.id && o.status === 'pending').length; return '<option value="' + c.id + '"' + (c.id === S.comp.id ? ' selected' : '') + '>' + c.name + '（' + c.dept + '）' + (n ? '・' + n + ' 筆指定單' : '') + (c.verified !== true || !c.trained ? '・新人' : '') + '</option>'; }).join('') + '</select></label>' : '')
    + '<details class="guide" open><summary>試玩一輪</summary><ol><li><b>用戶端</b>：選服務項目 → 填就診資訊 → 平台指派或自己選 → 付款</li><li><b>陪診師端</b>：在接單大廳搶單，或接受指定單</li><li><b>陪診師端</b>：到院 → 陪診 → 領藥 → 寫看診紀錄</li><li><b>用戶端</b>：看紀錄、評價，24 小時內可申訴</li><li>切換成<b>陳冠廷（新人）</b>：上課、測驗，再到後台核准</li></ol></details>'
    + '<p class="fine">這是展示用的互動原型。人物與病例皆為虛構，付款為模擬；操作紀錄只存在你自己的瀏覽器。</p>'
    + '<button class="resetbtn' + (resetArm ? ' arm' : '') + '" data-act="reset">' + (resetArm ? '再按一次確認重設' : '重設示範資料') + '</button></aside>';
}

function sheet() {
  if (!modal) return '';
  let h = '';
  if (modal.type === 'sos') h = '<h3 style="color:var(--rose)">緊急狀況處理 SOP</h3><ol><li><b>立刻呼叫院內人員</b>：就近找護理站或按服務鈴。</li><li><b>通知家屬</b>：App 內一鍵通知（平台同步發送簡訊）。</li><li><b>院外或危急時撥打 119</b>，說明長輩年齡、病史與位置。</li><li>回報平台客服，事後填寫事件紀錄。</li></ol><div class="info">不要自行給藥或做醫療處置，也不要代簽重大醫療同意書。</div><button class="btn ghost block" data-act="closeModal">關閉</button>';
  if (modal.type === 'pay') {
    const d = S.fam.draft, sum = draftRate(d) * PKG[d.pkg].hours;
    h = '<h3>選擇付款方式</h3><div class="paym">' + [['card', '信用卡 •••• 4242', '測試卡'], ['line', 'LINE Pay', ''], ['apple', 'Apple Pay', '']].map(([k, l, s]) => '<button data-act="payMethod" data-v="' + k + '" aria-pressed="' + (S.fam.pay === k) + '"><span>' + l + (s ? ' <small class="mut">' + s + '</small>' : '') + '</span></button>').join('') + '</div>'
      + '<small class="mut xs">款項由平台代收，服務完成並評價後才撥給陪診師。陪診師接單前取消全額退款。這是模擬，不會實際扣款。</small><button class="btn primary block" data-act="pay">確認付款 ' + nt(sum) + '</button><button class="btn ghost block" data-act="closeModal">再想想</button>';
  }
  if (modal.type === 'complain') {
    const cp = S.fam.cp;
    h = '<h3>申訴這次服務</h3><div class="chips">' + CREASONS.map(r => '<button class="c" data-act="cpReason" data-v="' + r + '" aria-pressed="' + (cp.reason === r) + '">' + r + '</button>').join('') + '</div><textarea id="cp-text" rows="3" placeholder="請描述發生了什麼事">' + esc(cp.text) + '</textarea><small class="mut xs">客服會在 1 個工作天內聯繫你，查核後退款或重新安排服務。</small><button class="btn primary block" data-act="submitComplain" data-id="' + modal.id + '"' + (cp.reason ? '' : ' disabled') + '>送出申訴</button><button class="btn ghost block" data-act="closeModal">取消</button>';
  }
  return '<div class="scrim" data-act="closeModal"><div class="sheet" role="dialog" aria-modal="true">' + h + '</div></div>';
}

let lastKey = '';
function render() {
  const root = $('app');
  const sc = root.querySelector('.content'), st = sc ? sc.scrollTop : 0;
  const s = S.role === 'family' ? famScreen() : S.role === 'comp' ? compScreen() : adminScreen();
  const key = S.role + s.key;
  root.innerHTML = '<div class="stage">' + side() + '<div class="devwrap"><div class="device' + (s.wide ? ' wide' : '') + '">'
    + (s.wide ? '' : '<div class="sbar"><span>9:41</span><span>5G ▮▮▮</span></div>')
    + (s.bare ? '' : '<header class="appbar">' + (s.wide ? '' : (s.back ? '<button class="ib" data-act="back" aria-label="返回">' + icon('back') + '</button>' : '<span></span>')) + '<h1>' + s.title + '</h1><span></span></header>')
    + '<main class="content">' + s.body + '</main>'
    + (s.foot ? '<div class="footbar">' + s.foot + '</div>' : '')
    + (s.tabs && !s.back ? '<nav class="tabbar">' + s.tabs.map(([k, l, ic]) => '<button data-act="' + s.tabAct + '" data-v="' + k + '" aria-current="' + (s.tab === k) + '">' + icon(ic) + l + (s.badge && s.badge[k] ? '<span class="badge">' + s.badge[k] + '</span>' : '') + '</button>').join('') + '</nav>' : '')
    + '<div class="toast' + (toastMsg ? ' show' : '') + '" role="status">' + esc(toastMsg) + '</div>'
    + sheet() + '</div></div></div>';
  const nsc = root.querySelector('.content');
  if (key === lastKey) nsc.scrollTop = st;
  lastKey = key;
  if (toastMsg) { const m = toastMsg; setTimeout(() => { if (toastMsg === m) { toastMsg = ''; const t = root.querySelector('.toast'); if (t) t.classList.remove('show'); } }, 2400); }
  save();
}

function newDraft(k) { return { pkg: k && !PKG[k].off ? k : 'h3', hosp: '北醫附醫', dept: '新陳代謝科', date: DATES[0], slot: 'am', pt: 'e1', assign: 'platform', compId: null, q: '', agree: false, sort: 'credit' }; }

/* =================== 動作 =================== */
const A = {
  role: d => { S.role = d.v; if (d.admintab) S.admin.tab = d.admintab; modal = null; },
  famTab: d => { S.fam.tab = d.v; S.fam.stack = []; S.fam.addPt = false; },
  compTab: d => { S.comp.tab = d.v; S.comp.stack = []; },
  adminTab: d => { S.admin.tab = d.v; },
  famFilter: d => { S.fam.filter = d.v; },
  hallTab: d => { S.comp.hallTab = d.v; },
  taskTab: d => { S.comp.taskTab = d.v; },
  back: () => { const sd = S.role === 'family' ? 'fam' : 'comp'; S[sd].stack.pop(); S.fam.cancelArm = false; S.fam.addPt = false; },
  openPkg: d => { push('fam', { name: 'pkg', k: d.k }); },
  openProfile: d => { push('fam', { name: 'profile', id: d.id }); },
  newBook: d => { S.fam.draft = newDraft(d.k); S.fam.addPt = false; push('fam', { name: 'book' }); },
  bookWith: d => { S.fam.draft = newDraft('h3'); S.fam.draft.assign = 'self'; S.fam.draft.compId = d.id; const c = comp(d.id); const hit = DATES.flatMap(x => Object.keys(SLOT).map(s => [x, s])).find(([x, s]) => (c.slots[wd(x)] || []).includes(s) && available({ date: x, slot: s }).includes(c)); if (hit) { S.fam.draft.date = hit[0]; S.fam.draft.slot = hit[1]; } push('fam', { name: 'book' }); },
  dset: d => { S.fam.draft[d.f] = d.v; if (d.f === 'assign' && d.v === 'platform') S.fam.draft.compId = null; },
  openPick: () => { push('fam', { name: 'pickComp' }); },
  pickComp: d => { S.fam.draft.compId = d.id; S.fam.stack.pop(); },
  addPt: () => { S.fam.addPt = true; },
  addPtNo: () => { S.fam.addPt = false; },
  savePt: () => {
    const n = $('pt-name').value.trim(), age = +$('pt-age').value;
    if (!n || !age) { toast('請填寫姓名與年齡'); return; }
    const id = 'e' + Date.now();
    S.patients.push({ id, name: n, rel: $('pt-rel').value.trim() || '家人', sex: '—', age, mobility: $('pt-mob').value, cond: $('pt-cond').value.trim() || '無特別病史' });
    S.fam.addPt = false; if (S.fam.draft && top('fam') && top('fam').name === 'book') S.fam.draft.pt = id; toast('已新增就診人 ' + n);
  },
  openPay: () => { if (!S.fam.draft.agree) { toast('請先勾選同意服務範圍'); return; } modal = { type: 'pay' }; },
  payMethod: d => { S.fam.pay = d.v; },
  pay: () => {
    const dr = S.fam.draft, self = dr.assign === 'self';
    const id = 'PB' + (S.seq++), st = self ? 'pending' : 'open';
    S.orders.push({ id, fam: 'me', pt: dr.pt, pkg: dr.pkg, hosp: dr.hosp, dept: dr.dept, date: dr.date, slot: dr.slot, hours: PKG[dr.pkg].hours, rate: draftRate(dr), assign: dr.assign, compId: self ? dr.compId : null, q: dr.q.trim(), pay: { card: '信用卡', line: 'LINE Pay', apple: 'Apple Pay' }[S.fam.pay], status: st, log: { [st]: clock() } });
    modal = null; S.fam.tab = 'orders'; S.fam.stack = [{ name: 'order', id }]; toast(self ? '付款完成，已通知 ' + comp(dr.compId).name : '付款完成，平台正在媒合陪診師');
  },
  openOrder: d => { S.role = 'family'; push('fam', { name: 'order', id: d.id }); S.fam.cancelArm = false; S.fam.rate = { n: 0, tags: [], text: '' }; },
  openRecord: d => { push('fam', { name: 'record', id: d.id }); },
  cancelArm: () => { S.fam.cancelArm = true; },
  cancelNo: () => { S.fam.cancelArm = false; },
  cancel: d => { const o = order(d.id); o.status = 'cancelled'; o.log.cancelled = clock(); S.fam.cancelArm = false; toast('已取消，款項退回原付款方式'); },
  toPlatform: d => { const o = order(d.id); o.assign = 'platform'; o.compId = null; o.rate = STD; o.status = 'open'; o.log = { open: clock() }; toast('已改由平台指派，差額將退回'); },
  star: d => { S.fam.rate.n = Number(d.v); },
  rtag: d => { const t = S.fam.rate.tags, i = t.indexOf(d.v); if (i < 0) t.push(d.v); else t.splice(i, 1); },
  submitRating: d => {
    const o = order(d.id), c = comp(o.compId), r = S.fam.rate;
    o.rating = { n: r.n, tags: r.tags.slice(), text: r.text.trim() }; o.status = 'done'; o.log.done = clock();
    c.rating = Math.round((c.rating * c.reviews + r.n) / (c.reviews + 1) * 10) / 10; c.reviews++; c.done++;
    if (!c.onTime) c.onTime = 100;
    S.fam.rate = { n: 0, tags: [], text: '' }; toast('已送出評價，平台已撥款給 ' + c.name);
  },
  openComplain: d => { S.fam.cp = { reason: '', text: '' }; modal = { type: 'complain', id: d.id }; },
  cpReason: d => { S.fam.cp.reason = d.v; },
  submitComplain: d => { order(d.id).complaint = { reason: S.fam.cp.reason, text: S.fam.cp.text.trim(), at: clock() }; modal = null; toast('已送出申訴，客服會在 1 個工作天內聯繫你'); },
  gotoHall: () => { S.role = 'comp'; S.comp.tab = 'hall'; S.comp.hallTab = 'hall'; S.comp.stack = []; const me = comp(S.comp.id); if (me.verified !== true || !me.trained) S.comp.id = 'c2'; },
  gotoComp: d => { const o = order(d.id); S.role = 'comp'; S.comp.id = o.compId; S.comp.stack = []; if (o.status === 'pending') { S.comp.tab = 'hall'; S.comp.hallTab = 'des'; } else { S.comp.tab = 'tasks'; S.comp.stack = [{ name: 'job', id: o.id }]; } },
  gotoFam: d => { S.role = 'family'; S.fam.tab = 'orders'; S.fam.stack = [{ name: 'order', id: d.id }]; S.fam.rate = { n: 0, tags: [], text: '' }; },
  grab: d => { const o = order(d.id), me = comp(S.comp.id); if (o.status !== 'open') { toast('手慢了，這張單已被接走'); return; } o.compId = me.id; o.status = 'accepted'; o.log.accepted = clock(); S.comp.tab = 'tasks'; S.comp.stack = [{ name: 'job', id: o.id }]; toast('搶單成功！已通知家屬'); },
  accept: d => { const o = order(d.id); o.status = 'accepted'; o.log.accepted = clock(); S.comp.tab = 'tasks'; S.comp.stack = [{ name: 'job', id: o.id }]; toast('已接受，家屬會收到通知'); },
  decline: d => { const o = order(d.id); o.status = 'declined'; o.log.declined = clock(); toast('已婉拒，平台會請家屬改選'); },
  openJob: d => { push('comp', { name: 'job', id: d.id }); },
  advance: d => { const o = order(d.id), F = flowOf(o), n = F[F.indexOf(o.status) + 1]; o.status = n; o.log[n] = clock(); toast({ met: '已通知家屬：已到院', visiting: '已通知家屬：看診中', pharmacy: '已通知家屬：領藥中' }[n]); },
  openForm: d => { push('comp', { name: 'form', id: d.id }); },
  fillSample: d => {
    const o = order(d.id);
    if (o.pkg === 'report') { S.comp.rec[d.id] = { items: o.dept + '檢查報告 1 份、影像光碟 1 片', handover: '報告已逐頁拍照上傳；正本與光碟今天掛號寄出', note: '櫃台提醒：光碟需用電腦讀取' }; return; }
    const nx = parse(o.date); nx.setDate(nx.getDate() + 28); while (nx.getDay() === 0 || nx.getDay() === 6) nx.setDate(nx.getDate() + 1);
    S.comp.rec[d.id] = { doc: o.dept + '：整體狀況穩定，與上次相比沒有明顯變化', med: '目前用藥維持原劑量，醫師提醒按時服用', watch: '頭暈、食慾明顯變差、睡不好', early: '出現胸悶、喘、意識不清時立即就醫', next: fd(iso(nx)) + ' ' + SLOT[o.slot][0], prep: '回診前一週抽血，抽血當天空腹 8 小時' };
  },
  submitRecord: d => {
    const o = order(d.id), r = S.comp.rec[d.id] || {}, F = fieldsOf(o);
    if (!F.every(([k]) => !REQ[k] || (r[k] || '').trim())) { toast('請填寫標 * 的必填欄位'); return; }
    o.record = {}; F.forEach(([k]) => { o.record[k] = (r[k] || '').trim(); });
    o.status = 'reported'; o.log.reported = clock(); delete S.comp.rec[d.id];
    S.comp.stack = [{ name: 'job', id: o.id }]; toast('已傳送給家屬');
  },
  rateFam: d => { order(d.id).famRating = Number(d.v); toast('已評價家屬'); },
  sos: () => { modal = { type: 'sos' }; },
  closeModal: () => { modal = null; },
  withdraw: () => { const me = comp(S.comp.id); const got = S.orders.filter(o => o.compId === me.id && o.status === 'done').reduce((s, o) => s + total(o) * (1 - COMM), 0); S.withdrawn[me.id] = got; toast('提領申請已送出，3 個工作天內入帳'); },
  openSlots: () => { push('comp', { name: 'slots' }); },
  slot: d => { const me = comp(S.comp.id), a = me.slots[d.d] = me.slots[d.d] || [], i = a.indexOf(d.s); if (i < 0) a.push(d.s); else a.splice(i, 1); },
  course: d => { comp(S.comp.id).courses[+d.i] = true; toast('已完成「' + COURSES[+d.i] + '」'); },
  openExam: () => { S.comp.quiz = {}; push('comp', { name: 'exam' }); },
  ans: d => { S.comp.quiz[d.q] = +d.v; },
  submitExam: () => { const wrong = QUIZ.filter((q, i) => S.comp.quiz[i] !== q[2]).length; if (wrong) { toast('答錯 ' + wrong + ' 題，再想想看'); return; } comp(S.comp.id).trained = true; S.comp.stack = []; toast('測驗通過！' + (comp(S.comp.id).verified === true ? '可以開始接單' : '等待平台核准身分')); },
  approve: d => { comp(d.id).verified = true; toast(comp(d.id).name + ' 已核准'); },
  reject: d => { comp(d.id).verified = 'rejected'; toast('已退回，請陪診師重新上傳'); },
  reset: () => { if (!resetArm) { resetArm = true; setTimeout(() => { if (resetArm) { resetArm = false; render(); } }, 3000); return; } resetArm = false; S = seed(); modal = null; toast('示範資料已重設'); }
};

document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled) return;
  if (el.classList.contains('scrim') && e.target !== el) return;
  const f = A[el.dataset.act]; if (!f) return;
  f(el.dataset, el);
  render();
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'bk-q') S.fam.draft.q = t.value;
  else if (t.id === 'rt-text') S.fam.rate.text = t.value;
  else if (t.id === 'cp-text') S.fam.cp.text = t.value;
  else if (t.dataset.rf) { (S.comp.rec[t.dataset.id] = S.comp.rec[t.dataset.id] || {})[t.dataset.rf] = t.value; }
  else if (t.id === 'rate-in') { $('rate-out').textContent = nt(+t.value); $('rate-net').textContent = nt(+t.value * (1 - COMM)); return; }
  else return;
  save();
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'bk-hosp') S.fam.draft.hosp = t.value;
  else if (t.id === 'bk-dept') S.fam.draft.dept = t.value;
  else if (t.id === 'bk-agree') S.fam.draft.agree = t.checked;
  else if (t.id === 'rate-in') { comp(S.comp.id).rate = +t.value; toast('時薪已更新'); render(); return; }
  else if (t.id === 'comp-id') { S.comp.id = t.value; S.comp.stack = []; S.comp.tab = 'hall'; render(); return; }
  else return;
  save();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && modal) { modal = null; render(); } });

render();
