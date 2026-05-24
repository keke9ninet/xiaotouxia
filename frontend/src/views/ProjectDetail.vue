<template>
  <div class="project-detail" v-if="project.id">
    <el-card class="info-card">
      <div class="header-row">
        <h2>{{ project.name }}</h2>
        <span class="meta">
          <el-tag>{{ project.industry }}</el-tag>
          <el-tag type="info">{{ project.stage }}</el-tag>
        </span>
      </div>
      <p class="one-liner">{{ project.one_line_intro }}</p>
      <div class="stats">
        <span>{{ project.location }} | 融资 {{ project.amount }} 万</span>
        <span>👁 {{ project.view_count }} ⭐ {{ project.favorite_count }} 💬 {{ project.comment_count }}</span>
      </div>
    </el-card>

    <el-card class="section"><h3>团队介绍</h3><p>{{ project.team_intro }}</p></el-card>
    <el-card class="section"><h3>产品与技术</h3><p>{{ project.product_intro }}</p></el-card>
    <el-card class="section"><h3>市场分析</h3><p>{{ project.market_analysis }}</p></el-card>
    <el-card class="section"><h3>商业模式</h3><p>{{ project.business_model }}</p></el-card>
    <el-card class="section"><h3>竞品分析</h3><p>{{ project.competition }}</p></el-card>
    <el-card class="section"><h3>融资用途</h3><p>{{ project.funding_usage }}</p></el-card>

    <div class="actions">
      <el-button type="primary" @click="doFavorite" :loading="favLoading">⭐ 收藏 ({{ project.favorite_count }})</el-button>
      <el-button type="success" @click="showAppointment = true">📅 预约沟通</el-button>
    </div>

    <!-- 评论 -->
    <el-card class="section">
      <h3>投资人评价 ({{ comments.length }})</h3>
      <div v-for="c in comments" :key="c.id" class="comment-item">
        <div class="comment-header">
          <span class="comment-author">{{ c.investor_name }}</span>
          <el-rate :model-value="c.score" disabled show-score size="small" />
          <span class="comment-time">{{ c.created_at }}</span>
        </div>
        <p>{{ c.content }}</p>
      </div>
      <div class="add-comment" v-if="token">
        <el-input v-model="newComment" type="textarea" :rows="2" placeholder="发表你的评价..." />
        <div class="comment-actions">
          <el-rate v-model="commentScore" />
          <el-button type="primary" size="small" @click="doComment" :loading="commentLoading">发表</el-button>
        </div>
      </div>
    </el-card>

    <!-- 预约弹窗 -->
    <el-dialog v-model="showAppointment" title="预约沟通" width="420px">
      <el-form>
        <el-form-item label="期望时间">
          <el-date-picker v-model="apptTime" type="datetime" placeholder="选择时间" />
        </el-form-item>
        <el-form-item label="留言">
          <el-input v-model="apptNote" type="textarea" placeholder="给项目方的留言" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showAppointment = false">取消</el-button>
        <el-button type="primary" @click="doAppointment" :loading="apptLoading">确认预约</el-button>
      </template>
    </el-dialog>
  </div>

  <div class="project-detail" v-else-if="loading">
    <el-card>加载中...</el-card>
  </div>
  <div class="project-detail" v-else>
    <el-card>项目不存在或已下架</el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { api } from '@/api'
import { ElMessage } from 'element-plus'

const route = useRoute()
const project = ref({})
const comments = ref([])
const loading = ref(true)
const token = ref(localStorage.getItem('token'))

const showAppointment = ref(false)
const apptTime = ref(null)
const apptNote = ref('')
const apptLoading = ref(false)
const favLoading = ref(false)
const newComment = ref('')
const commentScore = ref(5)
const commentLoading = ref(false)

onMounted(async () => {
  try {
    const data = await api.getProject(route.params.id)
    project.value = data.project
  } catch (e) {
    console.error('加载项目失败', e)
  } finally {
    loading.value = false
  }
  try {
    const data = await api.getComments(route.params.id)
    comments.value = data.comments
  } catch {}
})

async function doFavorite() {
  if (!token.value) return ElMessage.warning('请先登录')
  favLoading.value = true
  try {
    await api.favorite(route.params.id)
    project.value.favorite_count++
    ElMessage.success('已收藏')
  } catch {
    ElMessage.error('收藏失败')
  } finally { favLoading.value = false }
}

async function doComment() {
  if (!newComment.value.trim()) return
  commentLoading.value = true
  try {
    await api.comment(route.params.id, { content: newComment.value, score: commentScore.value })
    ElMessage.success('评论已发表')
    newComment.value = ''
    const data = await api.getComments(route.params.id)
    comments.value = data.comments
  } catch {
    ElMessage.error('评论失败')
  } finally { commentLoading.value = false }
}

async function doAppointment() {
  apptLoading.value = true
  try {
    await api.createAppointment({ project_id: Number(route.params.id), proposed_time: apptTime.value, investor_note: apptNote.value })
    ElMessage.success('预约已提交')
    showAppointment.value = false
  } catch {
    ElMessage.error('预约失败')
  } finally { apptLoading.value = false }
}
</script>

<style scoped>
.project-detail { max-width: 800px; margin: 0 auto; padding: 24px; }
.header-row { display: flex; align-items: center; gap: 12px; margin-bottom: 8px; }
.meta { display: flex; gap: 8px; }
.one-liner { color: #666; margin: 8px 0; }
.stats { display: flex; justify-content: space-between; color: #999; font-size: 13px; }
.section { margin-top: 16px; }
.section h3 { margin-bottom: 12px; }
.section p { color: #555; line-height: 1.8; white-space: pre-wrap; }
.actions { display: flex; gap: 12px; margin-top: 24px; justify-content: center; }
.comment-item { border-bottom: 1px solid #eee; padding: 12px 0; }
.comment-header { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }
.comment-author { font-weight: 600; }
.comment-time { color: #999; font-size: 12px; margin-left: auto; }
.add-comment { margin-top: 16px; }
.comment-actions { display: flex; align-items: center; gap: 12px; margin-top: 8px; }
</style>
