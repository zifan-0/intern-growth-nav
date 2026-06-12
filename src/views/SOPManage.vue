<template>
  <div class="page-container">
    <div class="page-header">
      <h2>📋 带教业务经验总结（SOP管理）</h2>
      <p class="subtitle">同岗位带教共创标准化流程，经部门领导与HRBP审核后精准发放给对应岗位实习生</p>
      <t-space v-if="isMentor">
        <t-button theme="primary" @click="showCreateDialog = true">
          <t-icon name="add" /> 上传SOP文档
        </t-button>
      </t-space>
    </div>

    <!-- 筛选栏 -->
    <t-card class="section-card filter-card">
      <t-row :gutter="16" align="middle">
        <t-col :span="4">
          <t-select v-model="filterPosition" placeholder="筛选岗位" clearable :options="positionOptions" />
        </t-col>
        <t-col :span="4">
          <t-select v-model="filterStatus" placeholder="筛选状态" clearable :options="statusOptions" />
        </t-col>
        <t-col :span="4">
          <t-button theme="default" variant="outline" @click="resetFilter">重置筛选</t-button>
        </t-col>
      </t-row>
    </t-card>

    <!-- SOP列表 -->
    <t-card class="section-card">
      <t-table
        :data="filteredSOPList"
        :columns="columns"
        row-key="id"
        hover
        stripe
        :pagination="pagination"
        @page-change="handlePageChange"
      >
        <template #status="{ row }">
          <t-tag :theme="statusTagTheme(row.status)" size="small">
            {{ statusText(row.status) }}
          </t-tag>
        </template>
        <template #operation="{ row }">
          <t-space>
            <t-button theme="primary" variant="text" size="small" @click="viewSOP(row)">查看</t-button>
            <template v-if="isMentor && row.status === 'draft' && row.authorId === userStore.currentUser.id">
              <t-button theme="warning" variant="text" size="small" @click="submitForReview(row)">提交审批</t-button>
            </template>
            <template v-if="(isLeader || isHRBP) && row.status === 'pending_review'">
              <t-button theme="success" variant="text" size="small" @click="approveSOP(row)">通过</t-button>
              <t-button theme="danger" variant="text" size="small" @click="rejectSOP(row)">驳回</t-button>
            </template>
          </t-space>
        </template>
      </t-table>
    </t-card>

    <!-- 查看SOP弹窗 -->
    <t-dialog
      v-model:visible="viewDialogVisible"
      header="SOP文档详情"
      width="800px"
      :footer="false"
    >
      <div v-if="currentSOP" class="sop-detail">
        <div class="sop-meta">
          <t-descriptions :column="2" bordered>
            <t-descriptions-item label="文档标题">{{ currentSOP.title }}</t-descriptions-item>
            <t-descriptions-item label="作者">{{ currentSOP.author }}</t-descriptions-item>
            <t-descriptions-item label="岗位">{{ currentSOP.position }}</t-descriptions-item>
            <t-descriptions-item label="部门">{{ currentSOP.department }}</t-descriptions-item>
            <t-descriptions-item label="事业群">{{ currentSOP.businessGroup }}</t-descriptions-item>
            <t-descriptions-item label="状态">
              <t-tag :theme="statusTagTheme(currentSOP.status)">{{ statusText(currentSOP.status) }}</t-tag>
            </t-descriptions-item>
            <t-descriptions-item label="创建时间">{{ currentSOP.createdAt }}</t-descriptions-item>
            <t-descriptions-item label="审批人">{{ currentSOP.reviewer || '-' }}</t-descriptions-item>
          </t-descriptions>
        </div>
        <div class="sop-content">
          <h4>文档内容</h4>
          <pre class="content-text">{{ currentSOP.content }}</pre>
        </div>
        <!-- 审批操作 -->
        <div v-if="(isLeader || isHRBP) && currentSOP.status === 'pending_review'" class="sop-actions">
          <t-space>
            <t-button theme="success" @click="approveSOP(currentSOP); viewDialogVisible = false">✅ 审批通过</t-button>
            <t-button theme="danger" @click="rejectSOP(currentSOP); viewDialogVisible = false">❌ 驳回</t-button>
          </t-space>
        </div>
      </div>
    </t-dialog>

    <!-- 创建SOP弹窗 -->
    <t-dialog
      v-model:visible="showCreateDialog"
      header="上传新SOP文档"
      width="700px"
      :confirm-btn="{ content: '提交草稿', theme: 'primary' }"
      @confirm="handleCreateSOP"
    >
      <t-form ref="createFormRef" :data="createForm" :rules="createRules" label-width="100px">
        <t-form-item label="文档标题" name="title">
          <t-input v-model="createForm.title" placeholder="请输入SOP文档标题" />
        </t-form-item>
        <t-form-item label="目标岗位" name="position">
          <t-select v-model="createForm.position" placeholder="选择岗位" :options="positionOptions" />
        </t-form-item>
        <t-form-item label="文档内容" name="content">
          <t-textarea
            v-model="createForm.content"
            placeholder="请输入带教SOP内容，建议按阶段划分，包含明确的时间节点和学习目标"
            :autosize="{ minRows: 8, maxRows: 20 }"
          />
        </t-form-item>
      </t-form>
    </t-dialog>

    <!-- 实习生视角：查看已下发的SOP -->
    <t-card v-if="isIntern" title="📖 我的学习SOP" class="section-card">
      <div v-if="mySOPs.length === 0" class="empty-state">
        <div class="icon">📭</div>
        <p>暂未收到带教SOP，请耐心等待导师上传</p>
      </div>
      <div v-else class="my-sop-list">
        <t-card v-for="sop in mySOPs" :key="sop.id" class="sop-card-item" hover-shadow>
          <div class="sop-card-header">
            <h4>{{ sop.title }}</h4>
            <t-tag theme="success" size="small">已下发</t-tag>
          </div>
          <p class="sop-card-author">带教：{{ sop.author }} | 审批：{{ sop.reviewer }}</p>
          <t-button theme="primary" variant="text" @click="viewSOP(sop)">查看详情 →</t-button>
        </t-card>
      </div>
    </t-card>
  </div>
