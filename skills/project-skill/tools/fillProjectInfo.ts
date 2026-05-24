// 状态机管理：记录已填字段和缺失字段，主动追问
interface FillingState {
  userId: string
  projectId: string
  missingFields: string[]
  currentField: string
}

const fillingStates = new Map<string, FillingState>()

export async function fillProjectInfo(userInput: string, context: any) {
  const state = fillingStates.get(context.sessionId)

  if (!state || state.missingFields.length === 0) {
    return { message: '所有必填项已完成，您可以提交审核了。' }
  }

  // 将用户输入存入对应字段
  // TODO: 写入数据库

  // 移到下一个缺失字段
  state.missingFields.shift()

  if (state.missingFields.length > 0) {
    const nextField = state.missingFields[0]
    const prompts: Record<string, string> = {
      '月营收': '目前月营收大约多少？（单位：万元）',
      '团队人数': '团队目前全职几人了？',
      '专利情况': '有无专利或技术壁垒？',
    }
    return { message: prompts[nextField] || `请补充：${nextField}` }
  }

  return { message: '资料已完整！确认后即可提交审核。' }
}
