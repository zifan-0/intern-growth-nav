<template>
  <!-- 登录页面：独立布局，不用router-view避免组件复用冲突 -->
  <Login v-if="!userStore.isLoggedIn" />

  <!-- 主系统布局 -->
  <t-layout v-else class="app-layout">
    <!-- 顶部导航 -->
    <t-header class="app-header">
      <div class="header-left">
        <div class="logo">
          <span class="logo-icon">🌱</span>
          <span class="logo-text">业务部实习生成长导航</span>
        </div>
      </div>
      <div class="header-right">
        <t-tag theme="primary" variant="light" class="user-tag">
          <template #icon><t-icon name="user" /></template>
          {{ userStore.currentUser?.name }}
        </t-tag>

        <!-- 通知铃铛 -->
        <t-popover :visible.sync="notifVisible" placement="bottom-right" trigger="click" :overlay-style="{ width: '360px' }">
          <template #content>
            <div class="notification-panel">
              <div class="notif-header">
                <h4>消息通知</h4>
                <t-button theme="default" variant="text" size="small" @click="handleMarkAllRead" v-if="myNotifUnread > 0">全部已读</t-button>
              </div>
              <div v-if="myNotifications.length === 0" class="notif-empty">
                <p>暂无通知</p>
              </div>
              <div v-else class="notif-list">
                <div
                  v-for="item in myNotifications"
                  :key="item.id"
                  class="notif-item"
                  :class="{ unread: !item.read }"
                  @click="handleNotifClick(item)"
                >
                  <div class="notif-title">{{ item.title }}</div>
                  <div class="notif-content">{{ item.content }}</div>
                  <div class="notif-footer">
                    <span class="notif-time">{{ item.createdAt }}</span>
                    <t-tag v-if="!item.read" theme="primary" size="small" variant="light-dot">未读</t-tag>
                    <t-tag v-else theme="default" size="small" variant="light-dot">已读</t-tag>
                  </div>
                </div>
              </div>
            </div>
          </template>
          <t-badge :count="myNotifUnread" :offset="[-4, 4]">
            <t-button theme="default" variant="text" shape="square">
              <t-icon name="notification" size="20px" />
            </t-button>
          </t-badge>
        </t-popover>

        <t-button theme="default" variant="text" @click="handleLogout">
          <t-icon name="poweroff" size="18px" />
        </t-button>
      </div>
    </t-header>

    <t-layout class="app-body">
      <!-- 侧边导航 -->
      <t-aside class="app-aside">
        <t-menu
          :value="activeMenu"
          :default-expanded="['main']"
          @change="handleMenuChange"
        >
          <t-menu-item value="dashboard">
            <template #icon><t-icon name="home" /></template>
            首页概览
          </t-menu-item>
          <t-menu-item v-if="isMentor || isHRBP" value="intern-manage">
            <template #icon><t-icon name="user-list" /></template>
            管理实习生
          </t-menu-item>
          <t-menu-item value="sop">
            <template #icon><t-icon name="file-paste" /></template>
            带教经验总结
          </t-menu-item>
          <t-menu-item v-if="isIntern" value="discussion">
            <template #icon><t-icon name="chat" /></template>
            实习生讨论区
          </t-menu-item>
          <t-menu-item v-if="isIntern || isMentor" value="survey">
            <template #icon><t-icon name="edit" /></template>
            问卷反馈系统
          </t-menu-item>
          <t-menu-item v-if="isHRBP" value="hrbp">
            <template #icon><t-icon name="chart-bubble" /></template>
            HRBP管理端
          </t-menu-item>
        </t-menu>
      </t-aside>

      <!-- 主内容区 -->
      <t-content class="app-content">
        <router-view />
      </t-content>
    </t-layout>
  </t-layout>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore, useSOPStore, useSurveyStore, useNotificationStore } from '@/store'
import Login from '@/views/Login.vue'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()
const sopStore = useSOPStore()
const surveyStore = useSurveyStore()
const notifyStore = useNotificationStore()

const activeMenu = ref('dashboard')
const notifVisible = ref(false)

const isHRBP = computed(() => userStore.currentUser?.role === 'hrbp')
const isIntern = computed(() => userStore.currentUser?.role === 'intern')
const isMentor = computed(() => userStore.currentUser?.role === 'mentor')

// 当前用户的通知（按 targetId 或 targetRole 匹配）
const myNotifications = computed(() => {
  return notifyStore.notifications.filter(n =>
    n.targetId === userStore.currentUser?.id || n.targetRole === userStore.currentUser?.role
  )
})

// 未读数（仅当前用户相关的）
const myNotifUnread = computed(() => {
  return myNotifications.value.filter(n => !n.read).length
})

watch(() => route.path, (path) => {
  const name = path.split('/')[1] || 'dashboard'
  activeMenu.value = name
}, { immediate: true })

const handleMenuChange = (value) => {
  router.push('/' + value)
}

const handleNotifClick = (item) => {
  notifyStore.markAsRead(item.id)
  notifVisible.value = false
  if (item.link) {
    router.push(item.link)
  }
}

const handleMarkAllRead = () => {
  notifyStore.markAllAsRead()
}

const handleLogout = () => {
  userStore.logout()
  router.push('/login')
}
</script>

<style scoped>
.app-layout {
  height: 100vh;
}

.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  height: 56px;
  background: #fff;
  border-bottom: 1px solid #e7e7e7;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
}

.header-left .logo {
  display: flex;
  align-items: center;
  gap: 8px;
}

.logo-icon {
  font-size: 24px;
}

.logo-text {
  font-size: 16px;
  font-weight: 600;
  color: #1d2129;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-tag {
  font-size: 13px;
}

.app-body {
  height: calc(100vh - 56px);
}

.app-aside {
  width: 220px;
  background: #fff;
  border-right: 1px solid #e7e7e7;
}

.app-content {
  padding: 0;
  overflow-y: auto;
  background: #f5f7fa;
}

/* 通知面板 */
.notification-panel {
  max-height: 400px;
  display: flex;
  flex-direction: column;
}

.notif-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--td-component-stroke, #e7e7e7);
  margin-bottom: 8px;
}

.notif-header h4 {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
}

.notif-empty {
  text-align: center;
  padding: 32px 0;
  color: #86909c;
}

.notif-list {
  overflow-y: auto;
}

.notif-item {
  padding: 12px 8px;
  border-radius: 6px;
  cursor: pointer;
  transition: background 0.2s;
  border-bottom: 1px solid #f3f3f3;
}

.notif-item:hover {
  background: #f5f8ff;
}

.notif-item.unread {
  background: rgba(0, 82, 217, 0.04);
  border-left: 3px solid #0052d9;
  padding-left: 5px;
}

.notif-title {
  font-size: 14px;
  font-weight: 600;
  color: #1d2129;
  margin-bottom: 4px;
}

.notif-content {
  font-size: 13px;
  color: #86909c;
  line-height: 1.5;
  margin-bottom: 6px;
}

.notif-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.notif-time {
  font-size: 12px;
  color: #c9cdd4;
}
</style>
