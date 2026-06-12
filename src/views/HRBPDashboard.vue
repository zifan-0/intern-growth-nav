<template>
  <div class="page-container">
    <div class="page-header">
      <h2>📊 HRBP管理端</h2>
      <p class="subtitle">全局掌控实习生成长状态，及时发现风险与问题</p>
    </div>

    <!-- 统计卡片 -->
    <t-row :gutter="16" class="stat-row">
      <t-col :span="3">
        <t-card class="stat-card" hover-shadow>
          <div class="stat-value">{{ allSubmissions.length }}</div>
          <div class="stat-label">问卷反馈总数</div>
        </t-card>
      </t-col>
      <t-col :span="3">
        <t-card class="stat-card" hover-shadow>
          <div class="stat-value">{{ adaptWellCount }}</div>
          <div class="stat-label">适应良好</div>
        </t-card>
      </t-col>
      <t-col :span="3">
        <t-card class="stat-card" hover-shadow>
          <div class="stat-value risk-value">{{ needAttentionCount }}</div>
          <div class="stat-label">需要关注</div>
        </t-card>
      </t-col>
      <t-col :span="3">
        <t-card class="stat-card" hover-shadow>
          <div class="stat-value">{{ unreviewedCount }}</div>
          <div class="stat-label">待查阅反馈</div>
        </t-card>
      </t-col>
    </t-row>

    <!-- 需要关注的实习生 -->
    <t-card title="⚠️ 需要关注的实习生" class="section-card" header-bordered>
      <div v-if="needAttentionList.length === 0" class="empty-state">
        <div class="icon">✅</div>
        <p>所有实习生适应情况良好</p>
      </div>
      <div v-else class="attention-list">
        <div v-for="item in needAttentionList" :key="item.id" class="attention-item">
          <div class="attention-header">
            <t-tag theme="warning" size="small">⚠ 需关注</t-tag>
            <span class="attention-name">{{ item.internName }}</span>
            <span class="attention-pos">{{ item.position }}</span>
          </div>
          <div class="attention-reason">{{ item.answers.q2 }}</div>
          <div class="attention-detail">{{ item.answers.q1 }}</div>
          <div class="attention-meta">
            <span>带教：{{ item.mentorName }}</span>
            <span class="dot">·</span>
            <span>{{ item.submittedAt }}</span>
          </div>
        </div>
      </div>
    </t-card>

    <!-- 全部反馈列表 -->
    <t-card title="📋 全部问卷反馈" class="section-card">
      <t-row :gutter="16" style="margin-bottom: 16px" align="middle">
        <t-col :span="4">
          <t-select v-model="filterStatus" placeholder="筛选适应状态" clearable :options="adaptOptions" />
        </t-col>
        <t-col :span="4">
          <t-select v-model="filterPosition" placeholder="筛选岗位" clearable :options="positionOptions" />
        </t-col>
      </t-row>
      <t-table
        :data="filteredSubmissions"
        :columns="columns"
        row-key="id"
        hover
        stripe
      >
        <template #adaptStatus="{ row }">
          <t-tag :theme="getAdaptTheme(row.answers.q2)">
            {{ row.answers.q2 }}
          </t-tag>
        </template>
        <template #reviewed="{ row }">
          <t-tag :theme="row.hrbpReviewed ? 'success' : 'default'">
            {{ row.hrbpReviewed ? '已查阅' : '待查阅' }}
          </t-tag>
        </template>
        <template #operation="{ row }">
          <t-space>
            <t-button theme="primary" variant="text" size="small" @click="viewDetail(row)">查看详情</t-button>
            <t-button
              v-if="!row.hrbpReviewed"
              theme="success"
              variant="text"
              size="small"
              @click="markReviewed(row)"
            >
              标记已查阅
            </t-button>
          </t-space>
        </template>
      </t-table>
    </t-card>

    <!-- 反馈详情弹窗 -->
    <t-dialog
      v-model:visible="detailVisible"
      header="问卷反馈详情"
      width="650px"
      :footer="false"
    >
      <div v-if="detailData" class="feedback-detail">
        <t-descriptions :column="2" bordered>
          <t-descriptions-item label="实习生">{{ detailData.internName }}</t-descriptions-item>
          <t-descriptions-item label="岗位">{{ detailData.position }}</t-descriptions-item>
          <t-descriptions-item label="带教导师">{{ detailData.mentorName }}</t-descriptions-item>
          <t-descriptions-item label="提交时间">{{ detailData.submittedAt }}</t-descriptions-item>
          <t-descriptions-item label="适应情况" :span="2">
            <t-tag :theme="getAdaptTheme(detailData.answers.q2)">{{ detailData.answers.q2 }}</t-tag>
          </t-descriptions-item>
        </t-descriptions>

        <div class="detail-answers">
          <div class="detail-answer-item">
            <div class="detail-question">Q: 目前工作中遇到的最大困难是什么？</div>
            <div class="detail-answer">{{ detailData.answers.q1 }}</div>
          </div>
          <div class="detail-answer-item">
            <div class="detail-question">Q: 是否有想要挑战的新内容或方向？</div>
            <div class="detail-answer">{{ detailData.answers.q3 }}</div>
          </div>
          <div class="detail-answer-item">
            <div class="detail-question">Q: 对带教导师的指导方式有什么建议？</div>
            <div class="detail-answer">{{ detailData.answers.q4 }}</div>
          </div>
          <div class="detail-answer-item">
            <div class="detail-question">Q: 本周学到了哪些新技能？</div>
            <div class="detail-answer">{{ detailData.answers.q5 }}</div>
          </div>
        </div>

        <div v-if="!detailData.hrbpReviewed" style="margin-top: 16px">
          <t-button theme="primary" block @click="markReviewed(detailData); detailVisible = false">
            标记已查阅
          </t-button>
        </div>
      </div>
    </t-dialog>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { MessagePlugin } from 'tdesign-vue-next'
