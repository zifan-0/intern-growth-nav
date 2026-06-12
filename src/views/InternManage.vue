<template>
  <div class="page-container">
    <div class="page-header">
      <h2>👥 管理实习生</h2>
      <p class="subtitle">{{ isHRBP ? '查看和管理所有实习生' : '添加、查看和管理你带的实习生' }}</p>
    </div>

    <!-- 统计 -->
    <t-row :gutter="16" style="margin-bottom: 16px">
      <t-col :span="3">
        <t-card class="stat-card" hover-shadow>
          <div class="stat-value">{{ activeInterns.length }}</div>
          <div class="stat-label">在岗实习生</div>
        </t-card>
      </t-col>
      <t-col :span="3">
        <t-card class="stat-card" hover-shadow>
          <div class="stat-value">{{ graduatedInterns.length }}</div>
          <div class="stat-label">已转正/离岗</div>
        </t-card>
      </t-col>
    </t-row>

    <!-- 操作栏 -->
    <t-card class="section-card" header-bordered>
      <template #header>
        <div class="card-header-row">
          <span>📋 实习生列表</span>
          <t-button theme="primary" @click="openAddDialog">
            <template #icon><t-icon name="add" /></template>
            添加实习生
          </t-button>
        </div>
      </template>

      <t-table :data="filteredInterns" :columns="tableColumns" row-key="id" hover stripe>
        <template #mentorName="{ row }">
          <span>{{ row.mentorName || '-' }}</span>
        </template>
        <template #status="{ row }">
          <t-tag :theme="row.status === 'active' ? 'success' : 'default'" size="small">
            {{ row.status === 'active' ? '在岗' : '已转正' }}
          </t-tag>
        </template>
        <template #actions="{ row }">
          <t-space>
            <t-button
              v-if="row.status === 'active'"
              theme="success"
              variant="text"
              size="small"
              @click="handleGraduate(row)"
            >
              转正
            </t-button>
            <t-popconfirm content="确定要移除该实习生吗？" @confirm="handleRemove(row.id)">
              <t-button theme="danger" variant="text" size="small">移除</t-button>
            </t-popconfirm>
          </t-space>
        </template>
      </t-table>
    </t-card>

    <!-- 添加/编辑实习生弹窗 -->
    <t-dialog v-model:visible="showAddDialog" header="添加实习生" width="520px" @confirm="handleAdd" @close="resetForm">
      <t-form ref="formRef" :data="formData" :rules="formRules" label-width="80px">
        <t-form-item label="姓名" name="name">
          <t-input v-model="formData.name" placeholder="请输入实习生姓名" />
        </t-form-item>
        <t-form-item label="岗位" name="position">
          <t-input v-model="formData.position" placeholder="如：前端开发" />
        </t-form-item>
        <t-form-item label="部门" name="department">
          <t-input v-model="formData.department" placeholder="如：研发部" />
        </t-form-item>
        <t-form-item v-if="isHRBP" label="带教导师" name="mentorId">
          <t-select v-model="formData.mentorId" placeholder="请选择带教导师" :options="mentorOptions" />
        </t-form-item>
        <t-form-item label="预计转正" name="graduationDate">
          <t-date-picker v-model="formData.graduationDate" placeholder="选择预计转正日期" style="width: 100%" />
        </t-form-item>
      </t-form>
    </t-dialog>
  </div>
</template>

<script setup>
import { ref, computed, reactive } from 'vue'
import { useUserStore, useInternManageStore } from '@/store'
import { MessagePlugin } from 'tdesign-vue-next'

const userStore = useUserStore()
const internStore = useInternManageStore()

const isHRBP = computed(() => userStore.currentUser?.role === 'hrbp')
const showAddDialog = ref(false)
const formRef = ref(null)

const formData = reactive({
  name: '',
  position: '',
  department: '',
  mentorId: '',
  graduationDate: ''
})

