// 引入登出工具
import { destroySession } from "@/lib/auth";

// POST /api/auth/logout：登出（刪除 session 並清除 cookie）
export async function POST() {
  // 嘗試登出
  try {
    // 刪除 session 並清除 cookie
    await destroySession();
    // 回傳成功
    return Response.json({ ok: true });
  } catch (error) {
    // 在伺服器終端機印出錯誤
    console.error("POST /api/auth/logout 失敗:", error);
    // 回傳 500
    return Response.json({ error: "登出失敗" }, { status: 500 });
  } // try/catch 結束
} // POST 結束
