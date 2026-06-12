<template>
  <div class="page-container">
    <div class="dashboard-header">
      <h2>👋 欢迎回来，{{ userStore.currentUser.name }}</h2>
      <p class="subtitle">{{ roleGreeting }}</p>
    </div>

    <!-- 统计卡片 -->
    <t-row :gutter="16" class="stat-row" :justify="isLeader ? 'center' : 'start'">
      <t-col :span="3">
        <t-card class="stat-card" hover-shadow>
          <div class="stat-value">{{ sopStore.sopList.length }}</div>
          <div class="stat-label">SOP文档总数</div>
        </t-card>
      </t-col>
      <t-col :span="3">
        <t-card class="stat-card" hover-shadow>
          <div class="stat-value">{{ approvedSOPCount }}</div>
          <div class="stat-label">已通过审批</div>
        </t-card>
      </t-col>
      <t-col v-if="!isLeader && !isHRBP" :span="3">
        <t-card class="stat-card" hover-shadow>
          <div class="stat-value">{{ discussionStore.discussions.length }}</div>
          <div class="stat-label">讨论话题数</div>
        </t-card>
      </t-col>
      <t-col v-if="!isLeader" :span="3">
        <t-card class="stat-card" hover-shadow>
          <div class="stat-value">{{ surveySubmissionCount }}</div>
          <div class="stat-label">问卷反馈数</div>
        </t-card>
      </t-col>
    </t-row>

    <!-- 快捷入口 -->
    <t-row :gutter="16">
      <t-col :span="isLeader ? 12 : 8">
        <t-card title="📋 待处理事项" class="section-card" hover-shadow>
          <div v-if="todoList.length === 0" class="empty-state">
            <div class="icon">✅</div>
            <p>暂无待处理事项</p>
          </div>
          <div v-else class="todo-list">
            <div v-for="item in todoList" :key="item.id" class="todo-item" @click="handleTodoClick(item)">
              <t-tag :theme="item.tagTheme" size="small">{{ item.tag }}</t-tag>
              <span class="todo-text">{{ item.text }}</span>
              <t-icon name="chevron-right" size="16px" />
            </div>
          </div>
        </t-card>
      </t-col>
      <t-col v-if="!isLeader" :span="4">
        <t-card title="⚡ 快捷操作" class="section-card" hover-shadow>
          <div class="quick-actions">
            <t-button v-if="isMentor" block theme="primary" variant="outline" @click="$router.push('/sop')">
              <t-icon name="add" /> 上传SOP文档
            </t-button>
            <t-button v-if="!isLeader" block theme="default" variant="outline" style="margin-top: 12px" @click="$router.push('/discussion')">
              <t-icon name="chat" /> 进入讨论区
            </t-button>
            <t-button v-if="isIntern" block theme="default" variant="outline" style="margin-top: 12px" @click="$router.push('/survey')">
              <t-icon name="edit" /> 填写本周问卷
            </t-button>
            <t-button v-if="isHRBP" block theme="warning" variant="outline" style="margin-top: 12px" @click="$router.push('/hrbp')">
              <t-icon name="chart-bubble" /> HRBP管理端
            </t-button>
          </div>
        </t-card>
      </t-col>
    </t-row>

    <!-- 最新动态 -->
    <t-row :gutter="16">
      <t-col :span="isLeader ? 12 : 6">
        <t-card title="📝 最新SOP动态" class="section-card" hover-shadow>
          <div class="activity-list">
            <div v-for="sop in recentSOPs" :key="sop.id" class="activity-item">
              <div class="activity-title">{{ sop.title }}</div>
              <div class="activity-meta">
                <t-tag :theme="statusTheme(sop.status)" size="small">{{ statusText(sop.status) }}</t-tag>
                <span class="time">{{ sop.createdAt }}</span>
              </div>
            </div>
          </div>
        </t-card>
      </t-col>
      <t-col v-if="!isLeader" :span="6">
        <t-card title="💬 最新讨论" class="section-card" hover-shadow>
          <div class="activity-list">
            <div v-for="d in recentDiscussions" :key="d.id" class="activity-item">
              <div class="activity-title">{{ d.title }}</div>
              <div class="activity-meta">
                <span>{{ d.author }}</span>
                <span class="dot">·</span>
                <span>{{ d.replies.length }}条回复</span>
                <span class="time">{{ d.createdAt }}</span>
              </div>
            </div>
          </div>
        </t-card>
      </t-col>
    </t-row>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore, useSOPStore, useDiscussionStore, useSurveyStore } from '@/store'

