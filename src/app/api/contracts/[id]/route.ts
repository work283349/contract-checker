// 引入 mongoose，用來檢查 id 格式
import mongoose from "mongoose";
// 引入取得目前會員的工具與未登入回應
import { getCurrentUser, unauthorized } from "@/lib/auth";
// 引入資料庫連線函式
import { connectDB } from "@/lib/mongodb";
// 引入 Contract 資料模型
import { Contract } from "@/models/Contract";

// GET /api/contracts/[id]：取得單筆審查紀錄的完整內容
export async function GET(_request: Request, ctx: RouteContext<"/api/contracts/[id]">) {
  // 取得目前登入的會員
  const user = await getCurrentUser();
  // 沒登入就回傳 401
  if (!user) return unauthorized();

  // 從網址取出 id
  const { id } = await ctx.params;

  // 檢查 id 是否為合法的 MongoDB ObjectId
  if (!mongoose.isValidObjectId(id)) {
    // 不合法時回傳 400
    return Response.json({ error: "id 格式錯誤" }, { status: 400 });
  } // 檢查 id 結束

  // 嘗試執行，出錯時回傳 500
  try {
    // 連線資料庫
    await connectDB();
    // 同時比對 id 與會員：別人的合約會查不到，就像不存在一樣
    const contract = await Contract.findOne({ _id: id, user: user.id }).lean();
    // 找不到（或不是自己的）時回傳 404，不透露這筆資料是否存在
    if (!contract) return Response.json({ error: "找不到這筆紀錄" }, { status: 404 });
    // 回傳 JSON
    return Response.json({ contract });
  } catch (error) {
    // 在伺服器終端機印出錯誤
    console.error("GET /api/contracts/[id] 失敗:", error);
    // 回傳錯誤訊息給前端
    return Response.json({ error: "讀取審查紀錄失敗" }, { status: 500 });
  } // try/catch 結束
} // GET 結束
