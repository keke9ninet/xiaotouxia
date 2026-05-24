interface NotificationPayload {
  userId: string
  type: 'comment' | 'appointment' | 'favorite' | 'status_change'
  title: string
  content: string
  relatedId?: string
  channels: ('feishu' | 'web')[]
}

export async function sendNotification(payload: NotificationPayload) {
  // 1. 写入 notifications 表
  // 2. 飞书用户 → 飞书 Bot 推送
  // 3. 官网在线用户 → WebSocket 实时推送
  // 4. 离线用户 → 站内红点（下次登录可见）

  return { sent: true, channels: payload.channels }
}
