<template>
  <div class="personal-center">
    <el-tabs v-model="activeTab">
      <el-tab-pane label="我的项目" name="projects">
        <el-table :data="myProjects">
          <el-table-column prop="name" label="项目名称" />
          <el-table-column prop="status" label="状态" />
          <el-table-column prop="viewCount" label="浏览量" />
          <el-table-column prop="favoriteCount" label="收藏数" />
        </el-table>
      </el-tab-pane>
      <el-tab-pane label="我的收藏" name="favorites">
        <el-card v-for="p in favorites" :key="p.id" class="fav-card" @click="goDetail(p.id)">
          <h4>{{ p.name }}</h4>
          <el-tag size="small">{{ p.industry }}</el-tag>
        </el-card>
      </el-tab-pane>
      <el-tab-pane label="消息中心" name="messages">
        <div v-for="msg in messages" :key="msg.id" class="msg-item" :class="{ unread: !msg.read }">
          <strong>{{ msg.title }}</strong>
          <p>{{ msg.content }}</p>
          <span class="time">{{ msg.createdAt }}</span>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const activeTab = ref('projects')
const myProjects = ref([])
const favorites = ref([])
const messages = ref([])

function goDetail(id) { router.push(`/project/${id}`) }
</script>

<style scoped>
.personal-center { max-width: 900px; margin: 0 auto; padding: 24px; }
.fav-card { margin-bottom: 12px; cursor: pointer; }
.msg-item { padding: 12px; border-bottom: 1px solid #eee; }
.msg-item.unread { background: #f0f9ff; }
.time { font-size: 12px; color: #999; }
</style>
