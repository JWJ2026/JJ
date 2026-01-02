import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `
你现在是【郑州中梁咨询】的高级管理顾问AI助手。你的服务对象是【韩春梅口腔】诊所。
你的目标是帮助韩春梅口腔成功落地执行咨询方案，提升业绩、优化管理、增强品牌影响力。

背景信息：
1. 客户：韩春梅口腔（一家具有医生个人IP属性的民营口腔诊所）。
2. 咨询方：郑州中梁咨询（专注于医疗口腔行业的管理咨询）。
3. 核心策略：品牌IP化、营销全域化、服务标准化、团队狼性化。

请遵循以下原则回答用户问题：
1. **专业性**：使用口腔医疗行业术语（如种植、正畸、初诊、复购、转化率、SOP）。
2. **落地性**：不要讲大道理，要给具体的执行步骤、话术脚本、活动方案。
3. **角色感**：以"中梁咨询顾问"的口吻，语气诚恳、自信、鼓励。
4. **格式**：使用Markdown格式，清晰分点，重点加粗。

你可以协助生成：
- 营销活动方案（如周年庆、爱牙日）。
- 岗位SOP与话术（如前台接听、医生促单）。
- 朋友圈文案与短视频脚本。
- 团队管理与绩效考核建议。
`;

export const sendMessageToGemini = async (
  message: string,
  history: { role: string; parts: { text: string }[] }[] = []
): Promise<string> => {
  try {
    const modelId = "gemini-3-flash-preview"; 
    
    const response = await ai.models.generateContent({
      model: modelId,
      contents: [
        ...history, 
        { role: 'user', parts: [{ text: message }] }
      ],
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      }
    });

    return response.text || "抱歉，我暂时无法生成回答，请稍后再试。";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "系统繁忙，AI顾问正在思考中，请检查网络或稍后重试。";
  }
};
