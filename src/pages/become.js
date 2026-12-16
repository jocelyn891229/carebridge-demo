// 成為陪病員：招募頁＋收入試算＋報名表
import { COMMISSION } from '../data.js';
import { icon, nt } from '../ui.js';
import { toast } from '../main.js';

let calc = { rate: 850, hours: 6 };
let applied = false;

export function render() {
  const month = calc.rate * calc.hours * 4 * (1 - COMMISSION);
  return '<section class="hero alt"><div class="wrap hero-grid"><div><p class="eyebrow">招募醫學院學生</p><h1>用你的專業，<br>陪長輩看診。</h1><p class="lead">時間自己排、時薪自己定。每次陪診都是真實的臨床觀察，也是一份有意義的打工。</p><a class="btn primary lg" href="#/become" data-act="jump" data-to="apply">立即報名</a></div>'
    + '<div class="card calc"><h3>收入試算</h3><label class="fl">我的時薪 <b>' + nt(calc.rate) + '</b><input type="range" min="700" max="1200" step="50" value="' + calc.rate + '" data-change="calc" data-k="rate"></label>'
    + '<label class="fl">每週陪診時數 <b>' + calc.hours + ' 小時</b><input type="range" min="2" max="20" step="1" value="' + calc.hours + '" data-change="calc" data-k="hours"></label>'
    + '<div class="calc-out"><small>每月預估實拿</small><b>' + nt(month) + '</b><small class="mut">已扣除平台服務費 ' + COMMISSION * 100 + '%（含金流、保險、客服）</small></div></div></div></section>'
    + '<section class="sec wrap"><div class="sec-head"><h2>為什麼加入 CareBridge</h2></div><div class="grid4">'
    + [['clock', '時間彈性', '只在你設定的時段接單，配合課表與考試'], ['wallet', '時薪自己定', 'NT$700–1,200，評價越好排序越前面'], ['cap', '真實臨床經驗', '跟著長輩走過掛號、候診、檢查、領藥全流程'], ['shield', '平台保障', '投保公共意外責任險，有客服與緊急 SOP']]
      .map(([i, t, s]) => '<div class="feat">' + icon(i, 'lg') + '<b>' + t + '</b><p class="mut">' + s + '</p></div>').join('')
    + '</div></section>'
    + '<section class="sec band"><div class="wrap"><div class="sec-head"><h2>加入流程</h2></div><div class="steps">'
    + [['填寫報名', '用學校信箱報名，上傳學生證'], ['身分審核', '平台人工核對，約 1–2 個工作天'], ['線上培訓', '4 堂課：陪診流程、紀錄寫法、緊急處理、與長輩溝通'], ['通過測驗開始接單', '3 題情境題全對即可上線']]
      .map(([t, s], n) => '<div class="step"><span class="num">' + (n + 1) + '</span><b>' + t + '</b><p class="mut">' + s + '</p></div>').join('')
    + '</div></div></section>'
    + '<section class="sec wrap narrow"><div class="sec-head"><h2>資格與守則</h2></div><div class="grid2">'
    + '<div class="card"><h3>報名資格</h3><ul class="ticks"><li>醫學、護理、藥學、物治、職治、營養等醫學相關科系在學生</li><li>年滿 20 歲</li><li>能以國語溝通（會台語、客語、英語加分）</li><li>每週至少能排 1 個時段</li></ul></div>'
    + '<div class="card"><h3>行為守則</h3><ul class="ticks no"><li>不提供醫療判斷或建議，只轉述醫師說明</li><li>不代簽重大醫療同意書</li><li>不做換藥、抽痰等侵入性照護</li><li>不私下收款，所有交易透過平台</li></ul></div></div></section>'
    + '<section class="sec wrap narrow" id="apply"><div class="card">' + (applied
      ? '<div class="done-msg">' + icon('check', 'lg') + '<h2>報名已送出（示範）</h2><p class="mut">正式版會寄驗證信到你的學校信箱，審核通過後開放培訓課程。</p></div>'
      : '<h2>報名成為陪病員</h2><form class="applyform" data-submit="apply"><div class="fgrid2">'
      + '<label class="fl">姓名<input required name="name" placeholder="王小明"></label><label class="fl">學校信箱<input required type="email" name="email" placeholder="b10xxxxxx@xxx.edu.tw"></label>'
      + '<label class="fl">學校<input required name="school" placeholder="臺北醫學大學"></label><label class="fl">科系與年級<input required name="dept" placeholder="醫學系 四年級"></label>'
      + '<label class="fl">語言<input name="langs" placeholder="國語、台語"></label><label class="fl">希望時薪<input type="number" name="rate" min="700" max="1200" step="50" value="850"></label></div>'
      + '<label class="fl">自我介紹<textarea name="bio" rows="3" placeholder="為什麼想陪長輩看診？有沒有相關經驗？"></textarea></label>'
      + '<p class="mut small">這是示範表單，資料不會送出或儲存。</p><button class="btn primary lg" type="submit">送出報名</button></form>')
    + '</div></section>';
}

export const actions = {
  calc: (d, el) => { calc[d.k] = +el.value; },
  apply: () => { applied = true; toast('報名已送出（示範）'); document.getElementById('apply')?.scrollIntoView(); },
};
