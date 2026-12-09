// 引入取得目前會員的工具與未登入回應
import { getCurrentUser, unauthorized } from "@/lib/auth";

// GET /api/auth/me：取得目前登入的會員
export async function GET() {
  // 讀取 cookie 並找出會員
  const user = await getCurrentUser();
  // 沒登入就回傳 401
  if (!user) return unauthorized();
  // 回傳會員資料
  return Response.json({ user });
} // GET 結束
