<template>
  <div class="page-container">
    <div class="page-header">
      <h2>📊 问卷反馈系统</h2>
      <p class="subtitle">1-2周整体反馈，帮助带教和HRBP及时了解实习生适岗状态</p>
    </div>

    <!-- 带教视角：查看自己实习生的反馈 -->
    <template v-if="isMentor">
      <t-card title="📋 我的实习生反馈" class="section-card">
        <t-alert theme="info" message="以下反馈仅你和HRBP可见，不会公开" style="margin-bottom: 16px" />
        <div v-if="myInternSubmissions.length === 0" class="empty-state">
          <div class="icon">📭</div>
          <p>暂无实习生提交反馈</p>
        </div>
        <div v-else class="submission-list">
          <t-card
            v-for="sub in myInternSubmissions"
            :key="sub.id"
            class="submission-card"
            hover-shadow
            :class="{ 'new-feedback': isNewSubmission(sub) }"
          >
            <div class="submission-header">
              <h4>{{ sub.internName }} · {{ sub.position }}</h4>
              <t-tag v-if="isNewSubmission(sub)" size="small" theme="warning" variant="light">🔔 新反馈</t-tag>
              <t-tag v-else size="small" theme="primary">已提交</t-tag>
            </div>
            <div class="submission-meta">提交时间：{{ sub.submittedAt }}</div>
            <div class="submission-answers">
              <div v-for="(answer, key) in sub.answers" :key="key" class="answer-item">
                <div class="answer-label">{{ getQuestionLabel(key) }}</div>
                <div class="answer-value">{{ answer }}</div>
              </div>
            </div>
          </t-card>
        </div>
      </t-card>
    </template>

    <!-- 实习生视角：填写问卷 -->
    <template v-if="isIntern">
      <t-card title="✏️ 填写问卷反馈" class="section-card">
        <t-alert theme="warning" message="你的反馈将仅同步给带教导师和HRBP，不会公开" style="margin-bottom: 16px" />

        <div v-if="submitted" class="submit-success">
          <t-result theme="success" title="问卷已提交" description="你的反馈已同步给带教导师和HRBP，感谢你的坦诚反馈！">
            <template #extra>
              <t-button theme="primary" @click="submitted = false">再次填写</t-button>
            </template>
          </t-result>
        </div>

        <t-form v-else ref="surveyFormRef" :data="surveyForm" label-align="top" class="survey-form">
          <t-form-item
            v-for="q in currentSurvey?.questions"
            :key="q.id"
            :label="'* ' + q.text"
            :name="q.id"
            :rules="[{ required: true, message: '请完成本题' }]"
          >
            <t-radio-group v-if="q.type === 'radio'" v-model="surveyForm[q.id]">
              <t-radio v-for="opt in q.options" :key="opt" :value="opt">{{ opt }}</t-radio>
            </t-radio-group>
            <t-textarea
              v-else
              v-model="surveyForm[q.id]"
              placeholder="请详细描述你的想法..."
              :autosize="{ minRows: 3, maxRows: 8 }"
            />
          </t-form-item>
          <t-form-item>
            <t-button theme="primary" size="large" @click="handleSubmit">提交反馈</t-button>
          </t-form-item>
        </t-form>
      </t-card>

      <!-- 历史提交 -->
      <t-card title="📝 我的历史反馈" class="section-card">
        <div v-if="myHistory.length === 0" class="empty-state">
          <p>暂无历史反馈记录</p>
        </div>
        <t-timeline v-else>
          <t-timeline-item
            v-for="sub in myHistory"
            :key="sub.id"
            :label="sub.submittedAt"
          >
            <div class="timeline-content">
              <strong>已同步给：</strong>{{ sub.mentorName }}（带教导师）、HRBP
            </div>
          </t-timeline-item>
        </t-timeline>
      </t-card>
    </template>

    <!-- 领导视角 -->
    <template v-if="isLeader">
      <t-card title="📊 部门实习生反馈总览" class="section-card">
        <t-row :gutter="16" style="margin-bottom: 16px">
          <t-col :span="4">
            <t-card class="stat-card" hover-shadow>
              <div class="stat-value">{{ totalSubmissions }}</div>
              <div class="stat-label">已提交反馈</div>
            </t-card>
          </t-col>
          <t-col :span="4">
            <t-card class="stat-card" hover-shadow>
              <div class="stat-value">{{ adaptCount }}</div>
              <div class="stat-label">适应良好</div>
            </t-card>
          </t-col>
          <t-col :span="4">
            <t-card class="stat-card" hover-shadow>
              <div class="stat-value">{{ struggleCount }}</div>
              <div class="stat-label">需要关注</div>
            </t-card>
          </t-col>
        </t-row>

        <t-table
          :data="allSubmissions"
          :columns="leaderColumns"
          row-key="id"
          hover
          stripe
        >
          <template #adaptStatus="{ row }">
            <t-tag :theme="row.answers.q2 === '完全适应' || row.answers.q2 === '基本适应' ? 'success' : 'warning'">
              {{ row.answers.q2 }}
            </t-tag>
          </template>
          <template #detail="{ row }">
            <t-button theme="primary" variant="text" size="small" @click="viewSubmissionDetail(row)">查看详情</t-button>
          </template>
        </t-table>
      </t-card>
    </template>

    <!-- HRBP视角：全部实习生反馈总览 -->
    <template v-if="isHRBP">
      <t-row :gutter="16" style="margin-bottom: 16px">
        <t-col :span="4">
          <t-card class="stat-card" hover-shadow>
            <div class="stat-value">{{ totalSubmissions }}</div>
            <div class="stat-label">问卷反馈总数</div>
          </t-card>
        </t-col>
        <t-col :span="4">
          <t-card class="stat-card" hover-shadow>
            <div class="stat-value">{{ adaptCount }}</div>
            <div class="stat-label">适应良好</div>
          </t-card>
        </t-col>
        <t-col :span="4">
          <t-card class="stat-card" hover-shadow>
            <div class="stat-value risk-value">{{ struggleCount }}</div>
            <div class="stat-label">需要关注</div>
          </t-card>
        </t-col>
        <t-col :span="4">
          <t-card class="stat-card" hover-shadow>
            <div class="stat-value">{{ unreviewedCount }}</div>
            <div class="stat-label">待查阅</div>
          </t-card>
        </t-col>
      </t-row>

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

      <t-card title="📋 全部问卷反馈" class="section-card">
        <t-table :data="allSubmissions" :columns="hrbpColumns" row-key="id" hover stripe>
          <template #adaptStatus="{ row }">
            <t-tag :theme="getAdaptTheme(row.answers.q2)">{{ row.answers.q2 }}</t-tag>
          </template>
          <template #detail="{ row }">
            <t-button theme="primary" variant="text" size="small" @click="viewSubmissionDetail(row)">查看详情</t-button>
          </template>
        </t-table>
      </t-card>

      <!-- 反馈详情弹窗 -->
      <t-dialog v-model:visible="detailVisible" header="问卷反馈详情" width="650px" :footer="false">
        <div v-if="detailSubmission" class="feedback-detail">
          <t-descriptions :column="2" bordered>
            <t-descriptions-item label="实习生">{{ detailSubmission.internName }}</t-descriptions-item>
            <t-descriptions-item label="岗位">{{ detailSubmission.position }}</t-descriptions-item>
            <t-descriptions-item label="带教导师">{{ detailSubmission.mentorName }}</t-descriptions-item>
            <t-descriptions-item label="提交时间">{{ detailSubmission.submittedAt }}</t-descriptions-item>
            <t-descriptions-item label="适应情况" :span="2">
              <t-tag :theme="getAdaptTheme(detailSubmission.answers.q2)">{{ detailSubmission.answers.q2 }}</t-tag>
            </t-descriptions-item>
          </t-descriptions>
          <div class="detail-answers">
            <div v-for="(answer, key) in detailSubmission.answers" :key="key" class="detail-answer-item">
              <div class="detail-question">Q: {{ getQuestionLabel(key) }}</div>
              <div class="detail-answer">{{ answer }}</div>
            </div>
          </div>
        </div>
      </t-dialog>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, reactive } from 'vue'
