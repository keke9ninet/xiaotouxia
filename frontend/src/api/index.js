const BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3000/api'

function getToken() {
  return localStorage.getItem('token')
}

async function request(url, options = {}) {
  const token = getToken()
  const res = await fetch(`${BASE}${url}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    ...options,
  })
  if (!res.ok) throw new Error(`API error: ${res.status}`)
  return res.json()
}

export const api = {
  // 认证
  login(username, password) {
    return request('/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) })
  },
  register(username, password, role, name) {
    return request('/auth/register', { method: 'POST', body: JSON.stringify({ username, password, role, name }) })
  },

  // 项目相关
  getProjects(params)     { return request(`/projects?${new URLSearchParams(params)}`) },
  getProject(id)           { return request(`/projects/${id}`) },
  createProject(data)      { return request('/projects', { method: 'POST', body: JSON.stringify(data) }) },
  getMyProjects()          { return request('/projects/mine') },
  getFavorites()           { return request('/projects/favorites') },

  // BP 上传与解析
  uploadBP(formData)       {
    const token = getToken()
    return fetch(`${BASE}/upload/bp`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    }).then(r => r.json())
  },
  parseBP(projectId)       { return request(`/projects/${projectId}/parse-bp`, { method: 'POST' }) },

  // 收藏与评论
  favorite(projectId)      { return request(`/projects/${projectId}/favorite`, { method: 'POST' }) },
  getComments(projectId)   { return request(`/projects/${projectId}/comments`) },
  comment(projectId, data) { return request(`/projects/${projectId}/comments`, { method: 'POST', body: JSON.stringify(data) }) },

  // 预约
  createAppointment(data)  { return request('/appointments', { method: 'POST', body: JSON.stringify(data) }) },
  getAppointments()        { return request('/appointments') },

  // 消息
  getNotifications()       { return request('/notifications') },
  markRead(id)             { return request(`/notifications/${id}/read`, { method: 'PUT' }) },

  // AI 聊天（对接 OpenClaw Gateway）
  chat(message, sessionId, role) {
    return request('/chat', { method: 'POST', body: JSON.stringify({ message, sessionId, role, channel: 'web' }) })
  },
}
