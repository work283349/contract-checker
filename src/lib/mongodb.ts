// 引入 mongoose 套件，用來連線與操作 MongoDB
import mongoose from "mongoose";

// 從環境變數讀取 MongoDB 連線字串
const MONGODB_URI = process.env.MONGODB_URI;

// 定義快取物件的型別：conn 存已建立的連線，promise 存正在建立中的連線
type MongooseCache = {
  // 已完成的連線
  conn: typeof mongoose | null;
  // 連線中的 Promise
  promise: Promise<typeof mongoose> | null;
}; // MongooseCache 型別定義結束

// 在 globalThis 上宣告快取，避免開發模式熱重載時重複建立連線
const globalForMongoose = globalThis as unknown as { mongooseCache?: MongooseCache };

// 取得既有快取，沒有的話就建立一個空的
const cached: MongooseCache = globalForMongoose.mongooseCache ?? { conn: null, promise: null };

// 把快取存回 globalThis，讓下次熱重載可以重用
globalForMongoose.mongooseCache = cached;

// 匯出連線函式，所有 API 在操作資料庫前都先呼叫它
export async function connectDB() {
  // 如果沒有設定連線字串，直接丟出錯誤
  if (!MONGODB_URI) {
    // 提示開發者去 .env.local 設定
    throw new Error("請在 .env.local 設定 MONGODB_URI");
  } // 檢查連線字串結束

  // 如果已經有連線，直接回傳
  if (cached.conn) {
    // 重用既有連線
    return cached.conn;
  } // 檢查既有連線結束

  // 如果還沒有正在進行的連線，就開始建立
  if (!cached.promise) {
    // 呼叫 mongoose.connect 建立連線，並把 Promise 存起來
    cached.promise = mongoose.connect(MONGODB_URI, {
      // 關閉指令緩衝：沒連上時直接報錯，而不是卡住
      bufferCommands: false,
    }); // mongoose.connect 結束
  } // 建立連線結束

  // 嘗試等待連線完成
  try {
    // 等待連線完成並存進快取
    cached.conn = await cached.promise;
  } catch (error) {
    // 連線失敗時清空 Promise，下次呼叫才能重試
    cached.promise = null;
    // 把錯誤往外丟給呼叫者處理
    throw error;
  } // try/catch 結束

  // 回傳連線
  return cached.conn;
} // connectDB 結束
