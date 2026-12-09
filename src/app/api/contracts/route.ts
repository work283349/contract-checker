// 引入取得目前會員的工具與未登入回應
import { getCurrentUser, unauthorized } from "@/lib/auth";
// 引入上傳到 Vercel Blob 的函式
import { uploadContractFile } from "@/lib/blob";
// 引入資料庫連線函式
import { connectDB } from "@/lib/mongodb";
// 引入 AI 合約審查函式
import { analyzeContract } from "@/lib/openai";
// 引入 Contract 資料模型
import { Contract } from "@/models/Contract";

// 檔案大小上限 4MB（Vercel 伺服器函式的請求上限是 4.5MB）
const MAX_FILE_SIZE = 4 * 1024 * 1024;

// GET /api/contracts：取得「目前會員自己的」審查紀錄（列表用，不含完整審查內容）
export async function GET() {
  // 取得目前登入的會員（讀 cookie，所以這個 API 每次請求都會重新執行）
  const user = await getCurrentUser();
  // 沒登入就回傳 401
  if (!user) return unauthorized();

  // 嘗試執行，出錯時回傳 500
  try {
    // 先連線資料庫
    await connectDB();
    // 只查詢屬於這個會員的紀錄
    const contracts = await Contract.find({ user: user.id })
      // 只取列表需要的欄位，減少傳輸量
      .select("fileName fileSize fileUrl analysis.contractType analysis.riskLevel createdAt")
      // 新的在前
      .sort({ createdAt: -1 })
      // 回傳純物件，速度較快
      .lean();
    // 回傳 JSON
    return Response.json({ contracts });
  } catch (error) {
    // 在伺服器終端機印出錯誤，方便除錯
    console.error("GET /api/contracts 失敗:", error);
    // 回傳錯誤訊息給前端
    return Response.json({ error: "讀取審查紀錄失敗" }, { status: 500 });
  } // try/catch 結束
} // GET 結束

// POST /api/contracts：上傳合約檔案 → 存到 Vercel Blob + AI 審查 → 存進 MongoDB
export async function POST(request: Request) {
  // 取得目前登入的會員
  const user = await getCurrentUser();
  // 沒登入就回傳 401（先擋下來，避免未登入的人浪費 OpenAI 費用）
  if (!user) return unauthorized();

  // 宣告變數存放表單資料
  let formData: FormData;
  // 嘗試解析 multipart/form-data
  try {
    // 讀取表單資料
    formData = await request.formData();
  } catch {
    // 格式錯誤時回傳 400
    return Response.json({ error: "請求格式錯誤，需為 multipart/form-data" }, { status: 400 });
  } // 解析表單結束

  // 從表單取出 file 欄位
  const file = formData.get("file");

  // 檢查是否真的是檔案
  if (!(file instanceof File) || file.size === 0) {
    // 沒有檔案時回傳 400
    return Response.json({ error: "請上傳合約檔案（file 欄位）" }, { status: 400 });
  } // 檢查檔案結束

  // 只接受 PDF
  if (file.type !== "application/pdf") {
    // 類型不符時回傳 400
    return Response.json({ error: "目前只支援 PDF 檔案" }, { status: 400 });
  } // 檢查檔案類型結束

  // 檢查檔案大小
  if (file.size > MAX_FILE_SIZE) {
    // 太大時回傳 413（內容過大）
    return Response.json({ error: "檔案不可超過 4MB" }, { status: 413 });
  } // 檢查檔案大小結束

  // 嘗試執行上傳、AI 審查與存檔
  try {
    // 同時進行「上傳 Blob」與「AI 審查」，節省等待時間
    const [blob, analysis] = await Promise.all([
      // 上傳檔案到 Vercel Blob
      uploadContractFile(file),
      // 呼叫 OpenAI 審查合約
      analyzeContract(file),
    ]); // Promise.all 結束

    // 連線資料庫
    await connectDB();

    // 把檔案資訊與審查結果存進 MongoDB
    const contract = await Contract.create({
      // 綁定上傳的會員
      user: user.id,
      // 原始檔名
      fileName: file.name,
      // 檔案大小
      fileSize: file.size,
      // 檔案類型
      mimeType: file.type,
      // Blob 網址
      fileUrl: blob.url,
      // Blob 路徑
      blobPathname: blob.pathname,
      // AI 審查結果
      analysis,
    }); // Contract.create 結束

    // 回傳 201（已建立）與完整紀錄
    return Response.json({ contract }, { status: 201 });
  } catch (error) {
    // 在伺服器終端機印出錯誤
    console.error("POST /api/contracts 失敗:", error);
    // 回傳錯誤訊息給前端
    return Response.json({ error: "上傳、AI 審查或存檔失敗" }, { status: 500 });
  } // try/catch 結束
} // POST 結束
