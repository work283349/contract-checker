// 引入登入相關工具：建立 session、驗證密碼
import { createSession, verifyPassword } from "@/lib/auth";
// 引入資料庫連線函式
import { connectDB } from "@/lib/mongodb";
// 引入 User 資料模型
import { User } from "@/models/User";

// POST /api/auth/login：用 Email 與密碼登入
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

  // 取出並整理 email
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  // 取出密碼
  const password = typeof body.password === "string" ? body.password : "";

  // 任一欄位為空就回傳 400
  if (!email || !password) {
    // 提示要填寫
    return Response.json({ error: "請輸入 Email 和密碼" }, { status: 400 });
  } // 空值檢查結束

  // 嘗試登入
  try {
    // 連線資料庫
    await connectDB();
    // 找出會員，並特別帶出預設隱藏的 password 欄位
    const user = await User.findOne({ email }).select("+password");

    // 找不到會員或密碼錯誤：用同一個訊息，避免透露「這個 Email 有沒有註冊」
    if (!user || !(await verifyPassword(password, user.password))) {
      // 回傳 401
      return Response.json({ error: "Email 或密碼錯誤" }, { status: 401 });
    } // 帳密檢查結束

    // 建立登入狀態並寫入 cookie
    await createSession(String(user._id));
    // 回傳會員資料（不含密碼）
    return Response.json({ user: { id: String(user._id), email: user.email } });
  } catch (error) {
    // 在伺服器終端機印出錯誤
    console.error("POST /api/auth/login 失敗:", error);
    // 回傳 500
    return Response.json({ error: "登入失敗" }, { status: 500 });
  } // try/catch 結束
} // POST 結束
