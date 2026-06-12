<template>
  <div class="page-container">
    <div class="page-header">
      <h2>💬 实习生讨论区</h2>
      <p class="subtitle">同岗位互助交流 + 全体实习生社区，让成长不再孤单</p>
    </div>

    <!-- 讨论区Tab切换 -->
    <t-tabs v-model="activeTab" class="discussion-tabs">
      <t-tab-panel value="position" label="🎯 同岗位讨论区" />
      <t-tab-panel value="general" label="🌍 全体实习生讨论区" />
      <t-tab-panel value="wordcloud" label="☁️ 讨论词云" />
    </t-tabs>

    <!-- 同岗位 / 全体讨论 -->
    <t-row v-if="activeTab !== 'wordcloud'" :gutter="16">
      <t-col :span="7">
        <t-card class="section-card">
          <div class="discuss-header">
            <t-input
              v-model="searchKeyword"
              placeholder="搜索讨论话题..."
              clearable
              style="width: 260px"
            >
              <template #prefix-icon><t-icon name="search" /></template>
            </t-input>
            <t-button theme="primary" @click="showNewDiscuss = true">
              <t-icon name="add" /> 发起新话题
            </t-button>
          </div>

          <div class="discuss-list">
            <div v-if="filteredDiscussions.length === 0" class="empty-state">
              <div class="icon">💭</div>
              <p>暂无讨论话题，快来发起第一个吧！</p>
            </div>
            <div
              v-for="discuss in filteredDiscussions"
              :key="discuss.id"
              class="discuss-card"
              @click="openDiscussDetail(discuss)"
            >
              <div class="discuss-card-top">
                <div class="discuss-tags">
                  <t-tag
                    v-for="tag in discuss.tags"
                    :key="tag"
                    size="small"
                    variant="light"
                    theme="primary"
                  >
                    {{ tag }}
                  </t-tag>
                </div>
                <span class="reply-count">{{ discuss.replies.length }} 回复</span>
              </div>
              <h4 class="discuss-title">{{ discuss.title }}</h4>
              <p class="discuss-preview">{{ discuss.content }}</p>
              <div class="discuss-meta">
                <span>{{ discuss.author }}</span>
                <span class="dot">·</span>
                <span>{{ discuss.createdAt }}</span>
                <span v-if="discuss.position" class="position-badge">{{ discuss.position }}</span>
              </div>
            </div>
          </div>
        </t-card>
      </t-col>

      <!-- 词云侧边 -->
      <t-col :span="5">
        <t-card title="☁️ 热点词云" class="section-card">
          <WordCloud :data="sideWordCloudData" height="320px" />
          <p class="wordcloud-hint">基于当前讨论内容生成，反映实习生最关注的核心问题</p>
        </t-card>
      </t-col>
    </t-row>

    <!-- 词云全屏页 -->
    <t-card v-if="activeTab === 'wordcloud'" class="section-card">
      <t-row :gutter="16">
        <t-col :span="6">
          <t-card title="🎯 同岗位讨论词云" header-bordered>
            <WordCloud :data="positionWordCloudData" height="380px" />
          </t-card>
        </t-col>
        <t-col :span="6">
          <t-card title="🌍 全体讨论词云" header-bordered>
            <WordCloud :data="generalWordCloudData" height="380px" />
          </t-card>
        </t-col>
      </t-row>
    </t-card>

    <!-- 发起新话题弹窗 -->
    <t-dialog
      v-model:visible="showNewDiscuss"
      header="发起新话题"
      width="600px"
      :confirm-btn="{ content: '发布话题', theme: 'primary' }"
      @confirm="handleCreateDiscussion"
    >
      <t-form ref="discussFormRef" :data="discussForm" :rules="discussRules" label-width="80px">
        <t-form-item label="话题类型" name="type">
          <t-radio-group v-model="discussForm.type">
            <t-radio value="position">同岗位讨论</t-radio>
            <t-radio value="general">全体讨论</t-radio>
          </t-radio-group>
        </t-form-item>
        <t-form-item label="话题标题" name="title">
          <t-input v-model="discussForm.title" placeholder="简明扼要地描述你的问题或话题" />
        </t-form-item>
        <t-form-item label="详细内容" name="content">
          <t-textarea
            v-model="discussForm.content"
            placeholder="详细描述你的问题，方便大家更好地帮助你"
            :autosize="{ minRows: 4, maxRows: 10 }"
          />
        </t-form-item>
        <t-form-item label="标签" name="tags">
          <t-tag-input v-model="discussForm.tags" placeholder="输入标签后按回车" clearable />
        </t-form-item>
      </t-form>
    </t-dialog>

    <!-- 讨论详情弹窗 -->
    <t-dialog
      v-model:visible="detailVisible"
      :header="detailDiscussion?.title"
      width="700px"
      :footer="false"
    >
      <div v-if="detailDiscussion" class="discuss-detail">
        <div class="detail-meta">
          <span>{{ detailDiscussion.author }}</span>
          <span class="dot">·</span>
          <span>{{ detailDiscussion.createdAt }}</span>
          <span v-if="detailDiscussion.position" class="position-badge">{{ detailDiscussion.position }}</span>
        </div>
        <p class="detail-content">{{ detailDiscussion.content }}</p>

        <div class="replies-section">
          <h4>回复 ({{ detailDiscussion.replies.length }})</h4>
          <div v-if="detailDiscussion.replies.length === 0" class="empty-state">
            <p>暂无回复，快来第一个回复吧</p>
          </div>
          <div v-for="reply in detailDiscussion.replies" :key="reply.id" class="reply-item">
            <div class="reply-author">{{ reply.author }}</div>
            <div class="reply-content">{{ reply.content }}</div>
            <div class="reply-time">{{ reply.createdAt }}</div>
          </div>
        </div>

        <div class="reply-input">
          <t-textarea
            v-model="replyContent"
            placeholder="写下你的回复..."
            :autosize="{ minRows: 3, maxRows: 6 }"
          />
          <t-button theme="primary" style="margin-top: 8px" @click="handleReply">
            发送回复
          </t-button>
        </div>
      </div>
    </t-dialog>
  </div>
