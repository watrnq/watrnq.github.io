/* 寫作擂台 — 設定檔
 *
 * 兩個值都留空的話，遊戲會用「本機模式」正常運作：
 * 分數只存在每個人自己的瀏覽器，沒有跨使用者統計。
 *
 * SUPA_URL = Supabase 後台的 Project URL
 * SUPA_KEY = publishable key（sb_publishable_ 開頭，舊版叫 anon key）
 *
 * publishable key 設計上就是公開的（部署後任何人在原始碼都看得到），
 * 安全性完全靠資料表的 RLS policy，不是靠藏這把金鑰。
 * 標著 secret 的 sb_secret_ / service_role key 絕對不要放進這個檔案。
 */
window.ARENA_CONFIG = {
  SUPA_URL: "https://pazisxyoxolcjlofmdan.supabase.co",
  SUPA_KEY: "sb_publishable_99xWblnutkUzQSwdcXyECA_oCTa-OIz"
};
