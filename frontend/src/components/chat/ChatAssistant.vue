<template>
  <div class="chat-assistant">
    <div v-if="!open" class="chat-bubble" @click="open = true">
      🦞
      <span v-if="unread" class="badge">{{ unread }}</span>
    </div>

    <div v-else class="chat-panel">
      <div class="chat-header">
        <span>小投虾助手</span>
        <el-icon @click="open = false"><Close /></el-icon>
      </div>

      <div class="chat-messages" ref="msgRef">
        <div v-for="(msg, i) in messages" :key="i" :class="['message', msg.role]">
          <template v-if="msg.type === 'text'">
            <div class="bubble">{{ msg.content }}</div>
          </template>
          <template v-else-if="msg.type === 'project_list'">
            <div class="project-cards">
              <div v-for="p in msg.data" :key="p.id" class="mini-card" @click="$emit('navigate', p.id)">
                <h4>{{ p.name }}</h4>
                <el-tag size="small">{{ p.industry }}</el-tag>
                <el-tag size="small" type="info">{{ p.stage }}</el-tag>
                <p>{{ p.oneline }}</p>
              </div>
            </div>
          </template>
          <template v-else-if="msg.type === 'bp_preview'">
            <div class="bp-card">
              <h4>{{ msg.projectName }} BP摘要</h4>
              <ul><li v-for="h in msg.highlights" :key="h">{{ h }}</li></ul>
              <el-button size="small" type="primary" @click="$emit('navigate', msg.projectId)">查看完整BP</el-button>
            </div>
          </template>
        </div>
      </div>

      <div class="chat-input">
        <el-input v-model="input" placeholder="说点什么..." @keyup.enter="send" />
        <el-button type="primary" @click="send">发送</el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, nextTick, watch } from 'vue'
import { Close } from '@element-plus/icons-vue'
import { api } from '@/api'

const props = defineProps({ role: { type: String, default: 'investor' } })
defineEmits(['navigate'])

const open = ref(false)
const input = ref('')
const unread = ref(0)
const loading = ref(false)
const sessionId = ref(null)
const messages = ref([
  { role: 'assistant', type: 'text', content: `您好！我是小投虾助手。请问有什么可以帮助您的？` }
])
const msgRef = ref(null)

async function send() {
  if (!input.value.trim() || loading.value) return
  const text = input.value
  messages.value.push({ role: 'user', type: 'text', content: text })
  input.value = ''
  loading.value = true

  try {
    const data = await api.chat(text, sessionId.value, props.role)
    if (data.sessionId) sessionId.value = data.sessionId
    messages.value.push({ role: 'assistant', type: data.reply.type || 'text', content: data.reply.content })
  } catch {
    messages.value.push({ role: 'assistant', type: 'text', content: '抱歉，AI 服务暂时不可用，请稍后重试。' })
  } finally {
    loading.value = false
    await nextTick()
    msgRef.value.scrollTop = msgRef.value.scrollHeight
  }
}

watch(open, async () => { if (open) { unread.value = 0; await nextTick(); msgRef.value.scrollTop = msgRef.value.scrollHeight } })
</script>

<style scoped>
.chat-assistant { position: fixed; bottom: 24px; right: 24px; z-index: 1000; }
.chat-bubble { width: 56px; height: 56px; border-radius: 50%; background: #409eff; display: flex; align-items: center; justify-content: center; font-size: 28px; cursor: pointer; box-shadow: 0 4px 12px rgba(0,0,0,.15); position: relative; }
.badge { position: absolute; top: -4px; right: -4px; background: #f56c6c; color: #fff; border-radius: 10px; padding: 2px 6px; font-size: 12px; }
.chat-panel { width: 380px; height: 520px; background: #fff; border-radius: 12px; box-shadow: 0 8px 32px rgba(0,0,0,.12); display: flex; flex-direction: column; overflow: hidden; }
.chat-header { display: flex; justify-content: space-between; align-items: center; padding: 12px 16px; background: #409eff; color: #fff; font-weight: 600; }
.chat-messages { flex: 1; overflow-y: auto; padding: 12px; }
.message { margin-bottom: 12px; }
.message.user { text-align: right; }
.message.user .bubble { background: #409eff; color: #fff; display: inline-block; }
.message.assistant .bubble { background: #f0f0f0; display: inline-block; }
.bubble { padding: 8px 12px; border-radius: 12px; max-width: 80%; word-break: break-word; }
.mini-card { border: 1px solid #e0e0e0; border-radius: 8px; padding: 10px; margin-bottom: 8px; cursor: pointer; }
.mini-card:hover { border-color: #409eff; }
.bp-card { background: #fafafa; border-radius: 8px; padding: 12px; }
.chat-input { display: flex; padding: 8px; border-top: 1px solid #eee; gap: 8px; }
</style>
