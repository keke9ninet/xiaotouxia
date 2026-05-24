<template>
  <div class="publish-page">
    <aside class="steps-nav">
      <el-steps direction="vertical" :active="step">
        <el-step title="基本信息" />
        <el-step title="团队介绍" />
        <el-step title="产品与技术" />
        <el-step title="市场与财务" />
        <el-step title="融资需求" />
      </el-steps>
      <el-button class="ai-btn" @click="showChat = !showChat">🦞 小投虾帮我填</el-button>
    </aside>

    <main class="form-area">
      <el-card v-if="step === 0">
        <el-form :model="form" label-width="100px">
          <el-form-item label="项目名称" required><el-input v-model="form.name" /></el-form-item>
          <el-form-item label="行业" required><el-select v-model="form.industry" /></el-form-item>
          <el-form-item label="地区" required><el-input v-model="form.location" /></el-form-item>
          <el-form-item label="一句话简介"><el-input v-model="form.oneLineIntro" type="textarea" /></el-form-item>
        </el-form>
      </el-card>
      <!-- Step 1-4 类似结构，此处省略 -->

      <div class="form-actions">
        <el-button v-if="step > 0" @click="step--">上一步</el-button>
        <el-button @click="saveDraft">保存草稿</el-button>
        <el-button type="primary" @click="nextStep">{{ step < 4 ? '下一步' : '提交审核' }}</el-button>
      </div>
    </main>

    <aside v-if="showChat" class="chat-panel">
      <ChatAssistant :role="'project'" />
    </aside>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import ChatAssistant from '@/components/chat/ChatAssistant.vue'

const step = ref(0)
const showChat = ref(false)
const form = reactive({ name: '', industry: '', location: '', oneLineIntro: '' })

function nextStep() { if (step.value < 4) step.value++ }
function saveDraft() { /* TODO */ }
</script>

<style scoped>
.publish-page { display: flex; padding: 24px; max-width: 1000px; margin: 0 auto; gap: 24px; }
.steps-nav { width: 200px; }
.ai-btn { margin-top: 24px; width: 100%; }
.form-area { flex: 1; }
.form-actions { display: flex; gap: 12px; margin-top: 16px; justify-content: flex-end; }
.chat-panel { width: 380px; }
</style>