</template>

<script setup>
import { ref, computed, reactive } from 'vue'
import { MessagePlugin, DialogPlugin } from 'tdesign-vue-next'
import { useUserStore, useSOPStore } from '@/store'

const userStore = useUserStore()
const sopStore = useSOPStore()

const isMentor = computed(() => userStore.currentUser.role === 'mentor')
const isIntern = computed(() => userStore.currentUser.role === 'intern')
const isLeader = computed(() => userStore.currentUser.role === 'leader')
const isHRBP = computed(() => userStore.currentUser.role === 'hrbp')

const filterPosition = ref('')
const filterStatus = ref('')
const viewDialogVisible = ref(false)
const showCreateDialog = ref(false)
const currentSOP = ref(null)
const currentPage = ref(1)
const pageSize = ref(10)

const positionOptions = [
  { label: '前端开发', value: '前端开发' },
  { label: '产品经理', value: '产品经理' },
  { label: '销售代表', value: '销售代表' },
  { label: '后端开发', value: '后端开发' },
  { label: 'UI设计', value: 'UI设计' },
  { label: '测试工程师', value: '测试工程师' }
]

const statusOptions = [
  { label: '草稿', value: 'draft' },
  { label: '待审批', value: 'pending_review' },
  { label: '已通过', value: 'approved' },
  { label: '已驳回', value: 'rejected' }
]

const columns = [
  { colKey: 'title', title: '文档标题', width: 280, ellipsis: true },
  { colKey: 'author', title: '作者', width: 100 },
  { colKey: 'position', title: '岗位', width: 100 },
  { colKey: 'department', title: '部门', width: 100 },
  { colKey: 'status', title: '状态', width: 100 },
  { colKey: 'createdAt', title: '创建时间', width: 120 },
  { colKey: 'operation', title: '操作', width: 200, fixed: 'right' }
]

const createForm = reactive({
  title: '',
  position: '',
  content: ''
})

const createRules = {
  title: [{ required: true, message: '请输入文档标题' }],
  position: [{ required: true, message: '请选择目标岗位' }],
  content: [{ required: true, message: '请输入文档内容' }]
}

