<template>
  <div class="login-page">
    <el-card class="login-card">
      <h2>小投虾</h2>
      <p class="subtitle">AI 驱动的投资人项目对接平台</p>

      <el-tabs v-model="mode" class="mode-tabs">
        <el-tab-pane label="登录" name="login" />
        <el-tab-pane label="注册" name="register" />
      </el-tabs>

      <el-form @submit.prevent="submit">
        <el-form-item>
          <el-input v-model="username" placeholder="用户名" prefix-icon="User" />
        </el-form-item>
        <el-form-item>
          <el-input v-model="password" type="password" placeholder="密码" show-password />
        </el-form-item>
        <el-form-item v-if="mode === 'register'">
          <el-input v-model="name" placeholder="昵称/公司名" />
        </el-form-item>
        <el-form-item>
          <el-radio-group v-model="role">
            <el-radio-button value="investor">我是投资人</el-radio-button>
            <el-radio-button value="project">我是项目方</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-button type="primary" block @click="submit" :loading="loading">
          {{ mode === 'login' ? '登录' : '注册' }}
        </el-button>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { api } from '@/api'
import { ElMessage } from 'element-plus'

const router = useRouter()
const mode = ref('login')
const username = ref('')
const password = ref('')
const name = ref('')
const role = ref('investor')
const loading = ref(false)

async function submit() {
  if (!username.value || !password.value) return ElMessage.warning('请输入用户名和密码')
  loading.value = true
  try {
    if (mode.value === 'login') {
      const data = await api.login(username.value, password.value)
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))
      ElMessage.success(`欢迎回来，${data.user.name}`)
    } else {
      if (!name.value) return ElMessage.warning('请输入昵称')
      const data = await api.register(username.value, password.value, role.value, name.value)
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))
      ElMessage.success('注册成功')
    }
    router.push('/')
  } catch (e) {
    ElMessage.error(mode.value === 'login' ? '用户名或密码错误' : '注册失败')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page { display: flex; justify-content: center; align-items: center; min-height: 100vh; background: #f5f7fa; }
.login-card { width: 400px; }
.login-card h2 { text-align: center; margin-bottom: 4px; }
.subtitle { color: #999; text-align: center; margin-bottom: 20px; font-size: 14px; }
.mode-tabs { margin-bottom: 16px; }
.mode-tabs :deep(.el-tabs__header) { margin-bottom: 0; }
</style>