import { useSurveyStore } from '@/store'

const surveyStore = useSurveyStore()

const filterStatus = ref('')
const filterPosition = ref('')
const detailVisible = ref(false)
const detailData = ref(null)

const adaptOptions = [
  { label: '完全适应', value: '完全适应' },
  { label: '基本适应', value: '基本适应' },
  { label: '有些吃力', value: '有些吃力' },
  { label: '很不适应', value: '很不适应' }
]

const positionOptions = [
  { label: '前端开发', value: '前端开发' },
  { label: '产品经理', value: '产品经理' },
  { label: '销售代表', value: '销售代表' }
]

const columns = [
  { colKey: 'internName', title: '实习生', width: 100 },
  { colKey: 'position', title: '岗位', width: 100 },
  { colKey: 'mentorName', title: '带教导师', width: 100 },
  { colKey: 'adaptStatus', title: '适应情况', width: 120 },
  { colKey: 'reviewed', title: '查阅状态', width: 100 },
  { colKey: 'submittedAt', title: '提交时间', width: 120 },
  { colKey: 'operation', title: '操作', width: 180 }
]

const allSubmissions = computed(() => surveyStore.getSubmissionsByHRBP())

const adaptWellCount = computed(() =>
  allSubmissions.value.filter(s => s.answers.q2 === '完全适应' || s.answers.q2 === '基本适应').length
)

const needAttentionCount = computed(() =>
  allSubmissions.value.filter(s => s.answers.q2 === '有些吃力' || s.answers.q2 === '很不适应').length
)

const unreviewedCount = computed(() =>
  allSubmissions.value.filter(s => !s.hrbpReviewed).length
)

const needAttentionList = computed(() =>
  allSubmissions.value.filter(s => s.answers.q2 === '有些吃力' || s.answers.q2 === '很不适应')
)

const filteredSubmissions = computed(() => {
  let list = allSubmissions.value
  if (filterStatus.value) {
    list = list.filter(s => s.answers.q2 === filterStatus.value)
  }
  if (filterPosition.value) {
    list = list.filter(s => s.position === filterPosition.value)
  }
  return list
})

const getAdaptTheme = (status) => {
  if (status === '完全适应') return 'success'
  if (status === '基本适应') return 'primary'
  if (status === '有些吃力') return 'warning'
  return 'danger'
}

const viewDetail = (row) => {
  detailData.value = row
  detailVisible.value = true
}

const markReviewed = (row) => {
  row.hrbpReviewed = true
  MessagePlugin.success('已标记为已查阅')
}
</script>

<style scoped>
.page-header {
  margin-bottom: 24px;
}

.page-header h2 {
  font-size: 20px;
  color: #1d2129;
}

.subtitle {
  color: #86909c;
  font-size: 14px;
  margin-top: 4px;
}

.stat-row {
  margin-bottom: 16px;
}

.risk-value {
  color: #d54941;
}

.attention-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: 400px;
  overflow-y: auto;
}

.attention-item {
  padding: 12px;
  background: #fff7e6;
  border: 1px solid #ffe7ba;
  border-radius: 8px;
}

.attention-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}

.attention-name {
  font-weight: 600;
  font-size: 14px;
  color: #1d2129;
}

.attention-pos {
  font-size: 12px;
  color: #86909c;
}

.attention-reason {
  font-size: 13px;
  color: #d46b08;
  margin-bottom: 4px;
}

.attention-detail {
  font-size: 13px;
  color: #4e5969;
  line-height: 1.5;
}

.attention-meta {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #86909c;
  margin-top: 6px;
}

.dot {
  color: #c9cdd4;
}

/* 详情弹窗 */
.feedback-detail .detail-answers {
  margin-top: 20px;
}

.detail-answer-item {
  margin-bottom: 16px;
  padding: 12px;
  background: #f5f7fa;
  border-radius: 8px;
}

.detail-question {
  font-size: 13px;
  color: #86909c;
  margin-bottom: 6px;
}

.detail-answer {
  font-size: 14px;
  color: #1d2129;
  line-height: 1.6;
}
</style>