import { MessagePlugin } from 'tdesign-vue-next'
import { useUserStore, useSurveyStore } from '@/store'

const userStore = useUserStore()
const surveyStore = useSurveyStore()

const isMentor = computed(() => userStore.currentUser.role === 'mentor')
const isIntern = computed(() => userStore.currentUser.role === 'intern')
const isLeader = computed(() => userStore.currentUser.role === 'leader')
const isHRBP = computed(() => userStore.currentUser.role === 'hrbp')

const submitted = ref(false)
const surveyForm = reactive({})
const detailVisible = ref(false)
const detailSubmission = ref(null)

const currentSurvey = computed(() => surveyStore.surveys[0])

const myInternSubmissions = computed(() => {
  return surveyStore.getSubmissionsByMentor(userStore.currentUser.id)
})

const allSubmissions = computed(() => surveyStore.getSubmissionsByHRBP())

const totalSubmissions = computed(() => allSubmissions.value.length)

const adaptCount = computed(() => {
  return allSubmissions.value.filter(s =>
    s.answers.q2 === '完全适应' || s.answers.q2 === '基本适应'
  ).length
})

const struggleCount = computed(() => {
  return allSubmissions.value.filter(s =>
    s.answers.q2 === '有些吃力' || s.answers.q2 === '很不适应'
  ).length
})

