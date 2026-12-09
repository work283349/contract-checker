// 引入 Node 內建的加密工具：隨機數、雜湊、scrypt、安全比對
import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
// 引入 promisify，把 callback 形式的 scrypt 轉成 Promise
import { promisify } from "node:util";
// 引入 io：告訴 Next.js 之後的程式要在每次請求時執行（不能預先產生）
import { io } from "next/cache";
// 引入 Next.js 讀寫 cookie 的函式
import { cookies } from "next/headers";
// 引入資料庫連線函式
import { connectDB } from "@/lib/mongodb";
// 引入 Session 資料模型
import { Session } from "@/models/Session";
// 引入 User 資料模型
import { User } from "@/models/User";

// 把 scrypt 轉成可以 await 的版本
const scryptAsync = promisify(scrypt) as (password: string, salt: Buffer, keylen: number) => Promise<Buffer>;

// 存放登入 token 的 cookie 名稱
export const SESSION_COOKIE = "session";
// 登入狀態保持 30 天（秒）
const SESSION_MAX_AGE = 60 * 60 * 24 * 30;

// 定義目前登入會員的型別（回傳給前端用）
export type CurrentUser = {
  // 會員 ID
  id: string;
  // Email
  email: string;
}; // CurrentUser 型別結束

// 把密碼加鹽後雜湊，回傳「鹽:雜湊」格式的字串
export async function hashPassword(password: string): Promise<string> {
  // 產生 16 bytes 的隨機鹽（每個會員都不同，相同密碼也會得到不同雜湊）
  const salt = randomBytes(16);
  // 用 scrypt 計算 64 bytes 的雜湊（scrypt 刻意算得很慢，讓暴力破解變困難）
  const hash = await scryptAsync(password, salt, 64);
  // 回傳「鹽:雜湊」，都轉成十六進位字串
  return `${salt.toString("hex")}:${hash.toString("hex")}`;
} // hashPassword 結束

// 驗證輸入的密碼是否與存下的雜湊相符
export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  // 拆出鹽與雜湊
  const [saltHex, hashHex] = stored.split(":");
  // 格式不對就直接回傳 false
  if (!saltHex || !hashHex) return false;
  // 把存下的雜湊轉回 Buffer
  const expected = Buffer.from(hashHex, "hex");
  // 用同樣的鹽重新計算輸入密碼的雜湊
  const actual = await scryptAsync(password, Buffer.from(saltHex, "hex"), expected.length);
  // 用固定時間比對，避免被時間差攻擊猜出密碼
  return timingSafeEqual(actual, expected);
} // verifyPassword 結束

// 計算 token 的 SHA-256 雜湊（資料庫只存這個）
function hashToken(token: string): string {
  // 回傳十六進位的雜湊字串
  return createHash("sha256").update(token).digest("hex");
} // hashToken 結束

// 建立新的登入狀態，並把 token 寫進 cookie（只能在 Route Handler 或 Server Function 呼叫）
export async function createSession(userId: string): Promise<void> {
  // 產生 32 bytes 的隨機 token
  const token = randomBytes(32).toString("base64url");
  // 計算到期時間
  const expiresAt = new Date(Date.now() + SESSION_MAX_AGE * 1000);
  // 連線資料庫
  await connectDB();
  // 把 token 雜湊與會員存進 Session
  await Session.create({ tokenHash: hashToken(token), user: userId, expiresAt });
  // 取得 cookie 物件
  const cookieStore = await cookies();
  // 寫入 cookie
  cookieStore.set(SESSION_COOKIE, token, {
    // 前端 JavaScript 讀不到，防止 XSS 偷 token
    httpOnly: true,
    // 正式環境只透過 HTTPS 傳送
    secure: process.env.NODE_ENV === "production",
    // 防止其他網站帶著 cookie 發送跨站請求
    sameSite: "lax",
    // 整個網站都可以使用
    path: "/",
    // 保存期限：關掉瀏覽器後仍保持登入
    maxAge: SESSION_MAX_AGE,
  }); // cookieStore.set 結束
} // createSession 結束

// 取得目前登入的會員；沒登入或已過期回傳 null
export async function getCurrentUser(): Promise<CurrentUser | null> {
  // 取得 cookie 物件
  const cookieStore = await cookies();
  // 讀取 session cookie
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  // 沒有 cookie 代表沒登入
  if (!token) return null;

  // 下面會用到「現在時間」判斷是否過期，必須在請求當下計算
  await io();
  // 連線資料庫
  await connectDB();
  // 依 token 雜湊找出尚未過期的 session，並帶出會員資料
  const session = await Session.findOne({ tokenHash: hashToken(token), expiresAt: { $gt: new Date() } })
    // 帶出會員的 email
    .populate("user", "email")
    // 回傳純物件，並指定查詢結果的型別
    .lean<{ user: { _id: unknown; email: string } | null } | null>();

  // 找不到 session 或會員已被刪除，視為未登入
  if (!session || !session.user) return null;

  // 回傳整理好的會員資料
  return {
    // 會員 ID 轉成字串
    id: String(session.user._id),
    // Email
    email: session.user.email,
  }; // 回傳結束
} // getCurrentUser 結束

// 登出：刪除資料庫中的 session 並清除 cookie（只能在 Route Handler 或 Server Function 呼叫）
export async function destroySession(): Promise<void> {
  // 取得 cookie 物件
  const cookieStore = await cookies();
  // 讀取 session cookie
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  // 如果有 token
  if (token) {
    // 連線資料庫
    await connectDB();
    // 刪除對應的 session，讓這個 token 立刻失效
    await Session.deleteOne({ tokenHash: hashToken(token) });
  } // 刪除 session 結束
  // 清除瀏覽器的 cookie
  cookieStore.delete(SESSION_COOKIE);
} // destroySession 結束

// 統一的「未登入」回應
export function unauthorized(): Response {
  // 回傳 401
  return Response.json({ error: "請先登入" }, { status: 401 });
} // unauthorized 結束

// 確保 User model 已註冊（populate("user") 需要）
void User;
