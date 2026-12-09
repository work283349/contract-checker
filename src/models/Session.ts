// 引入 mongoose 本體，以及 Schema、model、models
import mongoose, { Schema, model, models } from "mongoose";

// 定義登入狀態（Session）的結構：一筆代表一個登入中的裝置
const sessionSchema = new Schema(
  {
    // token 的 SHA-256 雜湊值（cookie 裡放原始 token，資料庫只存雜湊，資料庫外洩也無法冒用）
    tokenHash: { type: String, required: true, unique: true },
    // 這個 session 屬於哪個使用者
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    // 到期時間；expires: 0 會建立 TTL 索引，MongoDB 會在到期後自動刪除這筆資料
    expiresAt: { type: Date, required: true, expires: 0 },
  }, // 欄位定義結束
  {
    // 自動加上 createdAt 與 updatedAt
    timestamps: true,
  } // Schema 選項結束
); // sessionSchema 結束

// 開發模式熱重載時，記憶體裡可能還留著舊的 model（舊的 Schema），先刪掉才能讓 Schema 的修改生效
if (models.Session) mongoose.deleteModel("Session");
// 用目前的 Schema 建立 Session model
export const Session = model("Session", sessionSchema);
