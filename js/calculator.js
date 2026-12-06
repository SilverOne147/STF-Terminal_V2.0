// ==========================================
// ДАННЫЕ
// ==========================================
const BLACKLIST_DATA = [
  { name: 'Akira Moon', static: '210276', reason: '' },
  { name: 'Hayden Merriwether', static: '249494', reason: 'Участие в похищение ЗГВ и ГК' },
  { name: 'Mozart Merriwether', static: '331264', reason: 'Участие в похищение ЗГВ и ГК' },
  { name: 'Lyonya Bizzy', static: '377510', reason: 'Слив информации с сервера семьи' },
  { name: 'Magic Divergent', static: '281716', reason: 'Похищение Глав Врача' },
  { name: 'Roland Verhoviy', static: '283462', reason: 'Душнила' },
  { name: 'Ilysha Stone', static: '385788', reason: 'Несоответствие моральным ценностям семьи' },
  { name: 'Calvin Stone', static: '436171', reason: 'Слив личной информации' },
  { name: 'Apollo Verhovniy', static: '1538', reason: 'Душнила' },
  { name: 'Damiil Hobbs', static: '292056', reason: 'Несоответствие моральным ценностям семьи' },
  { name: 'Aisha Henson', static: '378375', reason: 'Предательство семьи и союзных семей' },
  { name: 'Griff Grex', static: '419399', reason: 'Введение в заблуждение руководства семьи' },
  { name: 'Artem Stone', static: '480038', reason: 'Кража вещей в семье' },
  { name: 'Artemchik Moretti', static: '458590', reason: 'Предательство союзной семьи' },
  { name: 'Modest Velasco', static: '59114', reason: 'Предатель из Веласко' },
  { name: 'Ozzi Velasco', static: '238023', reason: 'Предатель из Веласко' },
  { name: 'Santiago Velasco', static: '433414', reason: 'Предатель из Веласко' },
  { name: 'Rober Velasco', static: '502967', reason: 'Предатель из Веласко' }
];

const DEFAULT_PARTICIPANTS = [
  { name: 'Rayan Stone', rank: 10, static: '376117', status: 'Активен', bonus: 0, reason: '' },
  { name: 'Vitoha Stone', rank: 9, static: '398775', status: 'Активен', bonus: 0, reason: '' },
  { name: 'Karoline Stone', rank: 9, static: '395875', status: 'Активен', bonus: 0, reason: '' },
  { name: 'Lia Stone', rank: 9, static: '375248', status: 'Активен', bonus: 0, reason: '' },
  { name: 'Moon Stone', rank: 8, static: '389959', status: 'Активен', bonus: 0, reason: '' },
  { name: 'Evil Stone', rank: 8, static: '471438', status: 'Активен', bonus: 0, reason: '' },
  { name: 'Hiro Stone', rank: 8, static: '77683', status: 'Активен', bonus: 0, reason: '' },
  { name: 'Alexandra Stone', rank: 8, static: '390576', status: 'Активен', bonus: 0, reason: '' },
  { name: 'Imlerith Stone', rank: 7, static: '335142', status: 'Активен', bonus: 0, reason: '' },
  { name: 'Jonny Stone', rank: 7, static: '407067', status: 'Активен', bonus: 0, reason: '' },
  { name: 'Maxim Stone', rank: 4, static: '359902', status: 'Активен', bonus: 0, reason: '' },
  { name: 'Vladik Stone', rank: 4, static: '435525', status: 'Активен', bonus: 0, reason: '' },
  { name: 'Alex Stone', rank: 3, static: '451505', status: 'Активен', bonus: 0, reason: '' },
  { name: 'Goga Stone', rank: 3, static: '467821', status: 'Активен', bonus: 0, reason: '' },
  { name: 'Willam Stone', rank: 3, static: '323956', status: 'Активен', bonus: 0, reason: '' },
  { name: 'Arina Stone', rank: 3, static: '500488', status: 'Активен', bonus: 0, reason: '' },
  { name: 'Stacy Stone', rank: 3, static: '499728', status: 'Активен', bonus: 0, reason: '' },
  { name: 'Adele Stone', rank: 2, static: '424361', status: 'Активен', bonus: 0, reason: '' },
  { name: 'Sebastian Stone', rank: 2, static: '424362', status: 'Активен', bonus: 0, reason: '' },
  { name: 'Chris Stone', rank: 2, static: '504184', status: 'Активен', bonus: 0, reason: '' },
  { name: 'Alyssa Stone', rank: 7, static: '417765', status: 'Активен', bonus: 0, reason: '' },
  { name: 'Daniil Stone', rank: 3, static: '252718', status: 'Активен', bonus: 0, reason: '' },
  { name: 'Ethan Stone', rank: 9, static: '2639', status: 'Отпуск', bonus: 0, reason: '' },
  { name: 'Mi Stone', rank: 7, static: '462052', status: 'Отпуск', bonus: 0, reason: '' },
  { name: 'Lola Stone', rank: 7, static: '378124', status: 'Отпуск', bonus: 0, reason: '' },
  { name: 'Oleg Stone', rank: 7, static: '380439', status: 'Отпуск', bonus: 0, reason: '' },
  { name: 'Alfred Stone', rank: 3, static: '80269', status: 'Отпуск', bonus: 0, reason: '' },
  { name: 'Dionis Stone', rank: 3, static: '175701', status: 'Отпуск', bonus: 0, reason: '' },
  { name: 'Anika Stone', rank: 3, static: '302635', status: 'Отпуск', bonus: 0, reason: '' },
  { name: 'Tatsuki Stone', rank: 2, static: '360896', status: 'Отпуск', bonus: 0, reason: '' },
  { name: 'Maksim Stone', rank: 3, static: '472341', status: 'Отпуск', bonus: 0, reason: '' },
  { name: 'Daviid Stone', rank: 3, static: '393413', status: 'Отпуск', bonus: 0, reason: '' },
  { name: 'Trevis Stone', rank: 3, static: '127356', status: 'Отпуск', bonus: 0, reason: '' },
  { name: 'Rayman Stone', rank: 3, static: '276809', status: 'Отпуск', bonus: 0, reason: '' },
  { name: 'Akemi Stone', rank: 3, static: '460528', status: 'Отпуск', bonus: 0, reason: '' },
  { name: 'Vincentik Stone', rank: 3, static: '497604', status: 'Отпуск', bonus: 0, reason: '' },
  { name: 'Ace Stone', rank: 9, static: '347204', status: 'Отпуск', bonus: 0, reason: '' },
  { name: 'Dimon Stone', rank: 3, static: '334887', status: 'Отпуск', bonus: 0, reason: '' },
  { name: 'Terra Stone', rank: 3, static: '339615', status: 'Отпуск', bonus: 0, reason: '' },
  { name: 'Redji Stone', rank: 3, static: '325035', status: 'Отпуск', bonus: 0, reason: '' },
  { name: 'Griff Stone', rank: 7, static: '384285', status: 'Отпуск', bonus: 0, reason: '' },
  { name: 'Artem Snow', rank: 3, static: '480038', status: 'Отпуск', bonus: 0, reason: '' },
  { name: 'Victor Stone', rank: 8, static: '340144', status: 'Твинк', bonus: 0, reason: '' },
  { name: 'Hayle Stone', rank: 8, static: '398991', status: 'Твинк', bonus: 0, reason: '' },
  { name: 'Kuro Stone', rank: 3, static: '91989', status: 'Твинк', bonus: 0, reason: '' },
  { name: 'Kitty Stone', rank: 3, static: '386666', status: 'Твинк', bonus: 0, reason: '' },
  { name: 'Kurt Goldenside', rank: 3, static: '70410', status: 'Твинк', bonus: 0, reason: '' },
  { name: 'Yuryk Goldenside', rank: 3, static: '154805', status: 'Твинк', bonus: 0, reason: '' }
];
for(let i=DEFAULT_PARTICIPANTS.length-1;i>=0;i--){if(!['Твинк'].includes(DEFAULT_PARTICIPANTS[i].status))DEFAULT_PARTICIPANTS.splice(i,1);}
BLACKLIST_DATA.forEach(item => {
  DEFAULT_PARTICIPANTS.push({ name: item.name, rank: 0, static: item.static, status: 'ЧС', bonus: 0, reason: item.reason });
});

const CONTRACTS = {
  'Металлургия': { openCost: 16000, types: {
    'Олово': { norm: 65, pay: 237200, maxPerPerson: 13 }, 'Золото': { norm: 25, pay: 265000, maxPerPerson: 5 },
    'Железо': { norm: 580, pay: 158000, maxPerPerson: 116 }, 'Медь': { norm: 170, pay: 217500, maxPerPerson: 34 },
    'Серебро': { norm: 350, pay: 197700, maxPerPerson: 70 }
  }},
  'Товары': { openCost: 16000, totalNorm: 160, parts: 5, partAmount: 32, pay: 213000, flightBonus: 40000 },
  'Ателье': { openCost: 10000, totalNorm: 105, payPerItem: 1493.33, totalPay: 196000 }
};

