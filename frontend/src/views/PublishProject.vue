<template>
  <div class="publish-page">
    <aside class="steps-nav">
      <el-steps direction="vertical" :active="step">
        <el-step title="基本信息" />
        <el-step title="团队介绍" />
        <el-step title="产品与技术" />
        <el-step title="市场与商业" />
        <el-step title="融资需求" />
      </el-steps>
    </aside>

    <main class="form-area">
      <!-- Step 0: 基本信息 -->
      <el-card v-show="step === 0">
        <el-form :model="form" label-width="100px">
          <el-form-item label="项目名称" required><el-input v-model="form.name" /></el-form-item>
          <el-form-item label="行业" required>
            <el-select v-model="form.industry">
              <el-option label="硬科技" value="硬科技" />
              <el-option label="消费" value="消费" />
              <el-option label="医疗" value="医疗" />
              <el-option label="农业" value="农业" />
              <el-option label="新能源" value="新能源" />
              <el-option label="企业服务" value="企业服务" />
              <el-option label="智能制造" value="智能制造" />
              <el-option label="教育科技" value="教育科技" />
              <el-option label="环保" value="环保" />
            </el-select>
          </el-form-item>
          <el-form-item label="地区" required><el-input v-model="form.location" /></el-form-item>
          <el-form-item label="融资阶段" required>
            <el-select v-model="form.stage">
              <el-option label="种子轮" value="种子轮" />
              <el-option label="天使轮" value="天使轮" />
              <el-option label="Pre-A" value="Pre-A" />
              <el-option label="A轮" value="A轮" />
              <el-option label="B轮" value="B轮" />
            </el-select>
          </el-form-item>
          <el-form-item label="融资金额(万)" required><el-input-number v-model="form.amount" :min="1" /></el-form-item>
          <el-form-item label="一句话简介" required><el-input v-model="form.one_line_intro" type="textarea" :rows="2" /></el-form-item>
        </el-form>
      </el-card>

      <!-- Step 1: 团队介绍 -->
      <el-card v-show="step === 1">
        <el-form-item label="团队介绍"><el-input v-model="form.team_intro" type="textarea" :rows="8" placeholder="介绍团队背景、核心成员经历、技术优势等" /></el-form-item>
      </el-card>

      <!-- Step 2: 产品与技术 -->
      <el-card v-show="step === 2">
        <el-form-item label="产品介绍"><el-input v-model="form.product_intro" type="textarea" :rows="8" placeholder="描述产品功能、技术方案、核心创新点等" /></el-form-item>
      </el-card>

      <!-- Step 3: 市场与商业 -->
      <el-card v-show="step === 3">
        <el-form-item label="市场分析"><el-input v-model="form.market_analysis" type="textarea" :rows="4" placeholder="市场规模、增长趋势、目标用户等" /></el-form-item>
        <el-form-item label="商业模式"><el-input v-model="form.business_model" type="textarea" :rows="4" placeholder="盈利模式、收入来源、定价策略等" /></el-form-item>
        <el-form-item label="竞品分析"><el-input v-model="form.competition" type="textarea" :rows="4" placeholder="主要竞争对手、差异化优势等" /></el-form-item>
      </el-card>

      <!-- Step 4: 融资需求 -->
      <el-card v-show="step === 4">
        <el-form-item label="资金用途"><el-input v-model="form.funding_usage" type="textarea" :rows="6" placeholder="详细说明融资金额的使用规划" /></el-form-item>
      </el-card>

      <div class="form-actions">
        <el-button v-if="step > 0" @click="step--">上一步</el-button>
        <el-button @click="saveDraft" :loading="saving">保存草稿</el-button>
        <el-button v-if="step < 4" type="primary" @click="step++">下一步</el-button>
        <el-button v-else type="primary" @click="submit" :loading="submitting">提交审核</el-button>
      </div>
    </main>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { api } from '@/api'
import { ElMessage } from 'element-plus'

const router = useRouter()
const step = ref(0)
const saving = ref(false)
const submitting = ref(false)

const form = reactive({
  name: '',
  industry: '',
  location: '',
  stage: '',
  amount: null,
  one_line_intro: '',
  team_intro: '',
  product_intro: '',
  market_analysis: '',
  business_model: '',
  competition: '',
  funding_usage: '',
})

async function saveDraft() {
  if (!form.name) return ElMessage.warning('请至少填写项目名称')
  saving.value = true
  try {
    await api.createProject({ ...form })
    ElMessage.success('草稿已保存')
    router.push('/dashboard')
  } catch {
    ElMessage.error('保存失败')
  } finally { saving.value = false }
}

async function submit() {
  if (!form.name || !form.industry || !form.stage || !form.amount) {
    return ElMessage.warning('请填写所有必填项')
  }
  submitting.value = true
  try {
    await api.createProject({ ...form })
    ElMessage.success('项目已提交，等待审核')
    router.push('/dashboard')
  } catch {
    ElMessage.error('提交失败')
  } finally { submitting.value = false }
}
</script>

<style scoped>
.publish-page { display: flex; padding: 24px; max-width: 1000px; margin: 0 auto; gap: 24px; }
.steps-nav { width: 200px; flex-shrink: 0; }
.form-area { flex: 1; }
.form-actions { display: flex; gap: 12px; margin-top: 16px; justify-content: flex-end; }
</style>
