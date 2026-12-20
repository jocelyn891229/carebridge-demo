// 首頁：搜尋、信任感、服務方案、推薦陪診師、流程、評價、FAQ
import { COMPANIONS, HOSPITALS, DEPTS, PACKAGES, NOT_INCLUDED, REVIEWS, SLOTS, STD_RATE } from '../data.js';
import { icon, avatar, ratingLine, nt, esc, stars, comp, credit, today } from '../ui.js';
import { go } from '../main.js';

export function render() {
  const featured = COMPANIONS.filter(c => c.reviews).sort((a, b) => credit(b) - credit(a)).slice(0, 4);
  const minRate = Math.min(...COMPANIONS.map(c => c.rate));
  return ''
    + '<section class="hero"><div class="wrap hero-grid"><div>'
    + '<p class="eyebrow">醫學生陪診媒合平台</p>'
    + '<h1>爸媽看病，<br>有醫學生陪著。</h1>'
    + '<p class="lead">由醫學、護理、藥學系學生陪長輩看診：掛號、候診、進診間、記醫囑、領藥。看完診當天，你會收到一份看得懂的看診紀錄。</p>'
    + '<form class="searchbar" data-submit="homeSearch">'
    + '<label><span>醫院</span><select name="hosp"><option value="">全部醫院</option>' + HOSPITALS.map(h => '<option>' + h + '</option>').join('') + '</select></label>'
    + '<label><span>科別</span><select name="dept"><option value="">全部科別</option>' + DEPTS.map(h => '<option>' + h + '</option>').join('') + '</select></label>'
    + '<label><span>看診日期</span><input type="date" name="date" min="' + today() + '"></label>'
    + '<label><span>時段</span><select name="slot"><option value="">不限</option>' + Object.entries(SLOTS).map(([k, s]) => '<option value="' + k + '">' + s.label + '</option>').join('') + '</select></label>'
    + '<button class="btn primary lg" type="submit">' + icon('search') + '找陪診師</button></form>'
    + '<div class="hero-stats"><div><b>' + COMPANIONS.length + '+</b><span>位認證陪診師</span></div><div><b>4.8</b><span>家屬平均評分</span></div><div><b>' + nt(minRate) + '</b><span>每小時起</span></div></div>'
    + '</div><div class="hero-side">'
    + featured.slice(0, 3).map((c, i) => '<a class="float-card f' + i + '" href="#/c/' + c.id + '">' + avatar(c) + '<div><b>' + c.name + '</b><small>' + c.school.replace('國立', '') + '・' + c.dept + '</small>' + ratingLine(c) + '</div></a>').join('')
    + '<div class="record-peek"><b>看診紀錄</b><small>北醫附醫・心臟內科</small><dl><dt>醫師判斷</dt><dd>血壓控制尚可</dd><dt>用藥調整</dt><dd>利尿劑改為早上服用</dd><dt>下次回診</dt><dd>6 週後 上午診</dd></dl></div>'
    + '</div></div></section>'

    + '<section class="trustbar"><div class="wrap trust4">'
    + [['cap', '醫學生實名驗證', '學校信箱＋學生證雙重核對'], ['shield', '通過平台培訓', '4 堂課程與情境測驗'], ['doc', '標準化看診紀錄', '醫囑、用藥、回診一次看懂'], ['refresh', '不滿意可申訴', '服務後 24 小時內退款或重排']]
      .map(([i, t, s]) => '<div>' + icon(i, 'lg') + '<b>' + t + '</b><small>' + s + '</small></div>').join('')
    + '</div></section>'

    + '<section class="sec wrap" id="featured"><div class="sec-head"><h2>推薦陪診師</h2><a class="more" href="#/companions">查看全部 ' + COMPANIONS.length + ' 位 →</a></div><div class="grid4">'
    + featured.map(c => miniCard(c)).join('') + '</div></section>'

    + '<section class="sec band" id="services"><div class="wrap"><div class="sec-head"><h2>服務方案</h2><p class="mut">依陪診師時薪 × 時數計價。選「平台指派」以標準價 ' + nt(STD_RATE) + '／小時計。</p></div><div class="grid5">'
    + Object.entries(PACKAGES).map(([k, p]) => '<div class="pkg-card' + (p.hot ? ' hot' : '') + '">' + (p.hot ? '<span class="ribbon">最多人選</span>' : '') + '<h3>' + p.name + '</h3><p class="mut">' + p.desc + '</p><p class="price">' + nt(minRate * p.hours) + '<small> 起</small></p><ul class="ticks">' + p.inc.map(x => '<li>' + x + '</li>').join('') + '</ul><a class="btn ' + (p.hot ? 'primary' : 'ghost') + ' block" href="#/companions?pkg=' + k + '">找陪診師</a></div>').join('')
    + '</div><p class="notinc"><b>不包含：</b>' + NOT_INCLUDED.join('、') + '。</p></div></section>'

    + '<section class="sec wrap" id="how"><div class="sec-head"><h2>如何運作</h2></div><div class="steps">'
    + [['search', '挑選陪診師', '依醫院、科別、語言、時段篩選，看評價與介紹'], ['cal', '預約並付款', '選好時段與方案，款項由平台代收'], ['users', '醫院大廳會合', '陪診師提前 15 分鐘到，全程陪同到領完藥'], ['doc', '當天收到紀錄', '醫囑、用藥、回診日期整理好傳給你，評價後才撥款']]
      .map(([i, t, s], n) => '<div class="step"><span class="num">' + (n + 1) + '</span>' + icon(i, 'lg') + '<b>' + t + '</b><p class="mut">' + s + '</p></div>').join('')
    + '</div></section>'

    + '<section class="sec band"><div class="wrap"><div class="sec-head"><h2>家屬怎麼說</h2></div><div class="grid3">'
    + REVIEWS.filter(r => r.n === 5).slice(0, 6).map(r => { const c = comp(r.comp); return '<figure class="quote">' + stars(r.n) + '<blockquote>「' + esc(r.text) + '」</blockquote><figcaption>' + r.who + '・陪診師 <a href="#/c/' + c.id + '">' + c.name + '</a></figcaption></figure>'; }).join('')
    + '</div></div></section>'

    + '<section class="sec wrap narrow" id="faq"><div class="sec-head"><h2>常見問題</h2></div><div class="faq">'
    + [['有接送嗎？', '沒有。陪診師會在醫院一樓大廳與長輩會合，全程陪同到領完藥。'], ['陪診師是誰？', '醫學院在學生，包含醫學、護理、藥學、物治、營養等科系。經學校信箱與學生證實名驗證，並通過平台培訓測驗才能接單。'], ['陪診師會給醫療建議嗎？', '不會。陪診師只轉述醫師說明、協助記錄，不做醫療判斷。'], ['「平台指派」和「自己選」差在哪？', '平台指派以標準價 NT$800／小時計，由有空的陪診師接單，通常最快；自己選則依該陪診師自訂時薪。'], ['可以取消嗎？', '陪診師確認前可免費取消；確認後 24 小時前取消全額退款。'], ['不滿意怎麼辦？', '服務結束後 24 小時內可在訂單中申訴，查核後退款或重新安排。']].map(([q, a]) => '<details><summary>' + q + '</summary><p>' + a + '</p></details>').join('')
    + '</div></section>'

    + '<section class="cta"><div class="wrap cta-grid"><div><h2>你是醫學院學生嗎？</h2><p>用你的專業陪長輩看診，時間彈性，每小時實拿 NT$600 起。</p></div><a class="btn light lg" href="#/become">成為陪診師</a></div></section>';
}

export function miniCard(c) {
  return '<a class="mini" href="#/c/' + c.id + '">' + avatar(c, 'lg') + '<b>' + c.name + ' <span class="vf">' + icon('check', 'xs') + '已驗證</span></b><small class="mut">' + c.school.replace('國立', '') + '・' + c.dept + ' ' + c.year + '</small>' + ratingLine(c) + '<p class="hl">' + esc(c.headline) + '</p><div class="tags">' + c.specialties.slice(0, 2).map(t => '<span>' + t + '</span>').join('') + '</div><span class="from">' + nt(c.rate) + '<small>／小時</small></span></a>';
}

export const actions = {
  homeSearch: (d, form) => {
    const f = new FormData(form);
    go('companions', { hosp: f.get('hosp'), dept: f.get('dept'), date: f.get('date'), slot: f.get('slot') });
    return false;
  },
};
