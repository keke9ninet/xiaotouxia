export async function getUnread(userId: string) {
  // TODO: 查询 notifications 表 WHERE read = false
  return {
    unreadCount: 0,
    notifications: [],
    message: '您有 N 条未读消息。',
  }
}
