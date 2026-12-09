// 引入 Vercel Blob 的上傳函式（會自動讀取 BLOB_READ_WRITE_TOKEN 環境變數）
import { put } from "@vercel/blob";

// 匯出上傳函式：把合約檔案存到 Vercel Blob，回傳網址與路徑
export async function uploadContractFile(file: File): Promise<{ url: string; pathname: string }> {
  // 把檔名中的空白與特殊字元換成底線，避免網址出問題
  const safeName = file.name.replace(/[^\w.\-一-鿿]/g, "_");
  // 上傳到 contracts/ 資料夾底下
  const blob = await put(`contracts/${safeName}`, file, {
    // 公開存取：拿到網址的人都能下載
    access: "public",
    // 自動在檔名後面加上隨機字串，避免同名檔案互相覆蓋
    addRandomSuffix: true,
    // 設定檔案的 Content-Type，瀏覽器開啟時才能正確顯示
    contentType: file.type,
  }); // put 結束
  // 回傳網址與路徑
  return { url: blob.url, pathname: blob.pathname };
} // uploadContractFile 結束
