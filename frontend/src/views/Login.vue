<template>
  <div class="login-page">
    <el-card class="login-card">
      <h2>小投虾</h2>
      <p class="subtitle">AI 驱动的投资人项目对接平台</p>
      <el-radio-group v-model="role" class="role-select">
        <el-radio-button value="investor">我是投资人</el-radio-button>
        <el-radio-button value="project">我是项目方</el-radio-button>
      </el-radio-group>
      <el-button type="primary" block @click="login">微信登录</el-button>
    </el-card>
  </div>
</template>

<script setup>
import { ref } from 'vue'
const role = ref('investor')
function login() { /* TODO: 微信OAuth登录 */ }
</script>

<style scoped>
.login-page { display: flex; justify-content: center; align-items: center; min-height: 100vh; background: #f5f7fa; }
.login-card { width: 400px; text-align: center; }
.role-select { margin: 16px 0; display: block; }
.subtitle { color: #999; margin-bottom: 24px; }
</style>
