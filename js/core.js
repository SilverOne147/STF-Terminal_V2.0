const SB_URL = window.STONE_CONFIG?.supabaseUrl || '';
const SB_KEY = window.STONE_CONFIG?.supabaseAnonKey || '';
const sb = (SB_URL && SB_KEY && window.supabase) ? window.supabase.createClient(SB_URL, SB_KEY) : null;
const LOCAL_AUTH_KEY = 'stone_family_local_auth_v1';
const LOCAL_CLEANUP_VERSION='stone_family_cleanup_v3';
function cleanupLocalStorage(){
  if(localStorage.getItem(LOCAL_CLEANUP_VERSION)==='1')return;
  // Remove only obsolete demo/test credentials. Keep calculator state, reports, active runs and archived weeks.
  ['stone_family_test_accounts','stone_family_demo_accounts','stone_family_auth_test','stone_family_temp_users'].forEach(k=>localStorage.removeItem(k));
  try{
    const raw=JSON.parse(localStorage.getItem(LOCAL_AUTH_KEY)||'{"users":[]}');
    const registered=new Set((raw.users||[]).map(u=>String(u.profile?.game_static||'')));
    const stored=localStorage.getItem(STORAGE_KEY);
    if(stored){const data=JSON.parse(stored);if(Array.isArray(data.participants)){
      data.participants=data.participants.filter(p=>['Твинк','ЧС'].includes(p.status)||registered.has(String(p.static))||p.manual);
      localStorage.setItem(STORAGE_KEY,JSON.stringify(data));
    }}
  }catch(e){console.warn('Локальные данные не очищены: некорректное хранилище',e);}
  localStorage.setItem(LOCAL_CLEANUP_VERSION,'1');
}
let currentProfile = null;
let reportFile = null;
let cachedReports = [];
let remoteStateLoaded = false;

function showAuthPanel(name){
  ['login','register','recover','reset'].forEach(k=>document.getElementById('auth-'+k).classList.toggle('app-hidden',k!==name));
  const msg=document.getElementById('auth-message'); if(msg) msg.textContent='';
}
function authMessage(s){const el=document.getElementById('auth-message'); if(el) el.textContent=s;}
function friendlyAuthError(error){
  const m=String(error?.message||error||'').toLowerCase();
  if(/invalid login credentials|invalid email or password/.test(m))return 'Неверная почта или пароль.';
  if(/email not confirmed/.test(m))return 'Почта ещё не подтверждена. Откройте письмо от Supabase.';
  if(/user already registered|already registered|already been registered/.test(m))return 'Аккаунт с такой почтой уже существует.';
  if(/password should be at least|weak password/.test(m))return 'Пароль слишком простой или короче 8 символов.';
  if(/invalid email/.test(m))return 'Проверьте правильность адреса электронной почты.';
  if(/rate limit|too many requests/.test(m))return 'Слишком много попыток. Подождите немного и повторите.';
  if(/network|fetch/.test(m))return 'Не удалось подключиться к серверу. Проверьте интернет.';
  if(/duplicate key|profiles_game_static_key/.test(m))return 'Этот игровой статик уже привязан к другому аккаунту.';
  return error?.message||String(error)||'Неизвестная ошибка авторизации.';
}

