// 引入登入相關工具：密碼雜湊、建立 session
import { createSession, hashPassword } from "@/lib/auth";
// 引入資料庫連線函式
import { connectDB } from "@/lib/mongodb";
// 引入 User 資料模型
import { User } from "@/models/User";

// 簡單的 Email 格式檢查
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// POST /api/auth/register：註冊新會員，成功後直接登入
export async function POST(request: Request) {
  // 宣告變數存放請求內容
  let body: Record<string, unknown>;
  // 嘗試解析請求的 JSON
  try {
    // 讀取並解析 JSON
    body = await request.json();
  } catch {
    // JSON 格式錯誤時回傳 400
    return Response.json({ error: "請求格式錯誤，需為 JSON" }, { status: 400 });
  } // 解析 JSON 結束

  // 取出並整理 email（去空白、轉小寫）
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  // 取出密碼（不去空白，空白也算密碼的一部分）
  const password = typeof body.password === "string" ? body.password : "";

  // 檢查 Email 格式
  if (!EMAIL_RE.test(email)) {
    // 格式錯誤回傳 400
    return Response.json({ error: "Email 格式不正確" }, { status: 400 });
  } // Email 檢查結束

  // 檢查密碼長度
  if (password.length < 8 || password.length > 100) {
    // 長度不符回傳 400
    return Response.json({ error: "密碼長度需為 8–100 字" }, { status: 400 });
  } // 密碼檢查結束

  // 嘗試建立帳號
  try {
    // 連線資料庫
    await connectDB();
    // 建立會員，密碼先雜湊再存（資料庫裡不會有明碼）
    const user = await User.create({ email, password: await hashPassword(password) });
    // 建立登入狀態並寫入 cookie
    await createSession(String(user._id));
    // 回傳 201 與會員資料（不含密碼）
    return Response.json({ user: { id: String(user._id), email: user.email } }, { status: 201 });
  } catch (error) {
    // MongoDB 錯誤碼 11000 代表 unique 欄位重複，也就是 Email 已被註冊
    if ((error as { code?: number }).code === 11000) {
      // 回傳 409（衝突）
      return Response.json({ error: "這個 Email 已經註冊過了" }, { status: 409 });
    } // 重複 Email 處理結束
    // 在伺服器終端機印出其他錯誤
    console.error("POST /api/auth/register 失敗:", error);
    // 回傳 500
    return Response.json({ error: "註冊失敗" }, { status: 500 });
  } // try/catch 結束
} // POST 結束
