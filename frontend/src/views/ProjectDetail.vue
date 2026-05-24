<template>
  <div class="project-detail">
    <el-card class="info-card">
      <h2>{{ project.name }}</h2>
      <el-tag>{{ project.industry }}</el-tag>
      <el-tag type="info">{{ project.stage }}</el-tag>
      <span>{{ project.location }} | 融资{{ project.amount }}万</span>
    </el-card>

    <el-card class="section"><h3>团队介绍</h3><p>{{ project.teamIntro }}</p></el-card>
    <el-card class="section"><h3>产品与技术</h3><p>{{ project.productIntro }}</p></el-card>
    <el-card class="section"><h3>市场分析</h3><p>{{ project.marketAnalysis }}</p></el-card>

    <el-card class="bp-preview">
      <h3>BP 预览</h3>
      <div id="pdf-container"></div>
    </el-card>

    <div class="actions">
      <el-button type="primary" @click="favorite">⭐ 收藏</el-button>
      <el-button type="success" @click="showAppointment = true">📅 预约沟通</el-button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const project = ref({})
const showAppointment = ref(false)

function favorite() { /* TODO */ }
</script>

<style scoped>
.project-detail { max-width: 800px; margin: 0 auto; padding: 24px; }
.section { margin-top: 16px; }
.actions { display: flex; gap: 12px; margin-top: 24px; }
</style>
