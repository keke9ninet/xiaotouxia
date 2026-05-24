export async function checkStatus(userId: string) {
  // TODO: 查数据库该用户项目的审核状态
  // const project = await db.getProjectByUser(userId)
  return {
    status: 'pending', // draft | pending | approved | rejected
    statusText: '审核中',
    submittedAt: '2026-05-24',
    message: '您的项目正在审核中，预计24小时内反馈。',
  }
}
