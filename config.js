/* ============================================================
   App configuration — MR DM P.O.P CENTER
   ------------------------------------------------------------
   Project URL already set hai. Sirf ek cheez baaki hai:
   supabaseAnonKey (publishable key).

   Kahan se milegi:
     Supabase Dashboard → Project Settings → API Keys
     → "Publishable key"  (sb_publishable_… se shuru hoti hai)

   Usse neeche supabaseAnonKey ki quotes ke andar paste karein.
   Jab tak wo khali hai, app DEMO mode (localStorage) me chalega —
   kuch tootega nahi.
   ============================================================ */
window.APP_CONFIG = {
  supabaseUrl: "https://cucdolljuxdnlfyrmzce.supabase.co",

  // ↓↓↓ yahan apni publishable key paste karein (quotes ke andar) ↓↓↓
  supabaseAnonKey: "",

  build: "1.0.2",
  buildTime: "05/12/2026 15:10 IST"
};