const router = useRouter()
const userStore = useUserStore()
const sopStore = useSOPStore()
const discussionStore = useDiscussionStore()
const surveyStore = useSurveyStore()

const isMentor = computed(() => userStore.currentUser.role === 'mentor')
const isIntern = computed(() => userStore.currentUser.role === 'intern')
const isLeader = computed(() => userStore.currentUser.role === 'leader')
const isHRBP = computed(() => userStore.currentUser.role === 'hrbp')

const approvedSOPCount = computed(() => sopStore.sopList.filter(s => s.status === 'approved').length)
const surveySubmissionCount = computed(() => surveyStore.getSubmissionsByHRBP().length)

const roleGreeting = computed(() => {
  const map = {
    mentor: '今天有新的带教任务等着你，加油！',
    intern: '新的一天，继续成长！查看你的学习SOP和讨论区吧。',
    leader: '请关注待审批的SOP文档和团队反馈。',
    hrbp: '及时跟进实习生的成长状态和反馈情况。'
  }
  return map[userStore.currentUser.role] || ''
})

const todoList = computed(() => {
  const list = []
  const role = userStore.currentUser?.role
  console.log('[Dashboard todoList] role:', role, 'isLeader:', isLeader.value, 'isHRBP:', isHRBP.value, 'isIntern:', isIntern.value)

  if (role === 'leader') {
    sopStore.sopList.filter(s => s.status === 'pending_review').forEach(s => {
      list.push({ id: s.id, tag: '待审批', tagTheme: 'warning', text: `SOP: ${s.title}`, route: '/sop' })
    })
  } else if (role === 'hrbp') {
    sopStore.sopList.filter(s => s.status === 'pending_review').forEach(s => {
      list.push({ id: s.id, tag: '待审批', tagTheme: 'warning', text: `SOP: ${s.title}`, route: '/sop' })
    })
    const unreviewed = surveyStore.getSubmissionsByHRBP().filter(s => !s.hrbpReviewed)
    unreviewed.forEach(s => {
      list.push({ id: s.id, tag: '待查阅', tagTheme: 'primary', text: `${s.internName}的问卷反馈`, route: '/hrbp' })
    })
  } else if (role === 'intern') {
    list.push({ id: 'survey-todo', tag: '待填写', tagTheme: 'danger', text: '第1周实习适应情况反馈', route: '/survey' })
  } else if (role === 'mentor') {
    // Mentor 暂无待处理事项
  }
  return list
})

const recentSOPs = computed(() => sopStore.sopList.slice(0, 5))
const recentDiscussions = computed(() => discussionStore.discussions.slice(0, 5))

const statusTheme = (status) => {
  return { draft: 'default', pending_review: 'warning', approved: 'success', rejected: 'danger' }[status] || 'default'
}

const statusText = (status) => {
  return { draft: '草稿', pending_review: '待审批', approved: '已通过', rejected: '已驳回' }[status] || status
}

const handleTodoClick = (item) => {
  router.push(item.route)
}
</script>

<style scoped>
.dashboard-header {
  margin-bottom: 24px;
}

.dashboard-header h2 {
  font-size: 22px;
  color: #1d2129;
}

.subtitle {
  color: #86909c;
  margin-top: 4px;
}

.stat-row {
  margin-bottom: 16px;
}

.todo-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.todo-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  background: #fafafa;
  border-radius: 6px;
  cursor: pointer;
  transition: background 0.2s;
}

.todo-item:hover {
  background: #f0f5ff;
}

.todo-text {
  flex: 1;
  font-size: 14px;
  color: #1d2129;
}

.quick-actions {
  padding: 4px 0;
}

.activity-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.activity-item {
  padding: 10px 0;
  border-bottom: 1px solid #f0f0f0;
}

.activity-item:last-child {
  border-bottom: none;
}

.activity-title {
  font-size: 14px;
  color: #1d2129;
  margin-bottom: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.activity-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #86909c;
}

.dot {
  color: #c9cdd4;
}

.time {
  margin-left: auto;
}
</style>
