<template>
  <div id="app">
    <header class="app-header">
      <div class="header-inner">
        <router-link to="/" class="logo">🦞 小投虾</router-link>
        <nav>
          <router-link to="/">项目广场</router-link>
          <router-link to="/publish">发布项目</router-link>
          <router-link to="/dashboard">个人中心</router-link>
        </nav>
      </div>
    </header>
    <router-view />
    <ChatAssistant @navigate="goProject" />
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import ChatAssistant from '@/components/chat/ChatAssistant.vue'

const router = useRouter()
function goProject(id) { router.push(`/project/${id}`) }
</script>

<style>
* { margin: 0; padding: 0; box-sizing: border-box; }
body { font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif; background: #f5f7fa; }
.app-header { background: #fff; border-bottom: 1px solid #e0e0e0; }
.header-inner { max-width: 1200px; margin: 0 auto; display: flex; justify-content: space-between; align-items: center; padding: 0 24px; height: 60px; }
.logo { font-size: 20px; font-weight: bold; color: #333; text-decoration: none; }
nav a { margin-left: 24px; color: #666; text-decoration: none; font-size: 14px; }
nav a:hover, nav a.router-link-exact-active { color: #409eff; }
</style>