// ==========================================
// СОСТОЯНИЕ
// ==========================================
const STORAGE_KEY = 'stone_family_v12';
const BACKUP_STORAGE_KEY = 'stone_family_v12_recovery_backup';
const DEFAULT_COLLAPSED = { 'Активен': false, 'Отпуск': false, 'Твинк': false, 'ЧС': false };
const DEFAULT_SHARES = { 'Металлургия': 0.8, 'Товары': 0.8, 'Ателье': 0.8 };
const DEFAULT_COEFFS = { 1: 0, 2: 0.5, 3: 0.75, 4: 1, 5: 1, 6: 1, 7: 1, 8: 1, 9: 1, 10: 1 };

let state = {
  settings: { startDate: getCurrentMonday(), shares: { ...DEFAULT_SHARES }, coeffs: { ...DEFAULT_COEFFS } },
  participants: [], directions: [], history: [], collapsed: { ...DEFAULT_COLLAPSED },
  uiCollapsed: {}
};

let confirmCallback = null;
const $ = id => document.getElementById(id);

let serverClockOffsetMs = 0;
function getAppNow(){ return new Date(Date.now()+serverClockOffsetMs); }
async function syncServerClock(){
  if(!sb){serverClockOffsetMs=0;updateHeaderCalendar();return;}
  try{const request=sb.rpc('stone_server_now');const timeout=new Promise((_,reject)=>setTimeout(()=>reject(new Error('Тайм-аут синхронизации времени')),2500));const {data,error}=await Promise.race([request,timeout]);if(error)throw error;const serverMs=new Date(data).getTime();if(Number.isFinite(serverMs))serverClockOffsetMs=serverMs-Date.now();}
  catch(e){console.warn('Серверное время недоступно; используется время устройства:',e.message);}
  if(!localStorage.getItem(STORAGE_KEY)){state.settings.startDate=getCurrentMonday();save();}
  updateHeaderCalendar();
}
function getCurrentMonday() {
  const d = getAppNow();
  const day = d.getDay() || 7; 
  if (day !== 1) d.setHours(-24 * (day - 1));
  return toLocalDateString(d);
}
function parseLocalDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || ''));
  if (!match) return new Date(NaN);
  const d = new Date(Number(match[1]), Number(match[2])-1, Number(match[3]));
  if (d.getFullYear() !== Number(match[1]) || d.getMonth() !== Number(match[2])-1 || d.getDate() !== Number(match[3])) return new Date(NaN);
  return d;
}
function toLocalDateString(date) { return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`; }
function formatShortDate(date) { return date.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' }); }
function escapeHtml(value) { return String(value ?? '').replace(/[&<>"']/g, ch => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[ch])); }
function finiteNumber(value, fallback = 0) { const n = Number(value); return Number.isFinite(n) ? n : fallback; }
function cloneJson(value) { return JSON.parse(JSON.stringify(value)); }

function normalizeState(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('Некорректная структура данных');
  const rawSettings = raw.settings && typeof raw.settings === 'object' ? raw.settings : {};
  const parsedStartDate = parseLocalDate(rawSettings.startDate);
  const startDate = Number.isFinite(parsedStartDate.getTime()) ? rawSettings.startDate : getCurrentMonday();
  
  const rawShares = rawSettings.shares && typeof rawSettings.shares === 'object' ? rawSettings.shares : {};
  const shares = {};
  Object.keys(DEFAULT_SHARES).forEach(key => {
    const n = finiteNumber(rawShares[key], DEFAULT_SHARES[key]);
    shares[key] = n >= 0 && n <= 1 ? n : DEFAULT_SHARES[key];
  });
  
  const rawCoeffs = rawSettings.coeffs && typeof rawSettings.coeffs === 'object' ? rawSettings.coeffs : {};
  const coeffs = {};
  [1,2,3,4,5,6,7,8,9,10].forEach(r => {
    const n = finiteNumber(rawCoeffs[r], DEFAULT_COEFFS[r]);
    coeffs[r] = n >= 0 && n <= 1 ? n : DEFAULT_COEFFS[r];
  });

  const participantsSource = Array.isArray(raw.participants) ? raw.participants : cloneJson(DEFAULT_PARTICIPANTS);
  const participants = participantsSource.filter(p => p && typeof p === 'object').map(p => ({
    ...p, name: String(p.name ?? ''), static: String(p.static ?? ''),
    rank: Math.max(0, Math.min(10, Math.trunc(finiteNumber(p.rank, 0)))),
    status: ['Активен','Отпуск','Твинк','ЧС'].includes(p.status) ? p.status : 'Активен',
    bonus: finiteNumber(p.bonus, 0), reason: String(p.reason ?? '')
  }));
  const directions = (Array.isArray(raw.directions) ? raw.directions : []).filter(d => d && typeof d === 'object' && CONTRACTS[d.type]).map((d, di) => {
    const dirId = String(d.id ?? `imported-${di}`);
    const daySource = Array.isArray(d.days) ? d.days : [];
    const days = daySource.map((day, i) => {
      const fallbackDate = parseLocalDate(startDate); fallbackDate.setDate(fallbackDate.getDate() + i);
      return {
        ...day, id: String(day?.id ?? `${dirId}-${i}`),
        name: String(day?.name ?? ['Пн','Вт','Ср','Чт','Пт','Сб','Вс'][i] ?? `День ${i+1}`),
        date: String(day?.date ?? formatShortDate(fallbackDate)),
        responsible: String(day?.responsible ?? ''),
        costs: Math.max(0, finiteNumber(day?.costs, CONTRACTS[d.type].openCost || 0)),
        metalType: CONTRACTS[d.type].types?.[day?.metalType] ? day.metalType : 'Олово',
        loadingParticipants: Array.isArray(day?.loadingParticipants) ? day.loadingParticipants.filter(x => x && typeof x === 'object').map(x => ({
          ...x, name: String(x.name ?? ''), static: String(x.static ?? ''),
          autoSourceReportId: x.autoSourceReportId ? String(x.autoSourceReportId) : undefined
        })) : []
      };
    });
    const contributionSource = Array.isArray(d.participants) ? d.participants : [];
    const contributions = contributionSource.filter(e => e && typeof e === 'object' && e.autoSource !== 'loading').map(e => ({
      ...e, dayId: String(e.dayId ?? ''), name: String(e.name ?? ''), static: String(e.static ?? ''),
      amount: Math.max(0, finiteNumber(e.amount, 0)), flight: Boolean(e.flight)
    }));
    // Migrate V5's former representation: loading-only rows used to be stored as zero-quantity participants.
    contributionSource.filter(e => e && typeof e === 'object' && (e.autoSource === 'loading' || (e.flight && finiteNumber(e.amount, 0) === 0 && String(e.autoSourceReportId || '').includes(':')))).forEach(e => {
      const day = days.find(x => String(x.id) === String(e.dayId));
      if (!day) return;
      const legacyStatic = String(e.static || String(e.autoSourceReportId || '').split(':').pop() || '');
      if (!day.loadingParticipants.some(x => (legacyStatic && x.static === legacyStatic) || (!legacyStatic && x.name === e.name))) {
        day.loadingParticipants.push({ name: String(e.name || ''), static: legacyStatic, autoSourceReportId: e.autoSourceReportId ? String(e.autoSourceReportId) : undefined, autoSource: e.autoSource || 'legacy-loading' });
      }
    });
    return { ...d, id: dirId, days, participants: contributions };
  });
  return {
    ...raw, settings: { ...rawSettings, startDate, shares, coeffs }, participants, directions,
    history: Array.isArray(raw.history) ? raw.history.filter(h => h && typeof h === 'object') : [],
    monthlyHistory: Array.isArray(raw.monthlyHistory) ? raw.monthlyHistory.filter(h => h && typeof h === 'object') : [],
    yearlyHistory: Array.isArray(raw.yearlyHistory) ? raw.yearlyHistory.filter(h => h && typeof h === 'object') : [],
    contractCompletions: Array.isArray(raw.contractCompletions) ? raw.contractCompletions.filter(c => c && typeof c === 'object') : [],
    customRanks: Array.isArray(raw.customRanks) ? raw.customRanks.map(String).filter(Boolean) : [],
    collapsed: { ...DEFAULT_COLLAPSED, ...(raw.collapsed && typeof raw.collapsed === 'object' ? raw.collapsed : {}) },
    uiCollapsed: raw.uiCollapsed && typeof raw.uiCollapsed === 'object' ? raw.uiCollapsed : {}
  };
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) state = normalizeState(JSON.parse(raw));
    else {
      state = normalizeState({ participants: cloneJson(DEFAULT_PARTICIPANTS), directions: [] });
      save();
    }
  } catch (e) {
    console.error('Не удалось загрузить данные:', e);
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) localStorage.setItem(BACKUP_STORAGE_KEY, raw);
    } catch (backupError) { console.error('Не удалось создать резервную копию:', backupError); }
    state = normalizeState({ participants: cloneJson(DEFAULT_PARTICIPANTS), directions: [] });
    toast('Ошибка данных: загружен список по умолчанию');
  }
}
function save() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); if (typeof saveRemoteCalculatorState==='function') saveRemoteCalculatorState(); return true; } catch (e) { toast('Ошибка сохранения'); return false; } }
function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 2200); }

// Красивое окно подтверждения
function showConfirm(title, text, btnText, callback) {
  $('confirm-title').textContent = title;
  $('confirm-text').textContent = text;
  $('confirm-btn').textContent = btnText;
  confirmCallback = callback;
  $('confirm-modal').classList.add('show');
}
function closeConfirmModal() {
  $('confirm-modal').classList.remove('show');
  confirmCallback = null;
}
$('confirm-btn').onclick = () => {
  if (confirmCallback) confirmCallback();
  closeConfirmModal();
};

function getRankColor(rank) {
  const r = Number(rank);
  if (r >= 10) return 'var(--r-gk)'; if (r === 9) return 'var(--r9)'; if (r === 8) return 'var(--r8)';
  if (r === 7) return 'var(--r7)'; if (r === 6) return 'var(--r6)'; if (r === 5) return 'var(--r5)';
  if (r === 4) return 'var(--r4)'; if (r === 3) return 'var(--r3)'; if (r === 2) return 'var(--r2)';
  return '#888';
}
function rankCoeff(rank) { 
  const r = Math.max(1, Math.min(10, Number(rank) || 1));
  return state.settings.coeffs[r] !== undefined ? state.settings.coeffs[r] : DEFAULT_COEFFS[r]; 
}
function sortParticipants(a, b) {
  const rA = Number(a.rank) || 0, rB = Number(b.rank) || 0;
  if (rA !== rB) return rB - rA;
  return (a.name || '').toLowerCase().localeCompare((b.name || '').toLowerCase());
}

function checkContract(dirType, day, participants) {
  const totalAmount = participants.reduce((s, e) => s + finiteNumber(e.amount, 0), 0);
  const config = CONTRACTS[dirType];
  if (!config) return { totalAmount, isClosed: false, dayFund: 0, norm: 0, infoText: '' };

  let isClosed = false, dayFund = 0, norm = 0, infoText = '';

  if (dirType === 'Металлургия') {
    const m = config.types[day.metalType] || config.types['Олово'];
    norm = m.norm; isClosed = totalAmount >= norm;
    dayFund = isClosed ? m.pay * state.settings.shares[dirType] : 0;
    infoText = `Норма: ${norm}. Выплата: ${m.pay} (Фонд: ${dayFund})`;
  } else if (dirType === 'Товары') {
    norm = config.totalNorm; isClosed = totalAmount >= norm;
    dayFund = isClosed ? config.pay * state.settings.shares[dirType] : 0;
    infoText = `Норма: ${norm} (${config.parts} частей по ${config.partAmount}). Выплата: ${config.pay} (Фонд: ${dayFund})`;
  } else if (dirType === 'Ателье') {
    norm = config.totalNorm; isClosed = totalAmount >= norm;
    dayFund = isClosed ? config.totalPay * state.settings.shares[dirType] : 0;
    infoText = `Норма: ${norm} шт. Выплата: ${config.totalPay} (Фонд: ${dayFund})`;
  }
  return { totalAmount, isClosed, dayFund, norm, infoText };
}

function getCompletedContracts(){
  if(sb)return Array.isArray(state.contractCompletions)?state.contractCompletions:[];
  try{return JSON.parse(localStorage.getItem(LOCAL_COMPLETIONS_KEY)||'[]');}catch(e){return [];}
}
function calcParticipantEarnings(p) {
  const earnings = { 'Металлургия': 0, 'Товары': 0, 'Ателье': 0 };
  let extraFlight = 0, extraReturn = 0;

  state.directions.forEach(dir => {
    dir.days.forEach(day => {
      if(day.autoContractRunId) return;
      if (day.responsible === p.name && Number(day.costs) > 0) extraReturn += Number(day.costs);
      
      const dirParticipants = dir.participants.filter(e => e.dayId === day.id);
      const { totalAmount, isClosed, dayFund } = checkContract(dir.type, day, dirParticipants);

      if (isClosed && dayFund > 0) {
        dirParticipants.filter(e => e.name === p.name).forEach(e => {
          earnings[dir.type] += dayFund * (Number(e.amount) / totalAmount);
        });
      }
      
      if (dir.type === 'Товары') {
        const dayLoading = Array.isArray(day.loadingParticipants) ? day.loadingParticipants : [];
        const checkedRows = dirParticipants.filter(e => e.flight).map(e => ({ name: e.name, static: e.static || '' }));
        const loaderMap = new Map();
        [...dayLoading, ...checkedRows].forEach(loader => {
          const key = String(loader.static || `name:${loader.name || ''}`);
          if (key !== 'name:') loaderMap.set(key, loader);
        });
        const loaders = [...loaderMap.values()];
        const isLoader = loaders.some(loader =>
          (loader.static && p.static && String(loader.static) === String(p.static)) ||
          (!loader.static && loader.name && loader.name === p.name)
        );
        if (loaders.length && isLoader) extraFlight += CONTRACTS['Товары'].flightBonus / loaders.length;
      }
    });
  });

  getCompletedContracts().forEach(contract=>{
    const key=({goods:'Товары',metallurgy:'Металлургия',atelier:'Ателье'})[contract.direction];
    if(!key)return;
    (contract.contributions||[]).filter(x=>String(x.static)===String(p.static)||(!x.static&&x.name===p.name)).forEach(x=>{
      const contractShare=Number(contract.pay||0)*Number(contract.share??0.8);
      if(Number(x.amount||0)>0)earnings[key]+=contract.equalSplit?contractShare/Math.max(1,Number(contract.participantCount||(contract.contributions||[]).filter(y=>Number(y.amount||0)>0).length)):contractShare*(Number(x.amount||0)/Math.max(1,Number(contract.norm||1)));
      extraFlight+=Number(x.loadBonus||0);
    });
  });
  const total = Object.values(earnings).reduce((a, b) => a + b, 0);
  const coeff = rankCoeff(Number(p.rank) || 0);
  const base = total * coeff;
  const bonus = Number(p.bonus) || 0;
  const final = base + bonus + extraFlight + extraReturn;
  
  return { ...earnings, total, coeff, base, bonus, extraFlight, extraReturn, final };
}

function getPayouts() { return state.participants.map(p => ({ ...p, calc: calcParticipantEarnings(p) })).filter(p => p.calc.final > 0).sort(sortParticipants); }
function calculateSnapshotPayout(snapshot,staticId){
  const previousState=state,previousCompletions=localStorage.getItem(LOCAL_COMPLETIONS_KEY);
  try{
    state=normalizeState(snapshot);
    localStorage.setItem(LOCAL_COMPLETIONS_KEY,JSON.stringify(snapshot.contractCompletions||[]));
    const person=state.participants.find(x=>String(x.static)===String(staticId));
    return person?calcParticipantEarnings(person).final:0;
  }catch(e){return 0;}
  finally{
    state=previousState;
    if(previousCompletions===null)localStorage.removeItem(LOCAL_COMPLETIONS_KEY);
    else localStorage.setItem(LOCAL_COMPLETIONS_KEY,previousCompletions);
  }
}
function totalPremiumFund() { return state.participants.reduce((sum, p) => sum + calcParticipantEarnings(p).final, 0); }
function totalProfit() {
  let sum = 0;
  state.directions.forEach(d => {
    d.days.forEach(day => {
      if(day.autoContractRunId) return;
      const participants = d.participants.filter(e => e.dayId === day.id);
      const { isClosed } = checkContract(d.type, day, participants);
      if (isClosed) {
        if (d.type === 'Металлургия') sum += CONTRACTS[d.type].types[day.metalType]?.pay || 0;
        else sum += CONTRACTS[d.type].pay || CONTRACTS[d.type].totalPay || 0;
      }
    });
  });
  getCompletedContracts().forEach(c=>{sum+=Number(c.pay||0);});
  return sum;
}

// ==========================================
// РЕНДЕР
// ==========================================
function renderDashboard() {
  const profit = totalProfit(), fund = totalPremiumFund(), payouts = getPayouts();
  $('d-profit').textContent = Math.round(profit).toLocaleString('ru-RU') + ' $';
  $('d-fund').textContent = Math.round(fund).toLocaleString('ru-RU') + ' $';
  $('d-balance').textContent = Math.round(profit - fund).toLocaleString('ru-RU') + ' $';
  $('d-recipients').textContent = payouts.length;
  
  const tbody = $('payouts-body');
  tbody.innerHTML = payouts.length === 0 ? '<tr><td colspan="4" class="empty">Пока никто не получает премию</td></tr>' :
    payouts.map(p => {
      const hasStatic = p.static && p.static.trim() !== '';
      return `<tr>
        <td style="text-align:center; ${!hasStatic ? 'color:var(--red);font-weight:bold;' : ''}">${hasStatic ? escapeHtml(p.static) : 'НЕТ СТАТИКА!'}</td>
        <td style="text-align:left;"><span class="rank-dot" style="background:${getRankColor(p.rank)}"></span><strong>${escapeHtml(p.name)}</strong></td>
        <td style="text-align:center;">${p.rank}</td><td style="text-align:center;" class="money">${Math.round(p.calc.final).toLocaleString('ru-RU')} $</td>
      </tr>`;
    }).join('');

  const mobileBody = $('payouts-mobile');
  mobileBody.innerHTML = payouts.length === 0 ? '<div class="empty">Пока никто не получает премию</div>' :
    payouts.map(p => {
      const hasStatic = p.static && p.static.trim() !== '';
      return `
        <div class="mobile-card">
          <div class="row1">
            <strong><span class="rank-dot" style="background:${getRankColor(p.rank)}"></span>${escapeHtml(p.name)}</strong>
            <span class="money">${Math.round(p.calc.final).toLocaleString('ru-RU')} $</span>
          </div>
          <div class="row2">
            <span>Ранг: ${p.rank}</span>
            <span style="${!hasStatic ? 'color:var(--red);font-weight:bold;' : ''}">${hasStatic ? 'Ст: ' + escapeHtml(p.static) : 'НЕТ СТАТИКА!'}</span>
          </div>
        </div>`;
    }).join('');
  
  $('export-preview').textContent = generateExportText();
}

function generateExportText() {
  const payouts = getPayouts();
  const start = parseLocalDate(state.settings.startDate);
  const end = new Date(start); end.setDate(end.getDate() + 6);
  const f = d => `${String(d.getDate()).padStart(2,'0')}.${String(d.getMonth()+1).padStart(2,'0')}`;
  const dateStr = `с ${f(start)} по ${f(end)}`;
  
  let lines = ['staticId;amount;comment'];
  payouts.forEach(p => {
    if (p.static && p.static.trim() !== '') {
      lines.push(`${p.static.trim().replace(/[;\r\n]/g, '')};${Math.round(p.calc.final)};Премия ${dateStr}`);
    }
  });
  return lines.join('\n');
}

function doprankColor(name){
  const colors={'Рекрутер':'#54c7ec','Директор обсидианов':'#b18cff','Заместитель директора обсидианов':'#9575cd','Капитан гранитов':'#a7c7e7','Заместитель капитана гранитов':'#78909c'};
  return colors[name]||'#ff9a62';
}
function rankLabel(rank){const n=Number(rank)||1;return `${n} · ${RANK_TITLES[n]||'Без названия'}`;}
function renderParticipants() {
  const search = ($('search-participant')?.value || '').toLowerCase().trim();
  const searchType = $('search-type')?.value || 'name';
  const container = $('participants-container');
  if (!container) return;

  const statuses = [
    { key: 'Активен', label: 'УЧАСТНИКИ', class: 'status-active' },
    { key: 'Твинк', label: 'ТВИНК', class: 'status-twin' },
    { key: 'Отпуск', label: 'ОТПУСК', class: 'status-vacation' },
    { key: 'ЧС', label: 'ЧС', class: 'status-black' }
  ];

  container.innerHTML = statuses.map(st => {
    let filtered = state.participants.filter(p => {
      if (p.status !== st.key) return false;
      if (!search) return true;
      if (searchType === 'name') return (p.name || '').toLowerCase().includes(search);
      if (searchType === 'static') return String(p.static || '').includes(search);
      if (searchType === 'rank') return String(p.rank || '') === search;
      return true;
    });
    
    if (st.key !== 'ЧС') filtered.sort(sortParticipants);
    else filtered.sort((a, b) => (a.name || '').toLowerCase().localeCompare((b.name || '').toLowerCase()));
    if (filtered.length === 0) return '';

    const isCollapsed = state.collapsed[st.key], isBlack = (st.key === 'ЧС');

    return `
      <div class="status-block">
        <div class="status-header ${st.class}" onclick="toggleStatus('${st.key}')">
          <span>${st.label} <span style="font-size:14px; opacity:0.7; margin-left:5px;">(${filtered.length})</span></span>
          <span>${isCollapsed ? '▼' : '▲'}</span>
        </div>
        <div class="status-content ${isCollapsed ? 'collapsed' : ''}">
          <div class="table-wrap desktop-table">
            <table style="margin:0;">
              <thead>
                <tr>
                  <th style="text-align:left;">Имя</th>
                  ${!isBlack ? '<th style="text-align:center;">Ранг / доп. должность</th>' : ''}
                  <th style="text-align:center;">Статик</th>
                  ${isBlack ? '<th style="text-align:left;">Причина</th>' : ''}
                  <th style="text-align:center;">Статус</th>
                  ${!isBlack ? '<th style="text-align:center;">Металл.</th><th style="text-align:center;">Товары</th><th style="text-align:center;">Ателье</th><th style="text-align:center;">Коэф.</th><th style="text-align:center;">Итог</th>' : ''}
                  <th></th>
                </tr>
              </thead>
              <tbody>
                ${filtered.map(p => {
                  const c = calcParticipantEarnings(p), idx = state.participants.indexOf(p);
                  return `
                    <tr>
                      <td style="text-align:left;">${!isBlack ? `<span class="rank-dot" style="background:${getRankColor(p.rank)}"></span>` : ''}<input value="${escapeHtml(p.name || '')}" onchange="updateParticipant(${idx}, 'name', this.value)" style="width:140px; text-align:left;"></td>
                      ${!isBlack ? `<td><div class="inline-rank-controls"><select aria-label="Основной ранг" onchange="changeUserRank('${p.user_id||''}','${escapeHtml(p.static)}',this.value)" style="border-left:4px solid ${getRankColor(p.rank)};max-width:180px">${[10,9,8,7,6,5,4,3,2,1].map(n=>`<option value="${n}" ${Number(p.rank)===n?'selected':''}>${rankLabel(n)}</option>`).join('')}</select><select aria-label="Роль участника" onchange="changeUserDoprank('${p.user_id||''}','${escapeHtml(p.static)}',this.value)" style="border-left:4px solid ${doprankColor(p.doprank)};max-width:190px"><option value="">Без доп. должности</option>${[...BASE_DOPRANKS,...(state.customRanks||[])].map(x=>`<option value="${escapeHtml(x)}" ${p.doprank===x?'selected':''}>${escapeHtml(x)}</option>`).join('')}</select>${currentProfile?.is_super_admin&&p.user_id?`<select aria-label="Системные полномочия" title="Только главный администратор" onchange="changeUserRole('${p.user_id||''}',this.value)"><option value="member" ${p.account_role==='member'?'selected':''}>Участник</option><option value="deputy" ${p.account_role==='deputy'?'selected':''}>Заместитель</option><option value="admin" ${p.account_role==='admin'?'selected':''}>Администратор</option></select>`:''}</div></td>` : ''}
                      <td style="text-align:center;"><input value="${escapeHtml(p.static || '')}" onchange="updateParticipant(${idx}, 'static', this.value)" style="width:100px; text-align:center;" placeholder="Статик..."></td>
                      ${isBlack ? `<td style="text-align:left;"><input value="${escapeHtml(p.reason || '')}" onchange="updateParticipant(${idx}, 'reason', this.value)" style="width:200px; text-align:left;" placeholder="Причина..."></td>` : ''}
                      <td style="text-align:center;"><select onchange="updateParticipant(${idx}, 'status', this.value)" style="width:110px; text-align:center;">${['Активен','Отпуск','Твинк','ЧС'].map(s => `<option ${p.status===s?'selected':''}>${s}</option>`).join('')}</select></td>
                      ${!isBlack ? `
                        <td style="text-align:center;">${Math.round(c['Металлургия']).toLocaleString('ru-RU')}</td><td style="text-align:center;">${Math.round(c['Товары'] + c.extraFlight).toLocaleString('ru-RU')}</td><td style="text-align:center;">${Math.round(c['Ателье']).toLocaleString('ru-RU')}</td>
                        <td style="text-align:center;">${c.coeff}</td>
                        <td style="text-align:center;" class="money">${Math.round(c.final).toLocaleString('ru-RU')} $</td>
                      ` : ''}
                      <td class="row-actions" style="text-align:center;"><button onclick="removeParticipant(${idx})">✕</button></td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>

          <div class="mobile-cards">
            ${filtered.map(p => {
              const c = calcParticipantEarnings(p), idx = state.participants.indexOf(p);
              return `
                <div class="mobile-card">
                  <div class="row1">
                    <div style="display:flex; align-items:center; gap:5px;">
                      ${!isBlack ? `<span class="rank-dot" style="background:${getRankColor(p.rank)}"></span>` : ''}
                      <input value="${escapeHtml(p.name || '')}" onchange="updateParticipant(${idx}, 'name', this.value)" style="width:120px; font-size:14px; text-align:left;">
                    </div>
                    <button class="btn btn-danger" style="padding:4px 8px; min-height:auto; font-size:12px;" onclick="removeParticipant(${idx})">✕</button>
                  </div>
                  
                  <div class="row2">
                    ${!isBlack ? `<div><label>Ранг</label><select onchange="changeUserRank('${p.user_id||''}','${escapeHtml(p.static)}',this.value)" style="border-left:4px solid ${getRankColor(p.rank)}">${[10,9,8,7,6,5,4,3,2,1].map(n=>`<option value="${n}" ${Number(p.rank)===n?'selected':''}>${rankLabel(n)}</option>`).join('')}</select></div><div><label>Роль участника</label><select onchange="changeUserDoprank('${p.user_id||''}','${escapeHtml(p.static)}',this.value)" style="border-left:4px solid ${doprankColor(p.doprank)}"><option value="">Нет</option>${[...BASE_DOPRANKS,...(state.customRanks||[])].map(x=>`<option value="${escapeHtml(x)}" ${p.doprank===x?'selected':''}>${escapeHtml(x)}</option>`).join('')}</select></div>${currentProfile?.is_super_admin&&p.user_id?`<div><label>Полномочия</label><select onchange="changeUserRole('${p.user_id}',this.value)"><option value="member" ${p.account_role==='member'?'selected':''}>Участник</option><option value="deputy" ${p.account_role==='deputy'?'selected':''}>Заместитель</option><option value="admin" ${p.account_role==='admin'?'selected':''}>Администратор</option></select></div>`:''}` : ''}
                    <div><label style="font-size:10px;color:var(--text-muted);">Статик</label><input value="${escapeHtml(p.static || '')}" onchange="updateParticipant(${idx}, 'static', this.value)" style="text-align:center;" placeholder="Статик..."></div>
                    <div><label style="font-size:10px;color:var(--text-muted);">Статус</label><select onchange="updateParticipant(${idx}, 'status', this.value)">${['Активен','Отпуск','Твинк','ЧС'].map(s => `<option ${p.status===s?'selected':''}>${s}</option>`).join('')}</select></div>
                  </div>

                  ${isBlack ? `<div style="margin-top:5px;"><label style="font-size:10px;color:var(--text-muted);">Причина</label><input value="${escapeHtml(p.reason || '')}" onchange="updateParticipant(${idx}, 'reason', this.value)" placeholder="Причина..."></div>` : ''}

                  ${!isBlack ? `
                  <div style="font-size:12px; margin-top:5px; color:var(--text-muted); display:grid; grid-template-columns:1fr 1fr; gap:5px; text-align:left;">
                    <span>Металл: <b style="color:var(--text);">${c['Металлургия'].toFixed(0)}</b></span>
                    <span>Товары: <b style="color:var(--text);">${Math.round(c['Товары'] + c.extraFlight).toLocaleString('ru-RU')}</b></span>
                    <span>Ателье: <b style="color:var(--text);">${c['Ателье'].toFixed(0)}</b></span>
                    <span>Коэф: <b style="color:var(--text);">${c.coeff}</b></span>
                  </div>
                  <div class="row3">
                    <span style="font-size:11px;color:var(--text-muted);">Итог с учётом коэффициента и дополнительных начислений</span>
                    <span class="money">${Math.round(c.final).toLocaleString('ru-RU')} $</span>
                  </div>
                  ` : ''}
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function renderDirections() {
  const container = $('directions-container');
  if (!container) return;
  const types = [
    { key: 'Металлургия', icon: '⛏️', cls: 'metallurgy' },
    { key: 'Товары', icon: '📦', cls: 'goods' },
    { key: 'Ателье', icon: '✂️', cls: 'atelier' }
  ];
  const activeParticipants = state.participants.filter(p => p.status === 'Активен').sort(sortParticipants);
  
  container.innerHTML = types.map(t => {
    const dir = state.directions.find(d => d.type === t.key);
    if (!dir) return `<div class="card ${t.cls}"><h2>${t.icon} ${t.key}</h2><p class="empty">Не добавлено</p></div>`;
    const dirIdx = state.directions.indexOf(dir), config = CONTRACTS[t.key];
    
    return `
      <div class="card">
        <div class="flex-between" style="margin-bottom:15px;">
          <h2 style="margin:0; color:var(--text);">${t.icon} ${t.key}</h2>
          <button class="btn btn-danger" onclick="removeDirection(${dirIdx})">Удалить</button>
        </div>
        <div class="days-grid">
          ${dir.days.map((d, dayIdx) => {
            const participants = dir.participants.filter(e => e.dayId === d.id);
            const { totalAmount, isClosed, infoText, norm } = checkContract(t.key, d, participants);
            const isCollapsed = state.uiCollapsed[d.id] ? 'collapsed' : '';
            const normPerPerson = t.key === 'Металлургия' ? config.types[d.metalType].maxPerPerson : 
                                  (t.key === 'Товары' ? config.partAmount : 
                                  (t.key === 'Ателье' ? config.totalNorm : 0));

            return `
              <div class="day-card ${t.cls} ${isCollapsed}" id="day-${d.id}">
                <h3 onclick="toggleDay('${d.id}')">
                  <div>${escapeHtml(d.name)} <span style="font-weight:normal; font-size:13px; margin-left:10px; color:var(--text-muted);">${escapeHtml(d.date)}</span></div>
                  <div style="display:flex; align-items:center;">
                    <span class="status-mini ${isClosed ? 'closed' : 'open'}">${isClosed ? 'Закрыт' : totalAmount + '/' + norm}</span>
                    <span>${isCollapsed ? '▼' : '▲'}</span>
                  </div>
                </h3>
                
                <div class="collapse-content">
                  ${t.key === 'Металлургия' ? `<div class="form-row" style="grid-template-columns:1fr; margin-bottom:5px;"><div><label>Тип металла</label><select onchange="updateDay(${dirIdx}, ${dayIdx}, 'metalType', this.value)">${Object.keys(config.types).map(m => `<option ${d.metalType===m?'selected':''}>${m}</option>`).join('')}</select></div></div>` : ''}
                  
                  <div class="info-badge">${infoText}</div>
                  
                  <div class="form-row" style="grid-template-columns:1fr 1fr;">
                    <div><label>Ответственный</label>
                      <select onchange="updateDay(${dirIdx}, ${dayIdx}, 'responsible', this.value)">
                        <option value="">—</option>
                        ${activeParticipants.map(p => `<option value="${escapeHtml(p.name)}" ${d.responsible===p.name?'selected':''}>${escapeHtml(p.name)} (${escapeHtml(p.static)})</option>`).join('')}
                      </select>
                    </div>
                    <div><label>Затраты (возврат)</label><input type="number" min="0" step="any" value="${escapeHtml(d.costs || 0)}" onchange="updateDay(${dirIdx}, ${dayIdx}, 'costs', this.value)"></div>
                  </div>
                  
                  ${t.key === 'Товары' ? (() => {
                    const loaders = Array.isArray(d.loadingParticipants) ? d.loadingParticipants : [];
                    return `<details class="loading-roster"><summary>Погрузка · ${loaders.length} ${loaders.length===1?'участник':loaders.length>=2&&loaders.length<=4?'участника':'участников'}</summary><div class="loading-roster-list">${loaders.length ? loaders.map(x=>`<div><span class="loading-roster-check">✓</span><b>${escapeHtml(x.name || 'Без имени')}</b>${x.static ? `<span class="help"> · ${escapeHtml(x.static)}</span>` : ''}</div>`).join('') : '<span class="help">Пока никто не числится только в погрузке.</span>'}</div></details>`;
                  })() : ''}
                  <div class="divider" style="margin:10px 0;"></div>
                  <div style="font-size:13px; color:var(--text-muted); margin-bottom:5px;">Участники дня:</div>
                  <button class="btn btn-outline" style="padding:4px 8px; font-size:12px; margin-bottom:8px; min-height:auto;" onclick="addContribution(${dirIdx}, ${dayIdx}, ${normPerPerson})">+ Добавить</button>
                  
                  <div style="max-height:200px; overflow-y:auto;">
                    <table>
                      <thead><tr><th style="text-align:center;">Имя</th><th style="text-align:center;">Кол-во</th>${t.key === 'Товары' ? '<th title="Грузил самолёт" style="text-align:center;">✈️</th>' : ''}<th></th></tr></thead>
                      <tbody>
                        ${participants.map(e => {
                          const ei = dir.participants.indexOf(e);
                          return `
                            <tr>
                              <td style="padding:2px;"><select onchange="updateContribution(${dirIdx}, ${ei}, 'name', this.value)" style="font-size:13px;"><option value="">—</option>${activeParticipants.map(p => `<option value="${p.name}" ${e.name===p.name?'selected':''}>${escapeHtml(p.name)} (${escapeHtml(p.static)})</option>`).join('')}</select></td>
                              <td style="padding:2px; width:80px;"><input type="number" min="0" step="any" value="${escapeHtml(e.amount || 0)}" onchange="updateContribution(${dirIdx}, ${ei}, 'amount', this.value)" style="font-size:13px; text-align:center;"></td>
                              ${t.key === 'Товары' ? `<td style="padding:2px; width:40px; text-align:center;"><input type="checkbox" title="Грузил самолёт" ${e.flight ? 'checked' : ''} onchange="updateContribution(${dirIdx}, ${ei}, 'flight', this.checked)"></td>` : ''}
                              <td style="padding:2px; width:30px;" class="row-actions"><button onclick="removeContribution(${dirIdx}, ${ei})" style="font-size:14px;">✕</button></td>
                            </tr>
                          `;
                        }).join('')}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }).join('');
}

// ==========================================
// ЛОГИКА УПРАВЛЕНИЯ
// ==========================================
function toggleDay(dayId) {
  if (state.uiCollapsed[dayId]) delete state.uiCollapsed[dayId];
  else state.uiCollapsed[dayId] = true;
  save();
  renderDirections();
}

function toggleStatus(key) { state.collapsed[key] = !state.collapsed[key]; save(); renderParticipants(); }
function openAddModal() { $('m-name').value = ''; $('m-static').value = ''; $('m-rank').value = 1; $('m-status').value = 'Активен'; $('m-reason').value = ''; toggleReasonField(); $('add-modal').classList.add('show'); }
function closeAddModal() { $('add-modal').classList.remove('show'); }
function toggleReasonField() { $('m-reason-wrap').style.display = $('m-status').value === 'ЧС' ? 'block' : 'none'; }
function saveNewParticipant() {
  const name = $('m-name').value.trim(), staticId = $('m-static').value.trim(), rank = Number($('m-rank').value);
  if (!name) return toast('Введите имя!');
  if (state.participants.some(p => p.name.toLowerCase() === name.toLowerCase())) return toast('Участник с таким именем уже есть');
  if (!/^\d+$/.test(staticId)) return toast('Статик должен содержать только цифры');
  if (!Number.isInteger(rank) || rank < 0 || rank > 10) return toast('Ранг должен быть от 0 до 10');
  state.participants.push({ name, static: staticId, rank, status: $('m-status').value, reason: $('m-reason').value.trim(), bonus: 0, manual: true });
  save(); closeAddModal(); refreshAll(); toast('Участник добавлен');
}
function updateParticipant(idx, field, value) {
  const participant = state.participants[idx];
  if (!participant) return;
  if (field === 'name') {
    value = String(value).trim();
    if (!value) return refreshAll();
    if (state.participants.some((p, i) => i !== idx && p.name.toLowerCase() === value.toLowerCase())) { toast('Имя занято'); return refreshAll(); }
    const previousName = participant.name;
    state.directions.forEach(dir => {
      dir.days.forEach(day => { if (day.responsible === previousName) day.responsible = value; });
      dir.participants.forEach(entry => { if (entry.name === previousName) entry.name = value; });
      dir.days.forEach(day => (day.loadingParticipants || []).forEach(entry => { if (entry.name === previousName) entry.name = value; }));
    });
  } else if (field === 'rank') {
    const n = Number(value); if (!Number.isInteger(n) || n < 0 || n > 10) return refreshAll(); value = n;
  } else if (field === 'bonus') { value = Number(value); if (!Number.isFinite(value)) return refreshAll(); }
  else if (field === 'static') { value = String(value).trim(); if (value && !/^\d+$/.test(value)) return refreshAll(); }
  
  participant[field] = value;
  save(); refreshAll();
}
function removeParticipant(idx) {
  const participant=state.participants[idx];if(!participant)return;
  if(!['admin','deputy'].includes(currentProfile?.role))return toast('Недостаточно прав');
  showConfirm('Удалить участника?',`Удалить ${participant.name} и связанный аккаунт? Его отчёты и профиль также будут удалены. Это действие необратимо.`,'Удалить',async()=>{
    try{
      if(sb&&participant.user_id){const {data:owned,error:ownedErr}=await sb.from('reports').select('proof_path').eq('user_id',participant.user_id);if(ownedErr)throw ownedErr;const paths=(owned||[]).map(x=>x.proof_path).filter(Boolean);if(paths.length){const {error:storageError}=await sb.storage.from('report-proofs').remove(paths);if(storageError)throw storageError;}const {error}=await sb.rpc('admin_delete_member',{p_user_id:participant.user_id});if(error)throw error;}
      else if(!sb&&participant.user_id){const raw=JSON.parse(localStorage.getItem(LOCAL_AUTH_KEY)||'{"users":[]}');raw.users=(raw.users||[]).filter(u=>u.profile?.id!==participant.user_id);localStorage.setItem(LOCAL_AUTH_KEY,JSON.stringify(raw));}
      state.directions.forEach(dir=>{dir.participants=dir.participants.filter(e=>e.name!==participant.name);dir.days.forEach(day=>{if(day.responsible===participant.name)day.responsible='';day.loadingParticipants=(day.loadingParticipants||[]).filter(e=>e.name!==participant.name&&(!e.static||e.static!==String(participant.static)));});});
      state.participants.splice(idx,1);save();await reloadRosterFromProfiles();toast('Участник и его аккаунт удалены.');
    }catch(e){toast('Не удалось удалить участника: '+friendlyAuthError(e));}
  });
}

function addDirectionBlock(type) {
  if (state.directions.some(d => d.type === type)) return toast('Это направление уже добавлено!');
  const dir = { id: Date.now(), type, days: [], participants: [] };
  const dayNames = ['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
  dir.days = dayNames.map((n, i) => {
    const d = parseLocalDate(state.settings.startDate); d.setDate(d.getDate() + i);
    return { id: dir.id + '-' + i, name: n, date: formatShortDate(d), responsible: '', costs: CONTRACTS[type]?.openCost || 0, metalType: 'Олово' };
  });
  state.directions.push(dir); save(); renderDirections();
}
function removeDirection(di) { 
  showConfirm("Удалить направление?", "Все записи в этом направлении будут удалены.", "Удалить", () => {
    state.directions.splice(di, 1); save(); refreshAll();
  });
}
function updateDay(di, dayIdx, field, value) {
  const day = state.directions[di]?.days?.[dayIdx];
  if (!day) return;
  if (field === 'costs') { value = Number(value); if (!Number.isFinite(value) || value < 0) return; }
  
  if (field === 'metalType') {
    const newMax = CONTRACTS['Металлургия'].types[value].maxPerPerson;
    const dayId = day.id;
    state.directions[di].participants.forEach(e => {
      if (e.dayId === dayId) e.amount = newMax;
    });
  }

  day[field] = value; save(); refreshAll();
}
function addContribution(di, dayIdx, defaultAmount = 0) {
  const day = state.directions[di]?.days?.[dayIdx];
  if (!day) return;
  state.directions[di].participants.push({ dayId: String(day.id), name: '', amount: defaultAmount, flight: false });
  save(); renderDirections();
}
function updateContribution(di, ei, field, value) {
  const entry = state.directions[di]?.participants?.[ei];
  if (!entry) return;
  if (field === 'amount') { value = Number(value); if (!Number.isFinite(value) || value < 0) return; }
  entry[field] = value;
  if (field === 'flight') {
    // The checkbox belongs to a contributor row; it must not create a second loader-only row.
    // Keep an explicit staff override so the next report sync does not undo a manual correction.
    entry.flightManualOverride = true;
    const dir = state.directions[di], day = dir?.days?.find(d => String(d.id) === String(entry.dayId));
    if (day) {
      const person = state.participants.find(p => p.name === entry.name || (entry.static && String(p.static) === String(entry.static)));
      const staticId = String(entry.static || person?.static || '');
      day.loadingParticipants = (day.loadingParticipants || []).filter(x =>
        !((staticId && String(x.static || '') === staticId) || (!staticId && x.name === entry.name))
      );
    }
  }
  save(); refreshAll();
}
function removeContribution(di, ei) { state.directions[di].participants.splice(ei, 1); save(); refreshAll(); }

function updateHeaderCalendar(){
  const start=parseLocalDate(state.settings.startDate);if(!Number.isFinite(start.getTime()))return;
  const end=new Date(start);end.setDate(end.getDate()+6);
  const headerDate=d=>`${String(d.getDate()).padStart(2,'0')} - ${String(d.getMonth()+1).padStart(2,'0')}`;const range=`${headerDate(start)} — ${headerDate(end)}`;const today=getAppNow();
  const el=$('header-week');if(el)el.innerHTML=`${range}<small class=\"header-today\">${headerDate(today)}<span>${today.getFullYear()}</span></small>`;
}

function renderSettings() {
  $('s-start-date').value = state.settings.startDate;
  const end = parseLocalDate(state.settings.startDate); end.setDate(end.getDate() + 6);
  $('s-end-date').value = end.toLocaleDateString('ru-RU');
  $('s-metall').value = state.settings.shares['Металлургия'];
  $('s-goods').value = state.settings.shares['Товары'];
  $('s-atelier').value = state.settings.shares['Ателье'];
  updateHeaderCalendar();
  
  const coeffBody = $('rank-coeffs-body');
  coeffBody.innerHTML = [10,9,8,7,6,5,4,3,2,1].map(r => `
    <div class="coeff-item">
      <label>Ранг ${r}</label>
      <input type="number" id="coeff-${r}" value="${state.settings.coeffs[r]}" min="0" max="1" step="0.05">
    </div>
  `).join('');
}
function saveSettings() {
  const startDate = $('s-start-date').value;
  if (!Number.isFinite(parseLocalDate(startDate).getTime())) return toast('Укажите корректную дату');
  const fields = { 'Металлургия': $('s-metall').value, 'Товары': $('s-goods').value, 'Ателье': $('s-atelier').value };
  const nextShares = {};
  
  for (const [key, raw] of Object.entries(fields)) {
    const n = Number(raw);
    if (String(raw).trim() === '' || !Number.isFinite(n) || n < 0 || n > 1) return toast('Доля должна быть от 0 до 1');
    if (n >= 1) return toast('Казна останется с 0. Семья не должна работать в ноль.');
    nextShares[key] = n;
  }
  
  state.settings.startDate = startDate;
  state.settings.shares = nextShares;
  state.directions.forEach(dir => dir.days.forEach((day, i) => {
    const date = parseLocalDate(startDate); date.setDate(date.getDate() + i); day.date = formatShortDate(date);
  }));
  save(); refreshAll();
  if(typeof renderWeeklyReports==='function')renderWeeklyReports();
}
function saveCoeffs() {
  [1,2,3,4,5,6,7,8,9,10].forEach(r => {
    const val = Number($('coeff-' + r).value);
    if (Number.isFinite(val) && val >= 0 && val <= 1) state.settings.coeffs[r] = val;
  });
  save(); refreshAll(); toast('Коэффициенты сохранены');
}

function exportData() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob); const a = document.createElement('a');
  a.href = url; a.download = `stone_family_${state.settings.startDate}.json`; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000); toast('Экспортировано');
}
function importData(event) {
  const file = event.target.files?.[0]; if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const parsed = JSON.parse(e.target.result); const imported = normalizeState(parsed);
      showConfirm("Импорт данных", "Заменить текущие данные импортированными?", "Импортировать", () => {
        const previous = cloneJson(state); state = imported;
        if (!save()) { state = previous; toast('Импорт не сохранён'); }
        else { refreshAll(); toast('Импортировано'); }
      });
    } catch (err) { toast('Ошибка файла'); }
    event.target.value = '';
  };
  reader.readAsText(file);
}
function resetToDefaults() { 
  showConfirm("Сброс участников", "Сбросить список участников к заводскому? Настройки, контракты и архив останутся.", "Сбросить", () => {
    state.participants = cloneJson(DEFAULT_PARTICIPANTS); save(); refreshAll(); toast('Список сброшен');
  });
}
function confirmClearAll() {
  showConfirm("Очистить ВСЁ?", "Это действие удалит всех участников, все контракты, архив и настройки. Восстановить данные будет невозможно!", "Удалить всё", () => {
    localStorage.removeItem(STORAGE_KEY); location.reload();
  });
}
function archiveOneWeekAndAdvance(){
  const currentStart=parseLocalDate(state.settings.startDate);if(!Number.isFinite(currentStart.getTime()))return;
  const currentEnd=new Date(currentStart);currentEnd.setDate(currentEnd.getDate()+6);
  const snapshot={id:`${state.settings.startDate}-${Date.now()}`,startDate:state.settings.startDate,endDate:toLocalDateString(currentEnd),grossProfit:totalProfit(),paidFund:totalPremiumFund(),recipients:getPayouts().length,participants:cloneJson(state.participants),directions:cloneJson(state.directions),settings:cloneJson(state.settings),contractCompletions:cloneJson(getCompletedContracts())};
  if(state.directions.length||getCompletedContracts().length||state.participants.some(p=>finiteNumber(p.bonus,0)!==0)||cachedReports.length)state.history.push(snapshot);
  const nextStart=new Date(currentStart);nextStart.setDate(nextStart.getDate()+7);state.settings.startDate=toLocalDateString(nextStart);
  state.directions=[];state.participants.forEach(p=>p.bonus=0);state.contractCompletions=[];
  if(!sb)localStorage.setItem(LOCAL_COMPLETIONS_KEY,'[]');
}
function compactMonthlyArchives(){
  const currentMonth=state.settings.startDate.slice(0,7);const old=(state.history||[]).filter(w=>String(w.startDate||'').slice(0,7)<currentMonth);
  const byMonth=new Map();old.forEach(w=>{const m=String(w.startDate).slice(0,7);if(!byMonth.has(m))byMonth.set(m,[]);byMonth.get(m).push(w);});
  state.monthlyHistory=state.monthlyHistory||[];
  for(const [month,weeks] of byMonth){if(state.monthlyHistory.some(x=>x.month===month))continue;state.monthlyHistory.push({id:`month-${month}`,month,monthLabel:new Date(month+'-01T00:00:00').toLocaleDateString('ru-RU',{month:'long',year:'numeric'}),weeks,paidFund:weeks.reduce((n,w)=>n+finiteNumber(w.paidFund),0)});}
  if(old.length){const ids=new Set(old.map(x=>x.id));state.history=state.history.filter(x=>!ids.has(x.id));}
  state.yearlyHistory=state.yearlyHistory||[];
  const monthsByYear=new Map();
  state.monthlyHistory.forEach(m=>{const y=String(m.month||'').slice(0,4);if(/^\d{4}$/.test(y)){if(!monthsByYear.has(y))monthsByYear.set(y,[]);monthsByYear.get(y).push(m);}});
  for(const [year,months] of monthsByYear){if(months.length>=12&&!state.yearlyHistory.some(y=>String(y.year)===year)){state.yearlyHistory.push({id:`year-${year}`,year,months:cloneJson(months),paidFund:months.reduce((n,m)=>n+finiteNumber(m.paidFund),0)});const ids=new Set(months.map(m=>m.id));state.monthlyHistory=state.monthlyHistory.filter(m=>!ids.has(m.id));}}
}
function getLocalReportArchives(){try{return JSON.parse(localStorage.getItem('stone_family_local_report_archives_v1')||'{"weekly":[],"monthly":[]}');}catch(e){return {weekly:[],monthly:[]};}}
function archiveLocalReports(currentMonday){
  if(sb)return false;
  const key='stone_family_local_reports',rows=JSON.parse(localStorage.getItem(key)||'[]'),runs=JSON.parse(localStorage.getItem(LOCAL_RUNS_KEY)||'[]'),archive=getLocalReportArchives();
  const cutoff=parseLocalDate(currentMonday);const move=[],keep=[];
  rows.forEach(r=>{const d=new Date(r.created_at||0),run=r.run_id&&runs.find(x=>String(x.id)===String(r.run_id));const isClosed=!r.run_id||!run||['closed','cancelled'].includes(run.status);if(d<cutoff&&['approved','rejected'].includes(r.status)&&isClosed)move.push(r);else keep.push(r);});
  if(!move.length)return false;
  const groups=new Map();move.forEach(r=>{const d=new Date(r.created_at),monday=new Date(d);const day=monday.getDay()||7;monday.setDate(monday.getDate()-day+1);const wk=toLocalDateString(monday);if(!groups.has(wk))groups.set(wk,[]);groups.get(wk).push(r);});
  for(const [week_start,reports] of groups){let existing=archive.weekly.find(x=>x.week_start===week_start);if(existing)existing.reports.push(...reports);else archive.weekly.push({week_start,reports});}
  const monthNow=currentMonday.slice(0,7),old=archive.weekly.filter(w=>w.week_start.slice(0,7)<monthNow),byMonth=new Map();old.forEach(w=>{const m=w.week_start.slice(0,7);if(!byMonth.has(m))byMonth.set(m,[]);byMonth.get(m).push(w);});
  for(const [month,weeks] of byMonth){let existing=archive.monthly.find(x=>x.month===month);if(existing)existing.weeks.push(...weeks);else archive.monthly.push({id:'month-'+month,month,monthLabel:new Date(month+'-01T00:00:00').toLocaleDateString('ru-RU',{month:'long',year:'numeric'}),weeks});}
  const movedWeeks=new Set(old.map(w=>w.week_start));archive.weekly=archive.weekly.filter(w=>!movedWeeks.has(w.week_start));
  localStorage.setItem('stone_family_local_report_archives_v1',JSON.stringify(archive));localStorage.setItem(key,JSON.stringify(keep));return true;
}
async function ensureWeeklyRollover(){
  const current=getCurrentMonday();let guard=0;const localReportsArchived=archiveLocalReports(current);
  while(state.settings.startDate<current&&guard++<60)archiveOneWeekAndAdvance();
  if(guard){compactMonthlyArchives();save();toast('Рабочая неделя обновлена автоматически. Предыдущие данные сохранены в архиве.');}
  else if(localReportsArchived){toast('История отчётов перенесена в архив.');}
}
function newWeek() {
  showConfirm("Новая неделя", "Сохранить текущую неделю в архив и начать новую? Текущие вклады и надбавки очистятся.", "Начать", () => {
    const previousState = cloneJson(state);
    archiveOneWeekAndAdvance();compactMonthlyArchives();
    if (!save()) { state = previousState; refreshAll(); return; }
    refreshAll(); if(typeof renderWeeklyReports==='function')renderWeeklyReports(); toast('Новая неделя начата');
  });
}

