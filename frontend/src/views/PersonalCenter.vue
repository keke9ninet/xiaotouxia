<template>
  <div class="personal-center">
    <div v-if="!token" class="need-login">
      <el-card><p>请先登录</p><el-button type="primary" @click="$router.push('/login')">去登录</el-button></el-card>
    </div>

    <template v-else>
      <div class="user-bar">
        <h3>{{ user?.name }}</h3>
        <el-tag>{{ user?.role === 'investor' ? '投资人' : '项目方' }}</el-tag>
        <el-button size="small" type="danger" plain @click="logout">退出</el-button>
      </div>

      <el-tabs v-model="activeTab" @tab-change="loadTab">
        <el-tab-pane label="我的项目" name="projects">
          <el-table :data="myProjects" v-loading="loading">
            <el-table-column prop="name" label="项目名称" />
            <el-table-column prop="industry" label="行业" width="100" />
            <el-table-column prop="stage" label="阶段" width="100" />
            <el-table-column prop="status" label="状态" width="80" />
            <el-table-column prop="view_count" label="浏览" width="70" />
            <el-table-column prop="favorite_count" label="收藏" width="70" />
          </el-table>
          <el-empty v-if="!loading && !myProjects.length" description="暂无项目" />
        </el-tab-pane>

        <el-tab-pane label="我的收藏" name="favorites">
          <el-card v-for="p in favorites" :key="p.id" class="fav-card" shadow="hover" @click="$router.push(`/project/${p.id}`)">
            <div class="fav-header">
              <h4>{{ p.name }}</h4>
              <el-tag size="small">{{ p.industry }}</el-tag>
              <el-tag size="small" type="info">{{ p.stage }}</el-tag>
            </div>
            <p class="fav-intro">{{ p.one_line_intro }}</p>
          </el-card>
          <el-empty v-if="!loading && !favorites.length" description="暂无收藏" />
        </el-tab-pane>

        <el-tab-pane label="消息中心" name="messages">
          <div v-for="msg in notifications" :key="msg.id" class="msg-item" :class="{ unread: !msg.read }" @click="markRead(msg.id)">
            <strong>{{ msg.title }}</strong>
            <span class="time">{{ msg.created_at }}</span>
            <p>{{ msg.content }}</p>
          </div>
          <el-empty v-if="!notifications.length" description="暂无消息" />
        </el-tab-pane>
      </el-tabs>
    </template>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { api } from '@/api'

const router = useRouter()
const token = ref(localStorage.getItem('token'))
const user = ref(JSON.parse(localStorage.getItem('user') || 'null'))

const activeTab = ref('projects')
const loading = ref(false)
const myProjects = ref([])
const favorites = ref([])
const notifications = ref([])

onMounted(() => loadTab('projects'))

async function loadTab(tab) {
  if (!token.value) return
  loading.value = true
  try {
    if (tab === 'projects') {
      const data = await api.getMyProjects()
      myProjects.value = data.projects
    } else if (tab === 'favorites') {
      const data = await api.getFavorites()
      favorites.value = data.favorites
    } else if (tab === 'messages') {
      const data = await api.getNotifications()
      notifications.value = data.notifications
    }
  } catch (e) {
    console.error('加载失败', e)
  } finally {
    loading.value = false
  }
}

async function markRead(id) {
  try { await api.markRead(id) } catch {}
}

function logout() {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
  router.go(0)
}
</script>

<style scoped>
.personal-center { max-width: 900px; margin: 0 auto; padding: 24px; }
.need-login { text-align: center; padding: 60px; }
.user-bar { display: flex; align-items: center; gap: 12px; margin-bottom: 20px; }
.fav-card { margin-bottom: 12px; cursor: pointer; }
.fav-header { display: flex; align-items: center; gap: 8px; }
.fav-intro { color: #666; font-size: 13px; margin-top: 6px; }
.msg-item { padding: 12px; border-bottom: 1px solid #eee; cursor: pointer; }
.msg-item.unread { background: #f0f9ff; }
.msg-item p { color: #666; font-size: 13px; margin-top: 4px; }
.time { font-size: 12px; color: #999; margin-left: 12px; }
</style>
