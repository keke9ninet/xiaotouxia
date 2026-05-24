<template>
  <div class="project-square">
    <aside class="filter-panel">
      <h3>筛选条件</h3>
      <div class="filter-group">
        <label>行业</label>
        <el-select v-model="filters.industry" multiple placeholder="不限">
          <el-option label="硬科技" value="硬科技" />
          <el-option label="消费" value="消费" />
          <el-option label="医疗" value="医疗" />
          <el-option label="农业" value="农业" />
        </el-select>
      </div>
      <div class="filter-group">
        <label>地区</label>
        <el-select v-model="filters.location" placeholder="不限">
          <el-option label="深圳" value="深圳" />
          <el-option label="北京" value="北京" />
          <el-option label="上海" value="上海" />
        </el-select>
      </div>
      <div class="filter-group">
        <label>融资阶段</label>
        <el-checkbox-group v-model="filters.stage">
          <el-checkbox label="种子轮" />
          <el-checkbox label="天使轮" />
          <el-checkbox label="Pre-A" />
          <el-checkbox label="A轮" />
        </el-checkbox-group>
      </div>
      <div class="filter-group">
        <label>融资金额（万）</label>
        <el-slider v-model="filters.amountRange" range :min="0" :max="10000" />
      </div>
      <el-button type="primary" @click="search">搜索</el-button>
    </aside>

    <main class="project-list">
      <div class="toolbar">
        <el-input v-model="filters.keyword" placeholder="搜索项目名称..." style="width: 300px" />
        <el-radio-group v-model="sort">
          <el-radio-button value="latest">最新</el-radio-button>
          <el-radio-button value="hot">热度</el-radio-button>
        </el-radio-group>
      </div>

      <div class="card-grid">
        <el-card v-for="p in projects" :key="p.id" class="project-card" @click="goDetail(p.id)">
          <div class="card-header">
            <el-tag size="small">{{ p.industry }}</el-tag>
            <el-tag size="small" type="info">{{ p.stage }}</el-tag>
          </div>
          <h4>{{ p.name }}</h4>
          <p class="intro">{{ p.one_line_intro }}</p>
          <div class="card-footer">
            <span>{{ p.location }} | 融资{{ p.amount }}万</span>
            <span>👁 {{ p.view_count }} ⭐ {{ p.favorite_count }}</span>
          </div>
        </el-card>
      </div>

      <el-pagination v-model:current-page="page" :total="total" :page-size="12" layout="prev, pager, next" />
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { api } from '@/api'

const router = useRouter()
const projects = ref([])
const page = ref(1)
const total = ref(0)
const sort = ref('latest')

const filters = ref({
  industry: [],
  location: '',
  stage: [],
  amountRange: [0, 10000],
  keyword: '',
})

async function search() {
  try {
    const params = {
      page: page.value,
      sort: sort.value,
      ...(filters.value.industry.length && { industry: filters.value.industry.join(',') }),
      ...(filters.value.location && { location: filters.value.location }),
      ...(filters.value.stage.length && { stage: filters.value.stage.join(',') }),
      ...(filters.value.amountRange[0] > 0 && { amount_min: filters.value.amountRange[0] }),
      ...(filters.value.amountRange[1] < 10000 && { amount_max: filters.value.amountRange[1] }),
      ...(filters.value.keyword && { keyword: filters.value.keyword }),
    }
    const data = await api.getProjects(params)
    projects.value = data.projects
    total.value = data.total
  } catch (e) {
    console.error('加载项目失败', e)
  }
}

function goDetail(id) { router.push(`/project/${id}`) }

onMounted(search)
watch([sort, page], search)
</script>

<style scoped>
.project-square { display: flex; gap: 24px; padding: 24px; max-width: 1200px; margin: 0 auto; }
.filter-panel { width: 260px; flex-shrink: 0; }
.filter-group { margin-bottom: 16px; }
.filter-group label { display: block; margin-bottom: 6px; font-weight: 600; font-size: 14px; }
.project-list { flex: 1; }
.toolbar { display: flex; gap: 12px; margin-bottom: 16px; }
.card-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
.project-card { cursor: pointer; }
.card-header { display: flex; gap: 8px; margin-bottom: 8px; }
.intro { color: #666; font-size: 13px; margin: 8px 0; }
.card-footer { display: flex; justify-content: space-between; font-size: 12px; color: #999; margin-top: 12px; }
</style>
