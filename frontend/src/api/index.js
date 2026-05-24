const BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3000/api'

async function request(url, options = {}) {
  const res = await fetch(`${BASE}${url}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  })
  if (!res.ok) throw new Error(`API error: ${res.status}`)
  return res.json()
}

export const api = {
  // 项目相关
  getProjects(params)     { return request(`/projects?${new URLSearchParams(params)}`) },
  getProject(id)           { return request(`/projects/${id}`) },
  createProject(data)      { return request('/projects', { method: 'POST', body: JSON.stringify(data) }) },

  // BP 上传与解析
  uploadBP(formData)       { return fetch(`${BASE}/upload/bp`, { method: 'POST', body: formData }) },
  parseBP(projectId)       { return request(`/projects/${projectId}/parse-bp`, { method: 'POST' }) },

  // 收藏与评论
  favorite(projectId)      { return request(`/projects/${projectId}/favorite`, { method: 'POST' }) },
  comment(projectId, data) { return request(`/projects/${projectId}/comments`, { method: 'POST', body: JSON.stringify(data) }) },

  // 预约
  createAppointment(data)  { return request('/appointments', { method: 'POST', body: JSON.stringify(data) }) },

  // 消息
  getNotifications()       { return request('/notifications') },

  // AI 聊天（对接 OpenClaw Gateway）
  chat(message, sessionId, role) {
    return request('/chat', { method: 'POST', body: JSON.stringify({ message, sessionId, role, channel: 'web' }) })
  },
}