</template>

<script setup>
import { ref, computed, reactive } from 'vue'
import { MessagePlugin } from 'tdesign-vue-next'
import { useUserStore, useDiscussionStore } from '@/store'
import WordCloud from '@/components/WordCloud.vue'

const userStore = useUserStore()
const discussionStore = useDiscussionStore()

const activeTab = ref('position')
const searchKeyword = ref('')
const showNewDiscuss = ref(false)
const detailVisible = ref(false)
const detailDiscussion = ref(null)
const replyContent = ref('')

const discussForm = reactive({
  type: 'position',
  title: '',
  content: '',
  tags: []
})

const discussRules = {
  title: [{ required: true, message: '请输入话题标题' }],
  content: [{ required: true, message: '请输入详细内容' }]
}

// 过滤讨论列表
const filteredDiscussions = computed(() => {
  let list = discussionStore.discussions

  // 按tab过滤类型
  if (activeTab.value === 'position') {
    list = list.filter(d => d.type === 'position' && d.position === userStore.currentUser.position)
  } else if (activeTab.value === 'general') {
    list = list.filter(d => d.type === 'general')
  }

  // 搜索过滤
  if (searchKeyword.value) {
    const kw = searchKeyword.value.toLowerCase()
    list = list.filter(d =>
      d.title.toLowerCase().includes(kw) ||
      d.content.toLowerCase().includes(kw) ||
      d.tags.some(t => t.toLowerCase().includes(kw))
    )
  }

  return list
})

// 侧边栏词云（当前tab的数据）
const sideWordCloudData = computed(() => {
  if (activeTab.value === 'position') {
    return discussionStore.generateWordCloudData('position', userStore.currentUser.position)
  }
  return discussionStore.generateWordCloudData('general')
})

const positionWordCloudData = computed(() => discussionStore.generateWordCloudData('position', userStore.currentUser.position))
const generalWordCloudData = computed(() => discussionStore.generateWordCloudData('general'))

const openDiscussDetail = (discuss) => {
  detailDiscussion.value = discuss
  detailVisible.value = true
}

const handleCreateDiscussion = () => {
  if (!discussForm.title || !discussForm.content) {
    MessagePlugin.warning('请填写完整信息')
    return
  }
  discussionStore.addDiscussion({
    type: discussForm.type,
    position: discussForm.type === 'position' ? userStore.currentUser.position : null,
    title: discussForm.title,
    content: discussForm.content,
    author: userStore.currentUser.name,
    authorRole: userStore.currentUser.role,
    tags: discussForm.tags
  })
  MessagePlugin.success('话题发布成功！')
  showNewDiscuss.value = false
  discussForm.title = ''
  discussForm.content = ''
  discussForm.tags = []
}

const handleReply = () => {
  if (!replyContent.value.trim()) {
    MessagePlugin.warning('请输入回复内容')
    return
  }
  discussionStore.addReply(detailDiscussion.value.id, {
    author: userStore.currentUser.name,
    content: replyContent.value
  })
  MessagePlugin.success('回复成功！')
  replyContent.value = ''
}
</script>

<style scoped>
.page-header {
  margin-bottom: 16px;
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

.discussion-tabs {
  margin-bottom: 16px;
}

.discuss-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.discuss-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: 600px;
  overflow-y: auto;
}

.discuss-card {
  padding: 14px 16px;
  border: 1px solid #e7e7e7;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.discuss-card:hover {
  border-color: #0052d9;
  box-shadow: 0 2px 8px rgba(0, 82, 217, 0.1);
}

.discuss-card-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.discuss-tags {
  display: flex;
  gap: 4px;
}

.reply-count {
  font-size: 12px;
  color: #86909c;
}

.discuss-title {
  font-size: 15px;
  color: #1d2129;
  margin-bottom: 6px;
}

.discuss-preview {
  font-size: 13px;
  color: #86909c;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin-bottom: 8px;
}

.discuss-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #86909c;
}

.dot {
  color: #c9cdd4;
}

.position-badge {
  margin-left: auto;
  padding: 1px 6px;
  background: #e6f7ff;
  color: #0052d9;
  border-radius: 4px;
  font-size: 11px;
}

.wordcloud-hint {
  text-align: center;
  font-size: 12px;
  color: #86909c;
  margin-top: 8px;
}

/* 详情弹窗 */
.discuss-detail .detail-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #86909c;
  margin-bottom: 16px;
}

.detail-content {
  font-size: 15px;
  line-height: 1.8;
  color: #1d2129;
  padding: 16px;
  background: #f5f7fa;
  border-radius: 8px;
}

.replies-section {
  margin-top: 24px;
}

.replies-section h4 {
  margin-bottom: 12px;
  color: #1d2129;
}

.reply-item {
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
}

.reply-author {
  font-size: 14px;
  font-weight: 500;
  color: #0052d9;
  margin-bottom: 4px;
}

.reply-content {
  font-size: 14px;
  color: #1d2129;
  line-height: 1.6;
}

.reply-time {
  font-size: 12px;
  color: #86909c;
  margin-top: 4px;
}

.reply-input {
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid #e7e7e7;
}
</style>