const filteredSOPList = computed(() => {
  let list = sopStore.sopList
  if (filterPosition.value) {
    list = list.filter(s => s.position === filterPosition.value)
  }
  if (filterStatus.value) {
    list = list.filter(s => s.status === filterStatus.value)
  }
  return list
})

const pagination = computed(() => ({
  current: currentPage.value,
  pageSize: pageSize.value,
  total: filteredSOPList.value.length
}))

// 实习生看到的已下发SOP
const mySOPs = computed(() => {
  if (!isIntern.value) return []
  return sopStore.getApprovedSOPByPosition(userStore.currentUser.position)
})

const statusTagTheme = (status) => {
  return { draft: 'default', pending_review: 'warning', approved: 'success', rejected: 'danger' }[status] || 'default'
}

const statusText = (status) => {
  return { draft: '草稿', pending_review: '待审批', approved: '已通过', rejected: '已驳回' }[status] || status
}

const viewSOP = (row) => {
  currentSOP.value = row
  viewDialogVisible.value = true
}

const submitForReview = (row) => {
  DialogPlugin.confirm({
    header: '确认提交审批',
    body: `确定将「${row.title}」提交给部门领导及HRBP审批吗？`,
    onConfirm: () => {
      sopStore.updateSOPStatus(row.id, 'pending_review')
      MessagePlugin.success('已提交审批，请等待部门领导及HRBP审核')
    }
  })
}

const approveSOP = (row) => {
  DialogPlugin.confirm({
    header: '确认审批通过',
    body: `确定通过「${row.title}」的审批吗？通过后该SOP将自动下发给${row.position}岗位的实习生。`,
    onConfirm: () => {
      sopStore.updateSOPStatus(row.id, 'approved')
      MessagePlugin.success('审批通过！SOP已精准下发给对应岗位实习生')
    }
  })
}

const rejectSOP = (row) => {
  DialogPlugin.confirm({
    header: '确认驳回',
    body: `确定驳回「${row.title}」吗？请填写驳回原因：`,
    onConfirm: () => {
      sopStore.updateSOPStatus(row.id, 'rejected')
      MessagePlugin.warning('已驳回该SOP，请通知带教修改后重新提交')
    }
  })
}

const handleCreateSOP = () => {
  if (!createForm.title || !createForm.position || !createForm.content) {
    MessagePlugin.warning('请填写完整信息')
    return
  }
  sopStore.addSOP({
    title: createForm.title,
    author: userStore.currentUser.name,
    authorId: userStore.currentUser.id,
    department: userStore.currentUser.department,
    position: createForm.position,
    businessGroup: userStore.currentUser.businessGroup,
    content: createForm.content,
    reviewer: '王总监',
    hrbpReviewer: '赵HR',
    status: 'draft',
    approvedAt: null,
    attachments: []
  })
  MessagePlugin.success('SOP文档已保存为草稿')
  showCreateDialog.value = false
  createForm.title = ''
  createForm.position = ''
  createForm.content = ''
}

const handlePageChange = (pageInfo) => {
  currentPage.value = pageInfo.current
}

const resetFilter = () => {
  filterPosition.value = ''
  filterStatus.value = ''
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
  margin: 4px 0 12px;
}

.filter-card {
  margin-bottom: 16px;
}

.sop-detail .sop-meta {
  margin-bottom: 20px;
}

.sop-content h4 {
  margin-bottom: 12px;
  color: #1d2129;
}

.content-text {
  background: #f5f7fa;
  padding: 16px;
  border-radius: 6px;
  font-size: 14px;
  line-height: 1.8;
  white-space: pre-wrap;
  max-height: 400px;
  overflow-y: auto;
}

.sop-actions {
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid #e7e7e7;
}

.my-sop-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.sop-card-item {
  padding: 0;
}

.sop-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 4px;
}

.sop-card-header h4 {
  font-size: 15px;
  color: #1d2129;
}

.sop-card-author {
  font-size: 13px;
  color: #86909c;
  margin: 4px 0 8px;
}
</style>
