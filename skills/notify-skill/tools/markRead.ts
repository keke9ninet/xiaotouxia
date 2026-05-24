export async function markRead(notificationId: string) {
  // TODO: UPDATE notifications SET read = true WHERE id = notificationId
  return { message: '已标记为已读' }
}
