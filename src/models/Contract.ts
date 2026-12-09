// 引入 mongoose 本體，以及 Schema、model、models 與型別工具
import mongoose, { Schema, model, models, type InferSchemaType } from "mongoose";

// 定義單一風險項目的結構（作為子文件）
const riskSchema = new Schema(
  {
    // 相關條款（例如「第 5 條 違約責任」）
    clause: { type: String, default: "" },
    // 問題說明
    issue: { type: String, required: true },
    // 嚴重程度：低、中、高
    severity: { type: String, enum: ["low", "medium", "high"], required: true },
    // 修改建議
    suggestion: { type: String, default: "" },
  }, // 欄位定義結束
  {
    // 子文件不需要自己的 _id
    _id: false,
  } // Schema 選項結束
); // riskSchema 結束

// 定義重要條款（名稱 + 內容）的結構
const keyTermSchema = new Schema(
  {
    // 條款名稱（例如「合約期間」）
    name: { type: String, required: true },
    // 條款內容（例如「2026/01/01 至 2026/12/31」）
    value: { type: String, required: true },
  }, // 欄位定義結束
  {
    // 子文件不需要自己的 _id
    _id: false,
  } // Schema 選項結束
); // keyTermSchema 結束

// 定義 AI 審查結果的結構
const analysisSchema = new Schema(
  {
    // 合約類型（例如「租賃合約」）
    contractType: { type: String, default: "" },
    // 合約當事人
    parties: { type: [String], default: [] },
    // 合約摘要
    summary: { type: String, default: "" },
    // 整體風險等級
    riskLevel: { type: String, enum: ["low", "medium", "high"], required: true },
    // 重要條款清單
    keyTerms: { type: [keyTermSchema], default: [] },
    // 風險清單
    risks: { type: [riskSchema], default: [] },
    // 缺少的重要條款
    missingClauses: { type: [String], default: [] },
    // 整體建議
    recommendations: { type: [String], default: [] },
  }, // 欄位定義結束
  {
    // 子文件不需要自己的 _id
    _id: false,
  } // Schema 選項結束
); // analysisSchema 結束

// 定義一份合約審查紀錄的結構
const contractSchema = new Schema(
  {
    // 上傳的會員（必填，查詢時只會查出自己的合約）；index: true 讓「依會員查詢」更快
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    // 原始檔名
    fileName: { type: String, required: true },
    // 檔案大小（bytes）
    fileSize: { type: Number, required: true },
    // 檔案類型（MIME type）
    mimeType: { type: String, required: true },
    // Vercel Blob 的檔案網址
    fileUrl: { type: String, required: true },
    // Vercel Blob 的檔案路徑（之後要刪除檔案時會用到）
    blobPathname: { type: String, required: true },
    // AI 審查結果
    analysis: { type: analysisSchema, required: true },
  }, // 欄位定義結束
  {
    // 自動加上 createdAt 與 updatedAt 欄位
    timestamps: true,
  } // Schema 選項結束
); // contractSchema 結束

// 從 Schema 自動推導出 TypeScript 型別
export type ContractDoc = InferSchemaType<typeof contractSchema>;

// 開發模式熱重載時，記憶體裡可能還留著舊的 model（舊的 Schema），先刪掉才能讓 Schema 的修改生效
if (models.Contract) mongoose.deleteModel("Contract");
// 用目前的 Schema 建立 Contract model
export const Contract = model("Contract", contractSchema);