function roleLabel(role){return ({admin:'Администратор',deputy:'Заместитель администратора',member:'Участник'})[role]||'Участник';}
function showReportTab(tab){const f=document.getElementById('report-form-panel'),h=document.getElementById('report-history-panel');if(f)f.classList.toggle('app-hidden',tab!=='form');if(h)h.classList.toggle('app-hidden',tab!=='history');document.getElementById('report-tab-form')?.classList.toggle('btn-outline',tab!=='form');document.getElementById('report-tab-history')?.classList.toggle('btn-outline',tab!=='history');if(tab==='history')renderMyReports();}
function openPage(page){
  if(!currentProfile)return;
  const roles=(document.querySelector(`[data-page="${page}"]`)?.dataset.roles||'admin,deputy,member').split(',');
  if(!roles.includes(currentProfile.role)){toast('Недостаточно прав');return;}
  document.querySelectorAll('#main-nav button').forEach(b=>b.classList.toggle('active',b.dataset.page===page));
  document.querySelectorAll('main .page').forEach(p=>p.classList.toggle('active',p.id==='page-'+page));
  document.getElementById('main-nav').classList.remove('open');
  if(page==='profile')renderMyProfile();
  if(page==='report-submit')showReportTab('form');
  if(page==='week')renderWeeklyReports();
  if(page==='participants')renderRoleManagement();
  if(page==='approvals')renderApprovals();
  if(page==='report-submit'){populateReportHelpers().catch(e=>toast(e.message));updateReportActions();}
  if(page==='dashboard' && ['admin','deputy'].includes(currentProfile.role))renderApprovals();
  if(['dashboard','participants','week','management'].includes(page))refreshAll();
}
function showManagementTab(tab){const a=document.getElementById('management-settings'),b=document.getElementById('management-data');if(a)a.classList.toggle('app-hidden',tab!=='settings');if(b)b.classList.toggle('app-hidden',tab!=='data');}
function applyRoleVisibility(){
  document.querySelectorAll('#main-nav [data-roles]').forEach(b=>{
    const allowed=b.dataset.roles.split(',').includes(currentProfile.role);
    b.classList.toggle('app-hidden',!allowed);
  });
  const managementBtn=document.querySelector('[data-page="management"]');if(managementBtn)managementBtn.classList.toggle('app-hidden',currentProfile.role!=='admin');
  // Deputies can manage roster and operational contract entries, but not configuration or week boundary.
  const extra=document.getElementById('custom-doprank-management');if(extra)extra.classList.add('app-hidden');
}
async function loadProfile(user){
  if(!sb){
    const raw=JSON.parse(localStorage.getItem(LOCAL_AUTH_KEY)||'{}');
    currentProfile=raw.profile;
    return currentProfile;
  }
  const {data,error}=await sb.from('profiles').select('*').eq('id',user.id).single();
  if(error)throw error;
  currentProfile=data; return data;
}
async function loginUser(){
  const email=document.getElementById('auth-email').value.trim(),password=document.getElementById('auth-password').value;
  try{
    if(sb){
      const {data,error}=await sb.auth.signInWithPassword({email,password}); if(error)throw error;
      await enterApp(await loadProfile(data.user));
    }else{
      const raw=JSON.parse(localStorage.getItem(LOCAL_AUTH_KEY)||'{}');
      const u=(raw.users||[]).find(x=>x.email===email&&x.password===password);
      if(!u)throw new Error('Локальный аккаунт не найден. Сначала зарегистрируйтесь на этом устройстве.');
      currentProfile=u.profile; await enterApp(currentProfile);
    }
  }catch(e){authMessage(friendlyAuthError(e));}
}
async function registerUser(){
  const name=document.getElementById('reg-name').value.trim(),staticId=document.getElementById('reg-static').value.trim(),email=document.getElementById('reg-email').value.trim(),password=document.getElementById('reg-password').value;
  if(!name||!/^\d{1,12}$/.test(staticId)||!email||password.length<8){authMessage('Заполните все поля. Статик — только цифры, пароль — минимум 8 символов.');return;}
  try{
    if(sb){
      const {data,error}=await sb.auth.signUp({email,password,options:{data:{display_name:name,game_static:staticId},emailRedirectTo:location.href.split('#')[0]}});
      if(error)throw error;
      if(data.user?.identities?.length===0)throw new Error('Пользователь с такой почтой уже зарегистрирован.');
      if(data.session){
        await enterApp(await loadProfile(data.user));
      }else authMessage('Аккаунт создан. Подтвердите почту по ссылке из письма, затем войдите.');
    }else{
      const raw=JSON.parse(localStorage.getItem(LOCAL_AUTH_KEY)||'{"users":[]}');
      if((raw.users||[]).some(x=>x.email===email||x.profile.game_static===staticId))throw new Error('Почта или статик уже используются на этом устройстве.');
      const role=(window.STONE_CONFIG?.localAdminStatics||[]).includes(staticId)?'admin':'member';
      const profile={id:'local-'+staticId,display_name:name,game_static:staticId,role,is_super_admin:role==='admin',rank:1,status:'Активен'};
      raw.users=raw.users||[];raw.users.push({email,password,profile});localStorage.setItem(LOCAL_AUTH_KEY,JSON.stringify(raw));
      currentProfile=profile;await enterApp(profile);
    }
  }catch(e){authMessage(friendlyAuthError(e));}
}
async function recoverPassword(){
  const email=document.getElementById('recover-email').value.trim();if(!email){authMessage('Введите почту аккаунта');return;}
  if(!sb){authMessage('В локальном режиме сброс пароля недоступен. Используйте Supabase или создайте локальную учётную запись заново.');return;}
  const {error}=await sb.auth.resetPasswordForEmail(email,{redirectTo:location.href.split('#')[0]});
  authMessage(error?friendlyAuthError(error):'Если аккаунт существует, ссылка восстановления отправлена на почту.');
}
async function setNewPassword(){
  const password=document.getElementById('reset-password').value;if(password.length<8){authMessage('Пароль должен содержать минимум 8 символов');return;}
  const {error}=await sb.auth.updateUser({password});authMessage(error?friendlyAuthError(error):'Пароль обновлён. Теперь войдите с новым паролем.');if(!error)showAuthPanel('login');
}
let reportRealtimeChannel=null;
let clockTicker=null;let lastClockSyncAt=0;let lastObservedDate='';
function startClockTicker(){
  if(clockTicker)clearInterval(clockTicker);
  lastObservedDate=typeof getAppNow==='function'?toLocalDateString(getAppNow()):'';lastClockSyncAt=Date.now();
  clockTicker=setInterval(async()=>{
    if(!currentProfile)return;
    const now=typeof getAppNow==='function'?getAppNow():new Date();
    if(Date.now()-lastClockSyncAt>30*60*1000){await syncServerClock();lastClockSyncAt=Date.now();}
    if(typeof updateHeaderCalendar==='function')updateHeaderCalendar();
    const date=typeof toLocalDateString==='function'?toLocalDateString(now):'';
    if(date&&date!==lastObservedDate){lastObservedDate=date;if(['admin','deputy'].includes(currentProfile.role)){await ensureWeeklyRollover();if(document.getElementById('page-week')?.classList.contains('active'))await renderWeeklyReports();}}
  },60*1000);
}
function subscribeReportNotifications(){
  if(!sb||!['admin','deputy'].includes(currentProfile?.role))return;
  if(reportRealtimeChannel)sb.removeChannel(reportRealtimeChannel);
  reportRealtimeChannel=sb.channel('stone-family-report-notifications')
    .on('postgres_changes',{event:'INSERT',schema:'public',table:'reports'},payload=>{
      const row=payload.new||{};
      if(row.status==='pending'){toast('Поступил новый отчёт на проверку');renderApprovals();}
    }).subscribe();
}
async function syncProfilesToRoster(){
  if(!sb||!['admin','deputy'].includes(currentProfile?.role))return;
  const {data,error}=await sb.from('profiles').select('id,display_name,game_static,rank,status,doprank,role,is_super_admin');
  if(error)throw error;
  const registered=new Set((data||[]).map(p=>String(p.game_static)));
  state.participants=(state.participants||[]).filter(p=>['Твинк','ЧС'].includes(p.status)||registered.has(String(p.static))||p.manual);
  (data||[]).forEach(p=>{
    let person=state.participants.find(x=>String(x.static)===String(p.game_static));
    if(!person){person={name:p.display_name,static:p.game_static,bonus:0,reason:''};state.participants.push(person);}
    Object.assign(person,{user_id:p.id,account_role:p.role,is_super_admin:!!p.is_super_admin,name:p.display_name,rank:Number(p.rank)||1,status:p.status||'Активен',doprank:p.doprank||''});
  });
  localStorage.setItem(STORAGE_KEY,JSON.stringify(state));
  const {error:saveError}=await sb.rpc('save_calculator_state',{p_state:state});
  if(saveError)throw saveError;
  const {data:profile,error:profileError}=await sb.from('profiles').select('*').eq('id',currentProfile.id).single();
  if(!profileError&&profile){currentProfile=profile;updateHeaderIdentity(profile);}
  refreshAll();
}
function updateHeaderIdentity(profile){
  const label=document.getElementById('header-user-label');if(label)label.textContent=`${profile.display_name} · ${profile.is_super_admin?'Главный администратор':roleLabel(profile.role)}`;
  const identity=document.getElementById('header-identity');if(identity){identity.dataset.role=profile.role;identity.style.setProperty('--identity-color',profile.role==='admin'?'#ffbf35':profile.role==='deputy'?'#58b9f4':'#78c98a');}
}
function syncLocalProfilesToRoster(){
  const raw=JSON.parse(localStorage.getItem(LOCAL_AUTH_KEY)||'{"users":[]}');
  const users=(raw.users||[]).filter(u=>u.profile);
  const registered=new Set(users.map(u=>String(u.profile.game_static)));
  state.participants=(state.participants||[]).filter(p=>['Твинк','ЧС'].includes(p.status)||registered.has(String(p.static))||p.manual);
  users.forEach(u=>{
    const p=u.profile;let person=state.participants.find(x=>String(x.static)===String(p.game_static));
    if(!person){person={name:p.display_name,static:p.game_static,bonus:0,reason:''};state.participants.push(person);}
    Object.assign(person,{user_id:p.id,account_role:p.role,is_super_admin:!!p.is_super_admin,name:p.display_name,rank:Number(p.rank)||1,status:p.status||'Активен',doprank:p.doprank||''});
    if(String(currentProfile?.game_static)===String(p.game_static))Object.assign(currentProfile,{rank:p.rank,doprank:p.doprank,status:p.status,role:p.role,is_super_admin:!!p.is_super_admin});
  });
  save();
}
function showWelcomeAnimation(profile){
  const overlay=document.getElementById('welcome-overlay');const name=document.getElementById('welcome-name');
  if(!overlay||!name)return;
  name.textContent=profile?.display_name||'Участник';
  overlay.classList.remove('app-hidden');overlay.classList.remove('welcome-out');
  window.clearTimeout(window.__stoneWelcomeTimer);
  window.__stoneWelcomeTimer=window.setTimeout(()=>{overlay.classList.add('welcome-out');window.setTimeout(()=>overlay.classList.add('app-hidden'),550);},2100);
}

