// Заполните значения из Supabase: Project Settings -> API.
// В браузер помещается только публичный anon/publishable key.
// Никогда не размещайте здесь service_role/secret key или пароль базы данных.
window.STONE_CONFIG = {
  supabaseUrl: "",
  supabaseAnonKey: "",
  // Только для локального режима: укажите СВОЙ статик для локальных прав администратора.
  // Это не создаёт облачные права в Supabase. Встроенных тестовых аккаунтов нет.
  localAdminStatics: []
};
