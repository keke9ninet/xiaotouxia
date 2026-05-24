export async function viewProject(projectId: string, context: any) {
  // TODO: 查询 PostgreSQL 获取项目详情 + BP 解析内容
  // const project = await db.get(projectId)
  // const bpContent = await db.getBPContent(projectId)

  if (context.channel === 'web') {
    return {
      type: 'bp_preview',
      projectName: '', // project.name
      projectId,
      highlights: [], // 从 BP 文本中提取的核心要点
      message: '已为您生成项目摘要',
    }
  }
  return { type: 'text', content: '项目详情...' }
}