async function enterApp(profile){
  if(!profile)throw new Error('Профиль не найден. Обратитесь к администратору.');
  currentProfile=profile;
  document.getElementById('auth-layer').classList.add('app-hidden');
  document.getElementById('app-header').classList.remove('app-hidden');
  document.getElementById('main-nav').classList.remove('app-hidden');
  document.getElementById('app-main').classList.remove('app-hidden');
  updateHeaderIdentity(profile);
  applyRoleVisibility();

  // Не задерживаем приветствие сетевыми запросами и загрузкой калькулятора.
  openPage('profile');
  document.getElementById('splash-screen')?.classList.add('hidden');
  showWelcomeAnimation(profile);
  startClockTicker();

  // Синхронизация выполняется после показа интерфейса. Ошибка отдельного
  // запроса не должна оставлять пользователя на экране загрузки.
  (async()=>{
    try{
      await syncServerClock();
      if(sb){try{await sb.rpc('archive_old_reports');}catch(e){console.warn('Архив отчётов будет обновлён при следующем входе:',e.message);}}
      if(sb&&['admin','deputy'].includes(profile.role)){
        await loadRemoteCalculatorState();
        await ensureWeeklyRollover();
        await syncProfilesToRoster();
        subscribeReportNotifications();
        await renderApprovals();
      }else if(!sb){
        syncLocalProfilesToRoster();
        await ensureWeeklyRollover();
        if(['admin','deputy'].includes(profile.role))await renderApprovals();
      }
      await renderMyProfile();
    }catch(e){
      console.error('Ошибка фоновой инициализации:',e);
      toast('Не все данные удалось загрузить. Проверьте подключение и обновите страницу.');
    }
  })();
}
async function logoutUser(){
  if(clockTicker){clearInterval(clockTicker);clockTicker=null;}
  if(sb){if(reportRealtimeChannel)await sb.removeChannel(reportRealtimeChannel);await sb.auth.signOut();}
  currentProfile=null;
  document.getElementById('auth-layer').classList.remove('app-hidden');
  document.getElementById('app-header').classList.add('app-hidden');
  document.getElementById('main-nav').classList.add('app-hidden');
  document.getElementById('app-main').classList.add('app-hidden');
  showAuthPanel('login');
}
async function bootAuth(){
  const params=new URLSearchParams(location.hash.slice(1));
  if(params.get('type')==='recovery'){showAuthPanel('reset');document.getElementById('auth-layer').classList.remove('app-hidden');return;}
  if(sb){
    const {data}=await sb.auth.getSession();
    if(data.session){try{await enterApp(await loadProfile(data.session.user));}catch(e){authMessage(e.message);}}
  }
}
