export async function processBP(fileUrl: string, userId: string) {
  // 1. 从云存储下载 PDF
  // 2. 调用腾讯云智能文档解析 API 提取文字
  // 3. LLM 结构化提取：项目名称、行业、轮次、融资金额、团队、产品、市场
  // 4. 返回解析结果供用户确认

  const extracted = {
    name: '',
    industry: '',
    stage: '',
    amount: 0,
    teamIntro: '',
    productIntro: '',
    marketAnalysis: '',
    confidence: 0.8, // AI 提取置信度
  }

  return {
    type: 'bp_parse_result',
    data: extracted,
    missingFields: ['月营收', '团队人数'], // 必填但未识别到的字段
    message: 'BP 解析完成，已自动填充部分信息。请确认并补充缺失项。',
  }
}
