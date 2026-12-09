// 引入 mongoose 本體，以及 Schema、model、models
import mongoose, { Schema, model, models } from "mongoose";

// 定義會員資料的結構
const userSchema = new Schema(
  {
    // Email：必填、不可重複、自動轉小寫並去掉前後空白
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // 密碼雜湊值（絕不存明碼）；select: false 代表預設查詢不會帶出這個欄位
    password: { type: String, required: true, select: false },
  }, // 欄位定義結束
  {
    // 自動加上 createdAt 與 updatedAt
    timestamps: true,
  } // Schema 選項結束
); // userSchema 結束

// 開發模式熱重載時，記憶體裡可能還留著舊的 model（舊的 Schema），先刪掉才能讓 Schema 的修改生效
if (models.User) mongoose.deleteModel("User");
// 用目前的 Schema 建立 User model
export const User = model("User", userSchema);
