interface SearchFilters {
  industry?: string
  location?: string
  stage?: string
  amountMin?: number
  amountMax?: number
  keyword?: string
}

export async function searchProjects(filters: SearchFilters, context: any) {
  // 自然语言 → 结构化查询，OpenClaw AI 自动提取 filter 参数
  const { industry, location, stage, amountMin, amountMax, keyword } = filters

  // TODO: 查询 PostgreSQL
  // const projects = await db.query('SELECT ... FROM projects WHERE ...', [...params])

  // 根据渠道返回不同格式
  if (context.channel === 'web') {
    return {
      type: 'project_list',
      data: [], // 结构化卡片数据
      message: `为您找到 N 个匹配项目`,
    }
  }
  // 飞书渠道返回 Markdown
  return { type: 'text', content: '## 搜索结果\n\n...' }
}