function renderHistory() {
  const container = $('week-history'); if (!container) return;
  const yearly=state.yearlyHistory||[],monthly=state.monthlyHistory||[],weekly=state.history||[];
  if(!yearly.length&&!monthly.length&&!weekly.length){container.innerHTML='<p class="empty">Архив пока пуст</p>';return;}
  const yearHtml=yearly.slice().reverse().map(item=>`<div class="mobile-card archive-year"><strong>${escapeHtml(item.year)} год</strong><div class="help">Месяцев: ${(item.months||[]).length} · Выплачено: ${Math.round(finiteNumber(item.paidFund)).toLocaleString('ru-RU')} $</div><div class="archive-actions"><button class="btn btn-outline" onclick="downloadYearlyArchive('${escapeHtml(item.id)}')">Скачать</button><button class="btn btn-danger" onclick="deleteYearlyArchive('${escapeHtml(item.id)}')">Удалить</button></div></div>`).join('');
  const monthHtml=monthly.slice().reverse().map(item=>`<div class="mobile-card archive-month"><strong>${escapeHtml(item.monthLabel||item.month||'Месячный архив')}</strong><div class="help">Недель: ${(item.weeks||[]).length} · Выплачено: ${Math.round(finiteNumber(item.paidFund)).toLocaleString('ru-RU')} $</div><div class="archive-actions"><button class="btn btn-outline" onclick="downloadMonthlyArchive('${escapeHtml(item.id)}')">Скачать</button><button class="btn btn-danger" onclick="deleteMonthlyArchive('${escapeHtml(item.id)}')">Удалить</button></div></div>`).join('');
  const weekHtml=weekly.slice().reverse().map(item=>{const start=parseLocalDate(item.startDate),end=parseLocalDate(item.endDate);const label=`${formatShortDate(start)} — ${formatShortDate(end)}`;return `<div class="mobile-card archive-week"><strong>${label}</strong><div class="help">Выплаты: ${Math.round(finiteNumber(item.paidFund)).toLocaleString('ru-RU')} $</div><div class="archive-actions"><button class="btn btn-outline" onclick="downloadArchiveWeek('${escapeHtml(item.id)}')">Скачать</button><button class="btn btn-danger" onclick="deleteArchiveWeek('${escapeHtml(item.id)}')">Удалить</button></div></div>`;}).join('');
  container.innerHTML=(yearHtml?`<details class="archive-group"><summary>Годовые архивы (${yearly.length})</summary>${yearHtml}</details>`:'')+(monthHtml?`<details class="archive-group"><summary>Месячные архивы (${monthly.length})</summary>${monthHtml}</details>`:'')+(weekHtml?`<details class="archive-group"><summary>Недельные архивы (${weekly.length})</summary>${weekHtml}</details>`:'');
}
function downloadMonthlyArchive(id){const item=(state.monthlyHistory||[]).find(x=>String(x.id)===String(id));if(!item)return toast('Архив не найден');downloadJsonArchive(item,`stone-family-month-${item.month||'archive'}.json`);}
function downloadYearlyArchive(id){const item=(state.yearlyHistory||[]).find(x=>String(x.id)===String(id));if(!item)return toast('Архив не найден');downloadJsonArchive(item,`stone-family-year-${item.year||'archive'}.json`);}
function downloadJsonArchive(item,name){const blob=new Blob([JSON.stringify(item,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function deleteArchiveWeek(id){showConfirm('Удалить архив недели?','Эта неделя будет удалена из архива без возможности восстановления.','Удалить',()=>{state.history=(state.history||[]).filter(h=>String(h.id)!==String(id));save();renderHistory();toast('Недельный архив удалён');});}
function deleteMonthlyArchive(id){showConfirm('Удалить месячный архив?','Все недели внутри этого месячного архива будут удалены вместе с ним.','Удалить',()=>{state.monthlyHistory=(state.monthlyHistory||[]).filter(h=>String(h.id)!==String(id));save();renderHistory();toast('Месячный архив удалён');});}
function deleteYearlyArchive(id){showConfirm('Удалить годовой архив?','Все месяцы внутри этого годового архива будут удалены вместе с ним.','Удалить',()=>{state.yearlyHistory=(state.yearlyHistory||[]).filter(h=>String(h.id)!==String(id));save();renderHistory();toast('Годовой архив удалён');});}
function confirmClearArchive(){if(!(state.history||[]).length)return toast('Недельный архив уже пуст');showConfirm('Очистить недельные архивы?','Удалить все сохранённые недельные архивы? Месячные и годовые архивы не затрагиваются.','Удалить все',()=>{state.history=[];save();renderHistory();toast('Недельные архивы очищены');});}

function downloadArchiveWeek(id) {
  const item = state.history.find(h => h.id === id);
  if (!item) return toast('Не найдено');
  const blob = new Blob([JSON.stringify(item, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob); const a = document.createElement('a');
  a.href = url; a.download = `archive_${item.startDate}.json`; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000); toast('Скачано');
}

function copyExport() {
  const text = generateExportText();
  if (text.split('\n').length <= 1) return toast('Нет данных');
  const fallback = () => { const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); toast('Скопировано'); };
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(() => toast('Скопировано в буфер')).catch(fallback);
  else fallback();
}
function downloadExport() {
  const text = generateExportText();
  if (text.split('\n').length <= 1) return toast('Нет данных');
  const blob = new Blob([text], { type: 'text/plain' });
  const url = URL.createObjectURL(blob); const a = document.createElement('a');
  a.href = url; a.download = `premiums_${state.settings.startDate}.txt`; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000); toast('Файл скачан');
}

function refreshAll() { renderDashboard(); renderParticipants(); renderDirections(); renderSettings(); renderHistory(); }
function toggleMenu() { $('main-nav').classList.toggle('open'); }

document.querySelectorAll('#main-nav button').forEach(btn => btn.addEventListener('click', () => openPage(btn.dataset.page)));

try {
  if (!sessionStorage.getItem('splashShown')) {
    sessionStorage.setItem('splashShown', 'true');
    setTimeout(() => $('splash-screen')?.classList.add('hidden'), 2800);
  } else { $('splash-screen').style.display = 'none'; }
} catch (e) { $('splash-screen').style.display = 'none'; }

cleanupLocalStorage();
load();
refreshAll();
bootAuth();
updateReportActions();