const unreviewedCount = computed(() => {
  return allSubmissions.value.filter(s => !s.hrbpReviewed).length
})

const needAttentionList = computed(() => {
  return allSubmissions.value.filter(s =>
    s.answers.q2 === '有些吃力' || s.answers.q2 === '很不适应'
  )
})

const myHistory = computed(() => {
  return allSubmissions.value.filter(s => s.internId === userStore.currentUser.id)
})

const leaderColumns = [
  { colKey: 'internName', title: '实习生', width: 100 },
  { colKey: 'position', title: '岗位', width: 100 },
  { colKey: 'mentorName', title: '带教导师', width: 100 },
  { colKey: 'adaptStatus', title: '适应情况', width: 120 },
  { colKey: 'submittedAt', title: '提交时间', width: 120 },
  { colKey: 'detail', title: '操作', width: 100 }
]

const hrbpColumns = [
  { colKey: 'internName', title: '实习生', width: 100 },
  { colKey: 'position', title: '岗位', width: 100 },
  { colKey: 'mentorName', title: '带教导师', width: 100 },
  { colKey: 'adaptStatus', title: '适应情况', width: 120 },
  { colKey: 'submittedAt', title: '提交时间', width: 120 },
  { colKey: 'detail', title: '操作', width: 100 }
]

const questionLabelMap = {
  q1: '遇到的最大困难',
  q2: '工作节奏适应情况',
  q3: '想挑战的新内容',
  q4: '对带教导师的建议',
  q5: '本周学到的新技能'
}

const getQuestionLabel = (key) => questionLabelMap[key] || key

// 判断是否为新反馈（今天提交的视为新）
const isNewSubmission = (sub) => {
  return sub.submittedAt === new Date().toISOString().split('T')[0]
}

const handleSubmit = () => {
  if (!currentSurvey.value) {
    MessagePlugin.error('未找到当前问卷')
    return
  }

  const questions = currentSurvey.value.questions
  const allAnswered = questions.every(q => surveyForm[q.id])
  if (!allAnswered) {
    MessagePlugin.warning('请完成所有问题后再提交')
    return
  }

  surveyStore.submitAnswer(currentSurvey.value.id, {
    internId: userStore.currentUser.id,
    internName: userStore.currentUser.name,
    mentorId: 'u001',
    mentorName: '张导师',
    position: userStore.currentUser.position,
    department: userStore.currentUser.department,
    answers: { ...surveyForm }
  })

  MessagePlugin.success('反馈已提交！已同步给带教导师和HRBP')
  submitted.value = true

  // 清空表单
  Object.keys(surveyForm).forEach(k => delete surveyForm[k])
}

const viewSubmissionDetail = (row) => {
  detailSubmission.value = row
  detailVisible.value = true
}

const getAdaptTheme = (status) => {
  if (status === '完全适应') return 'success'
  if (status === '基本适应') return 'primary'
  if (status === '有些吃力') return 'warning'
  return 'danger'
}
</script>

<style scoped>
.page-container {
  padding: 24px;
  min-height: calc(100vh - 56px);
}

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

.submission-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.submission-card {
  padding: 0;
}

.submission-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 4px;
}

.submission-header h4 {
  font-size: 15px;
  color: #1d2129;
}

.submission-meta {
  font-size: 12px;
  color: #86909c;
  margin-bottom: 12px;
}

.answer-item {
  margin-bottom: 10px;
  padding: 8px 12px;
  background: #f5f7fa;
  border-radius: 6px;
}

.answer-label {
  font-size: 12px;
  color: #86909c;
  margin-bottom: 4px;
}

.answer-value {
  font-size: 14px;
  color: #1d2129;
  line-height: 1.6;
}

.submit-success {
  padding: 40px 0;
}

.timeline-content {
  font-size: 14px;
  color: #1d2129;
}

.survey-form {
  margin-bottom: 24px;
}

.new-feedback {
  border-left: 4px solid #e37329;
  background: #fff8f3;
}

/* HRBP视图样式 */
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