// HRBP 可选的 mentor 列表
const mentorOptions = computed(() => [
  { label: '张导师', value: 'u001' },
  { label: '刘产品', value: 'u005' },
  { label: '陈销售', value: 'u006' }
])

const formRules = computed(() => {
  const rules = { name: [{ required: true, message: '请输入姓名' }] }
  if (isHRBP.value) {
    rules.mentorId = [{ required: true, message: '请选择带教导师' }]
  }
  return rules
})

// Mentor 视图：无岗位/部门列
const mentorColumns = [
  { colKey: 'name', title: '姓名', width: 100 },
  { colKey: 'joinDate', title: '入职日期', width: 120 },
  { colKey: 'graduationDate', title: '预计转正', width: 120 },
  { colKey: 'status', title: '状态', width: 80 },
  { colKey: 'actions', title: '操作', width: 140 }
]

// HRBP 视图：有岗位/部门/导师列
const hrbpColumns = [
  { colKey: 'name', title: '姓名', width: 100 },
  { colKey: 'position', title: '岗位', width: 120 },
  { colKey: 'department', title: '部门', width: 100 },
  { colKey: 'mentorName', title: '带教导师', width: 100 },
  { colKey: 'joinDate', title: '入职日期', width: 120 },
  { colKey: 'graduationDate', title: '预计转正', width: 120 },
  { colKey: 'status', title: '状态', width: 80 },
  { colKey: 'actions', title: '操作', width: 100 }
]

const tableColumns = computed(() => isHRBP.value ? hrbpColumns : mentorColumns)

const activeInterns = computed(() => {
  if (isHRBP.value) {
    return internStore.interns.filter(i => i.status === 'active')
  }
  return internStore.getInternsByMentor(userStore.currentUser.id).filter(i => i.status === 'active')
})

const graduatedInterns = computed(() => {
  if (isHRBP.value) {
    return internStore.interns.filter(i => i.status === 'graduated')
  }
  return internStore.getInternsByMentor(userStore.currentUser.id).filter(i => i.status === 'graduated')
})

const filteredInterns = computed(() => {
  if (isHRBP.value) {
    return internStore.interns
  }
  return internStore.getInternsByMentor(userStore.currentUser.id)
})

const openAddDialog = () => {
  if (isHRBP.value) {
    formData.mentorId = ''
  }
  showAddDialog.value = true
}

const handleAdd = () => {
  const mentorName = isHRBP.value
    ? mentorOptions.value.find(m => m.value === formData.mentorId)?.label || ''
    : userStore.currentUser.name

  const mentorId = isHRBP.value
    ? formData.mentorId
    : userStore.currentUser.id

  internStore.addIntern({
    name: formData.name,
    position: formData.position,
    department: formData.department,
    mentorId,
    mentorName,
    graduationDate: formData.graduationDate || ''
  })
  MessagePlugin.success(`已添加实习生：${formData.name}`)
  showAddDialog.value = false
  resetForm()
}

const handleGraduate = (intern) => {
  internStore.graduateIntern(intern.id)
  MessagePlugin.success(`${intern.name} 已转正`)
}

const handleRemove = (id) => {
  internStore.removeIntern(id)
  MessagePlugin.success('已移除')
}

const resetForm = () => {
  formData.name = ''
  formData.position = ''
  formData.department = ''
  formData.mentorId = ''
  formData.graduationDate = ''
}
</script>

<style scoped>
.page-container {
  padding: 24px;
}

.page-header {
  margin-bottom: 24px;
}

.page-header h2 {
  font-size: 22px;
  color: #1d2129;
}

.subtitle {
  color: #86909c;
  margin-top: 4px;
}

.stat-card {
  text-align: center;
  padding: 8px 0;
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: #0052d9;
}

.stat-label {
  font-size: 13px;
  color: #86909c;
  margin-top: 4px;
}

.section-card {
  margin-bottom: 16px;
}

.card-header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}
</style>
