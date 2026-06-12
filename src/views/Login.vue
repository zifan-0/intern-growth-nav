<template>
  <div class="login-wrapper">
    <div class="login-card">
      <div class="login-header">
        <div class="logo-icon">🌱</div>
        <h1 class="login-title">业务部实习生成长导航</h1>
        <p class="login-subtitle">选择你的角色进入系统</p>
      </div>

      <div class="role-grid">
        <div
          v-for="role in roleList"
          :key="role.value"
          class="role-card"
          :class="{ selected: selectedRole === role.value }"
          @click="selectedRole = role.value"
        >
          <div class="role-icon">{{ role.icon }}</div>
          <div class="role-name">{{ role.label }}</div>
          <div class="role-desc">{{ role.desc }}</div>
          <t-tag v-if="role.value === 'mentor'" theme="primary" size="small" variant="light">Mentor</t-tag>
          <t-tag v-if="role.value === 'intern'" theme="success" size="small" variant="light">校招实习生</t-tag>
          <t-tag v-if="role.value === 'leader'" theme="warning" size="small" variant="light">部门领导</t-tag>
          <t-tag v-if="role.value === 'hrbp'" theme="danger" size="small" variant="light">HRBP</t-tag>
          <div class="role-check" v-if="selectedRole === role.value">
            <t-icon name="check-circle-filled" size="24px" />
          </div>
        </div>
      </div>

      <t-button
        theme="primary"
        block
        size="large"
        :disabled="!selectedRole || isLogging"
        :loading="isLogging"
        @click="handleLogin"
        class="login-btn"
      >
        {{ isLogging ? '正在进入...' : '进入系统' }}
      </t-button>
    </div>

    <div class="login-footer">
      <span>校招实习生成长导航</span>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/store'
import { MessagePlugin } from 'tdesign-vue-next'

const router = useRouter()
const userStore = useUserStore()

const selectedRole = ref('')
const isLogging = ref(false)

const roleList = [
  { value: 'mentor', label: 'Mentor', desc: '上传SOP、查看实习生反馈', icon: '👨‍🏫' },
  { value: 'intern', label: 'Intern', desc: '查看SOP、填写问卷、参与讨论', icon: '🎓' },
  { value: 'leader', label: 'Leader', desc: '审批SOP、查看部门反馈概况', icon: '👔' },
  { value: 'hrbp', label: 'HRBP', desc: '审批SOP、全局反馈管理', icon: '💼' }
]

const handleLogin = () => {
  if (isLogging.value) return
  isLogging.value = true

  userStore.login(selectedRole.value)
  MessagePlugin.success(`欢迎登录，${userStore.currentUser.name}`)

  if (selectedRole.value === 'hrbp') {
    router.replace('/hrbp')
  } else {
    router.replace('/dashboard')
  }
}
</script>

<style scoped>
.login-wrapper {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 24px;
}

.login-card {
  background: #fff;
  border-radius: 16px;
  padding: 40px 48px;
  width: 100%;
  max-width: 640px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
}

.login-header {
  text-align: center;
  margin-bottom: 32px;
}

.logo-icon {
  font-size: 48px;
  margin-bottom: 12px;
}

.login-title {
  font-size: 22px;
  font-weight: 700;
  color: #1d2129;
  margin: 0 0 8px;
}

.login-subtitle {
  font-size: 14px;
  color: #86909c;
  margin: 0;
}

.role-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 28px;
}

.role-card {
  position: relative;
  border: 2px solid #e7e7e7;
  border-radius: 12px;
  padding: 20px 16px;
  text-align: center;
  cursor: pointer;
  transition: all 0.25s ease;
}

.role-card:hover {
  border-color: #b3c6ff;
  background: #f5f8ff;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.15);
}

.role-card.selected {
  border-color: #0052d9;
  background: #f2f6ff;
  box-shadow: 0 0 0 3px rgba(0, 82, 217, 0.1);
}

.role-icon {
  font-size: 36px;
  margin-bottom: 8px;
}

.role-name {
  font-size: 16px;
  font-weight: 600;
  color: #1d2129;
  margin-bottom: 4px;
}

.role-desc {
  font-size: 12px;
  color: #86909c;
  margin-bottom: 10px;
}

.role-check {
  position: absolute;
  top: 8px;
  right: 8px;
  color: #0052d9;
}

.login-btn {
  height: 48px;
  font-size: 16px;
  border-radius: 8px;
}

.login-footer {
  margin-top: 24px;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.8);
  text-align: center;
}

.login-footer .dot {
  margin: 0 8px;
}
</style>
