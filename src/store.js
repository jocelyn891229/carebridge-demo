// 示範狀態：存在瀏覽器 localStorage，沒有後端。
import { PATIENTS } from './data.js';
import { addDays, iso } from './ui.js';

const KEY = 'carebridge-site-v1';

function seed() {
  const today = new Date();
  const past = n => iso(addDays(today, -n));
  const next = n => iso(addDays(today, n));
  return {
    favorites: ['c1', 'c9'],
    patients: PATIENTS.map(p => ({ ...p })),
    wallet: 1200,
    seq: 10250,
    bookings: [
      { id: 'CB10231', comp: 'c4', pt: 'p2', pkg: 'h3', hosp: '萬芳醫院', dept: '骨科', date: past(40), slot: 'pm', rate: 800, status: 'done', pay: 'LINE Pay', note: '膝蓋打玻尿酸的效果大概多久？',
        record: { doc: '右膝退化第三期，目前不需手術', med: '止痛藥改為需要時再吃；維持復健', watch: '膝蓋紅腫發熱、無法站立', early: '跌倒或膝蓋突然腫脹', next: '下個月第一週 下午診', prep: '回診前一週照膝蓋 X 光（已預約）' },
        rating: { n: 4, text: '爸爸說陪的人很溫柔，下次想再找她。' } },
      { id: 'CB10234', comp: 'c1', pt: 'p1', pkg: 'h3', hosp: '北醫附醫', dept: '心臟內科', date: past(12), slot: 'am', rate: 850, status: 'done', pay: '信用卡', note: '最近早上血壓偏高，藥需要調整嗎？',
        record: { doc: '血壓控制尚可，心電圖與上次相比無明顯變化', med: '降壓藥維持原劑量；利尿劑改為早上服用，避免夜間頻尿', watch: '腳踝水腫、夜間躺下會喘', early: '胸悶持續超過 15 分鐘，或收縮壓持續高於 180', next: '約 6 週後 上午診', prep: '抽血前空腹 8 小時，降壓藥照常服用' },
        rating: { n: 5, text: '以前都要打電話問媽媽醫生說什麼，這次紀錄一目了然。' } },
      { id: 'CB10241', comp: 'c1', pt: 'p2', pkg: 'h2', hosp: '萬芳醫院', dept: '骨科', date: next(3), slot: 'am', rate: 850, status: 'accepted', pay: '信用卡', note: '' },
      { id: 'CB10246', comp: 'c2', pt: 'p1', pkg: 'h3', hosp: '北醫附醫', dept: '新陳代謝科', date: next(9), slot: 'pm', rate: 800, status: 'pending', pay: '信用卡', note: '糖化血色素結果出來了，請幫忙問要不要加藥。' },
    ],
  };
}

let state;
try { state = JSON.parse(localStorage.getItem(KEY)); } catch { state = null; }
if (!state || !state.bookings) state = seed();

export const S = () => state;
export const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ignore */ } };
export const reset = () => { state = seed(); save(); };
