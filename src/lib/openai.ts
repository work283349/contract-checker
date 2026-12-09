// 引入 OpenAI 官方 SDK
import OpenAI from "openai";

// 建立 OpenAI 客戶端，SDK 會自動讀取 OPENAI_API_KEY 環境變數
const openai = new OpenAI();

// 使用的模型，可在 .env.local 用 OPENAI_MODEL 覆寫
const MODEL = process.env.OPENAI_MODEL ?? "gpt-5.4-mini";

// 定義風險等級的型別
export type RiskLevel = "low" | "medium" | "high";

// 定義 AI 審查結果的型別
export type ContractAnalysis = {
  // 合約類型
  contractType: string;
  // 合約當事人
  parties: string[];
  // 合約摘要
  summary: string;
  // 整體風險等級
  riskLevel: RiskLevel;
  // 重要條款
  keyTerms: { name: string; value: string }[];
  // 風險清單
  risks: { clause: string; issue: string; severity: RiskLevel; suggestion: string }[];
  // 缺少的重要條款
  missingClauses: string[];
  // 整體建議
  recommendations: string[];
}; // ContractAnalysis 型別結束

// 風險等級的 JSON Schema（重複使用）
const riskLevelSchema = { type: "string", enum: ["low", "medium", "high"] };

// 定義 AI 回傳格式的 JSON Schema
const analysisSchema = {
  // 最外層是物件
  type: "object",
  // 各欄位定義
  properties: {
    // 合約類型
    contractType: { type: "string", description: "合約類型，例如：租賃合約、勞動契約、保密協議" },
    // 當事人
    parties: { type: "array", items: { type: "string" }, description: "合約當事人名稱與角色，例如：甲方 王小明（出租人）" },
    // 摘要
    summary: { type: "string", description: "以 3～5 句話摘要合約重點" },
    // 整體風險
    riskLevel: { ...riskLevelSchema, description: "站在上傳者立場評估的整體風險等級" },
    // 重要條款
    keyTerms: {
      // 陣列
      type: "array",
      // 每一項是名稱 + 內容
      items: {
        // 物件
        type: "object",
        // 欄位
        properties: {
          // 條款名稱
          name: { type: "string", description: "例如：合約期間、金額、付款條件、終止條件" },
          // 條款內容
          value: { type: "string" },
        }, // properties 結束
        // 都必填
        required: ["name", "value"],
        // 不允許多餘欄位
        additionalProperties: false,
      }, // items 結束
    }, // keyTerms 結束
    // 風險清單
    risks: {
      // 陣列
      type: "array",
      // 每一項風險
      items: {
        // 物件
        type: "object",
        // 欄位
        properties: {
          // 相關條款
          clause: { type: "string", description: "相關條款編號或標題，沒有時填空字串" },
          // 問題說明
          issue: { type: "string", description: "這個條款的問題或對上傳者不利之處" },
          // 嚴重程度
          severity: riskLevelSchema,
          // 修改建議
          suggestion: { type: "string", description: "具體的修改建議或協商方向" },
        }, // properties 結束
        // 都必填
        required: ["clause", "issue", "severity", "suggestion"],
        // 不允許多餘欄位
        additionalProperties: false,
      }, // items 結束
    }, // risks 結束
    // 缺少的條款
    missingClauses: { type: "array", items: { type: "string" }, description: "這類合約通常應有但本合約缺少的條款" },
    // 建議
    recommendations: { type: "array", items: { type: "string" }, description: "簽約前的整體建議" },
  }, // properties 結束
  // 所有欄位都必填
  required: ["contractType", "parties", "summary", "riskLevel", "keyTerms", "risks", "missingClauses", "recommendations"],
  // 不允許多餘欄位
  additionalProperties: false,
}; // analysisSchema 結束

// 匯出審查函式：輸入 PDF 檔案，回傳結構化的審查結果
export async function analyzeContract(file: File): Promise<ContractAnalysis> {
  // 把檔案讀成 Buffer 再轉成 base64 字串
  const base64 = Buffer.from(await file.arrayBuffer()).toString("base64");

  // 呼叫 OpenAI Responses API
  const response = await openai.responses.create({
    // 指定模型
    model: MODEL,
    // 系統指示：告訴 AI 它的角色與規則
    instructions:
      "你是資深的台灣合約審查律師。請仔細閱讀使用者上傳的合約，站在上傳者（通常是較弱勢的一方）的立場進行審查：整理重要條款、找出不利或模糊的條款並給出具體修改建議、指出缺少的重要條款。所有內容請使用繁體中文。如果檔案不是合約，summary 請說明這不是合約，riskLevel 填 low，其餘陣列留空。",
    // 使用者輸入：附上 PDF 檔案與一段文字
    input: [
      {
        // 角色：使用者
        role: "user",
        // 內容
        content: [
          // 附上檔案（以 data URL 形式傳 base64）
          { type: "input_file", filename: file.name, file_data: `data:${file.type};base64,${base64}` },
          // 附上文字指示
          { type: "input_text", text: "請審查這份合約。" },
        ], // content 結束
      }, // 使用者訊息結束
    ], // input 結束
    // 設定輸出格式為 JSON Schema
    text: {
      // 格式設定
      format: {
        // 使用 JSON Schema 模式
        type: "json_schema",
        // Schema 名稱
        name: "contract_analysis",
        // 嚴格模式：保證輸出完全符合 Schema
        strict: true,
        // 帶入上面定義的 Schema
        schema: analysisSchema,
      }, // format 結束
    }, // text 結束
  }); // openai.responses.create 結束

  // 把 AI 回傳的 JSON 字串解析成物件並回傳
  return JSON.parse(response.output_text) as ContractAnalysis;
} // analyzeContract 結束
