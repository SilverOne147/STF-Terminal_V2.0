// Заполните значения из Supabase: Project Settings -> API.
// В браузер помещается только публичный anon/publishable key.
// Никогда не размещайте здесь service_role/secret key или пароль базы данных.
window.STONE_CONFIG = {
  supabaseUrl: "https://srsxicnuslmtzuwwunpf.supabase.co",
  supabaseAnonKey: "sb_publishable_QXfkpFf2LThrAuMov4CI9A_sfJE1hPo",
  // Только для локального режима: укажите СВОЙ статик для локальных прав администратора.
  // Это не создаёт облачные права в Supabase. Встроенных тестовых аккаунтов нет.
  localAdminStatics: [376117]
};
