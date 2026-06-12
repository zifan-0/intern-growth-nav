import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

// 模拟用户角色：'mentor' | 'intern' | 'leader' | 'hrbp'
export const useUserStore = defineStore('user', () => {
  const currentUser = ref(null)
  const isLoggedIn = ref(false)

  const roles = ['mentor', 'intern', 'leader', 'hrbp']

  const roleMap = {
    mentor: { id: 'u001', name: '张导师', role: 'mentor', department: '研发部', businessGroup: '云与智慧产业事业群', position: '前端开发' },
    intern: { id: 'u002', name: '李同学', role: 'intern', department: '研发部', businessGroup: '云与智慧产业事业群', position: '前端开发' },
    leader: { id: 'u003', name: '王总监', role: 'leader', department: '研发部', businessGroup: '云与智慧产业事业群', position: '技术总监' },
    hrbp: { id: 'u004', name: '赵HR', role: 'hrbp', department: '研发部', businessGroup: '云与智慧产业事业群', position: 'HRBP' }
  }

  const login = (role) => {
    currentUser.value = { ...roleMap[role] }
    isLoggedIn.value = true
  }

  const logout = () => {
    currentUser.value = null
    isLoggedIn.value = false
  }

  const switchRole = (role) => {
    currentUser.value = { ...roleMap[role] }
  }

  return { currentUser, isLoggedIn, roles, login, logout, switchRole }
})

// 全局通知系统
export const useNotificationStore = defineStore('notification', () => {
  const notifications = ref([])

  // 发送通知（推送给指定角色/用户）
  const sendNotification = ({ targetId, targetRole, title, content, type = 'info', link = '' }) => {
    const notif = {
      id: 'n' + Date.now(),
      targetId,
      targetRole,
      title,
      content,
      type, // info | warning | success | error
      link,
      read: false,
      createdAt: new Date().toLocaleString('zh-CN')
    }
    notifications.value.unshift(notif)
  }

  // 获取当前用户的未读通知
  const unreadCount = computed(() => {
    return notifications.value.filter(n => !n.read).length
  })

  // 获取当前用户的通知列表
  const getMyNotifications = (userId) => {
    return notifications.value.filter(n =>
      n.targetId === userId || n.targetRole === userId
    )
  }

  // 标记为已读
  const markAsRead = (notifId) => {
    const notif = notifications.value.find(n => n.id === notifId)
    if (notif) notif.read = true
  }

  // 全部标记已读
  const markAllAsRead = () => {
    notifications.value.forEach(n => n.read = true)
  }

  return { notifications, sendNotification, unreadCount, getMyNotifications, markAsRead, markAllAsRead }
})

// SOP 流程数据
export const useSOPStore = defineStore('sop', () => {
  const sopList = ref([
    {
      id: 'sop001',
      title: '前端开发实习生入职SOP指南',
      author: '张导师',
      authorId: 'u001',
      department: '研发部',
      position: '前端开发',
      businessGroup: '云与智慧产业事业群',
      content: `# 前端开发实习生90天成长计划

## 第一阶段：环境熟悉（第1-2周）
1. 安装开发环境（VS Code、Node.js、Git）
2. 了解团队技术栈（Vue3 + TDesign）
3. 阅读项目README和代码规范文档
4. 完成第一个Hello World提交

## 第二阶段：基础技能（第3-4周）
1. 学习Vue3核心概念（响应式、组件化）
2. 熟悉TDesign组件库使用
3. 完成一个小功能模块开发
4. 参与Code Review

## 第三阶段：项目实战（第5-8周）
1. 独立承担一个中等复杂度需求
2. 参与技术方案评审
3. 学习自动化测试编写
4. 完成性能优化任务

## 第四阶段：总结复盘（第9-12周）
1. 撰写技术分享文档
2. 参与跨团队协作
3. 完成转正答辩准备`,
      status: 'approved', // draft | pending_review | approved | rejected
      reviewer: '王总监',
      hrbpReviewer: '赵HR',
      createdAt: '2026-06-01',
      approvedAt: '2026-06-03',
      attachments: []
    },
    {
      id: 'sop002',
      title: '产品经理实习生带教SOP',
      author: '刘产品',
      authorId: 'u005',
      department: '产品部',
      position: '产品经理',
      businessGroup: '云与智慧产业事业群',
      content: `# 产品经理实习生成长路线图

## 第一周：了解业务
1. 阅读产品白皮书
2. 体验核心产品流程
3. 了解用户画像

## 第二周：需求分析
1. 学习PRD撰写规范
2. 参与需求评审会议
3. 完成竞品分析报告`,
      status: 'pending_review',
      reviewer: '王总监',
      hrbpReviewer: '赵HR',
      createdAt: '2026-06-05',
      approvedAt: null,
      attachments: []
    },
    {
      id: 'sop003',
      title: '销售实习生成长指南',
      author: '陈销售',
      authorId: 'u006',
      department: '销售部',
      position: '销售代表',
      businessGroup: '云与智慧产业事业群',
      content: `# 销售实习生带教计划

## 第一周
1. 了解产品线和定价体系
2. 学习CRM系统使用
3. 旁听客户电话`,
      status: 'draft',
      reviewer: '王总监',
      hrbpReviewer: '赵HR',
      createdAt: '2026-06-08',
      approvedAt: null,
      attachments: []
    }
  ])

  const addSOP = (sop) => {
    sopList.value.push({
      ...sop,
      id: 'sop' + Date.now(),
      createdAt: new Date().toISOString().split('T')[0],
      status: 'draft'
    })
  }

  const updateSOPStatus = (id, status) => {
    const sop = sopList.value.find(s => s.id === id)
    if (sop) {
      sop.status = status
      if (status === 'approved') {
        sop.approvedAt = new Date().toISOString().split('T')[0]
      }
    }
  }

  const getApprovedSOPByPosition = (position) => {
    return sopList.value.filter(s => s.status === 'approved' && s.position === position)
  }

  return { sopList, addSOP, updateSOPStatus, getApprovedSOPByPosition }
})

// 讨论区数据
export const useDiscussionStore = defineStore('discussion', () => {
  const discussions = ref([
    {
      id: 'd001',
      type: 'position', // position | general
      position: '前端开发',
      title: 'Vue3响应式原理理解困难，求帮助',
      content: '看了官方文档但还是不太理解ref和reactive的区别，有没有通俗易懂的解释？',
      author: '李同学',
      authorRole: 'intern',
      createdAt: '2026-06-10 14:30',
      replies: [
        { id: 'r001', author: '王同学', content: 'ref用于基本类型，reactive用于对象类型。简单理解：ref相当于把值包了一层，访问需要.value', createdAt: '2026-06-10 15:00' },
        { id: 'r002', author: '张导师', content: '建议实际写几个例子对比一下，实践出真知。', createdAt: '2026-06-10 16:20' }
      ],
      tags: ['Vue3', '前端']
    },
    {
      id: 'd002',
      type: 'position',
      position: '前端开发',
      title: 'Git merge冲突怎么解决？',
      content: '今天合并代码遇到冲突了，一脸懵，求各位前辈指点。',
      author: '赵同学',
      authorRole: 'intern',
      createdAt: '2026-06-09 10:00',
      replies: [
        { id: 'r003', author: '张导师', content: '先git status看哪些文件冲突，打开文件找到<<<<<<<和>>>>>>>标记，手动选择保留哪部分代码。', createdAt: '2026-06-09 10:30' }
      ],
      tags: ['Git', '协作']
    },
    {
      id: 'd003',
      type: 'general',
      position: null,
      title: '实习生饭搭子集合！',
      content: '有没有在深圳总部的小伙伴，中午可以一起吃饭交流~',
      author: '钱同学',
      authorRole: 'intern',
      createdAt: '2026-06-08 12:00',
      replies: [
        { id: 'r004', author: '李同学', content: '我在！A座3楼', createdAt: '2026-06-08 12:05' },
        { id: 'r005', author: '孙同学', content: '+1，B座也可以过来', createdAt: '2026-06-08 12:10' }
      ],
      tags: ['生活', '社交']
    },
    {
      id: 'd004',
      type: 'general',
      position: null,
      title: '如何平衡实习工作和毕业设计？',
      content: '最近毕设中期检查快到了，但实习任务也很重，大家都是怎么平衡的？',
      author: '周同学',
      authorRole: 'intern',
      createdAt: '2026-06-07 20:00',
      replies: [
        { id: 'r006', author: '吴同学', content: '跟导师沟通一下，合理分配时间。晚上和周末抓紧毕设。', createdAt: '2026-06-07 20:30' }
      ],
      tags: ['时间管理', '毕设']
    },
    {
      id: 'd005',
      type: 'position',
      position: '产品经理',
      title: 'PRD文档怎么写才规范？',
      content: '第一次写PRD，不知道从何下手，有模板可以参考吗？',
      author: '郑同学',
      authorRole: 'intern',
      createdAt: '2026-06-06 16:00',
      replies: [],
      tags: ['产品', '文档']
    }
  ])

  const addDiscussion = (discussion) => {
    discussions.value.unshift({
      ...discussion,
      id: 'd' + Date.now(),
      createdAt: new Date().toLocaleString('zh-CN'),
      replies: []
    })
  }

  const addReply = (discussionId, reply) => {
    const d = discussions.value.find(item => item.id === discussionId)
    if (d) {
      d.replies.push({
        ...reply,
        id: 'r' + Date.now(),
        createdAt: new Date().toLocaleString('zh-CN')
      })
    }
  }

  // 生成词云数据（基于讨论内容）
  const generateWordCloudData = (type = 'all', position = null) => {
    let filtered = discussions.value
    if (type === 'position' && position) {
      filtered = discussions.value.filter(d => d.type === 'position' && d.position === position)
    } else if (type === 'general') {
      filtered = discussions.value.filter(d => d.type === 'general')
    }

    const wordMap = {}
    const stopWords = ['的', '了', '在', '是', '我', '有', '和', '就', '不', '人', '都', '一', '一个', '上', '也', '很', '到', '说', '要', '去', '你', '会', '着', '没有', '看', '好', '自己', '这']

    filtered.forEach(d => {
      const text = d.title + d.content + d.tags.join(' ')
      const words = text.split(/[\s，,。！？、；：""''（）\(\)\[\]【】\{\}#@\$%\^&\*\+\-\/\\]+/)
      words.forEach(w => {
        if (w.length >= 2 && !stopWords.includes(w)) {
          wordMap[w] = (wordMap[w] || 0) + 1
        }
      })
    })

    return Object.entries(wordMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 60)
  }

  return { discussions, addDiscussion, addReply, generateWordCloudData }
})

// 问卷反馈数据
export const useSurveyStore = defineStore('survey', () => {
  const surveys = ref([
    {
      id: 'sv001',
      title: '第1周实习适应情况反馈',
      type: 'weekly',
      targetRole: 'intern',
      createdAt: '2026-06-08',
      questions: [
        { id: 'q1', text: '目前工作中遇到的最大困难是什么？', type: 'textarea' },
        { id: 'q2', text: '是否能适应目前的工作节奏？', type: 'radio', options: ['完全适应', '基本适应', '有些吃力', '很不适应'] },
        { id: 'q3', text: '是否有想要挑战的新内容或方向？', type: 'textarea' },
        { id: 'q4', text: '对带教导师的指导方式有什么建议？', type: 'textarea' },
        { id: 'q5', text: '本周学到了哪些新技能？', type: 'textarea' }
      ],
      submissions: [
        {
          id: 'sub001',
          internId: 'u002',
          internName: '李同学',
          mentorId: 'u001',
          mentorName: '张导师',
          position: '前端开发',
          department: '研发部',
          answers: {
            q1: 'Git操作不太熟练，经常遇到冲突不知道怎么处理',
            q2: '基本适应',
            q3: '想学习一下后端Node.js开发',
            q4: '希望导师能多给一些代码review的反馈',
            q5: '学会了Vue3组件开发和TDesign组件库的使用'
          },
          submittedAt: '2026-06-09',
          hrbpReviewed: false
        },
        {
          id: 'sub002',
          internId: 'u007',
          internName: '赵同学',
          mentorId: 'u001',
          mentorName: '张导师',
          position: '前端开发',
          department: '研发部',
          answers: {
            q1: '对项目整体架构理解不够深入',
            q2: '有些吃力',
            q3: '想参与性能优化相关的工作',
            q4: '希望有更系统的新人培训材料',
            q5: '学会了基本的组件封装方法'
          },
          submittedAt: '2026-06-09',
          hrbpReviewed: false
        },
        {
          id: 'sub003',
          internId: 'u008',
          internName: '郑同学',
          mentorId: 'u005',
          mentorName: '刘产品',
          position: '产品经理',
          department: '产品部',
          answers: {
            q1: '对行业背景了解不够，需求理解有偏差',
            q2: '基本适应',
            q3: '想深入了解用户研究方法论',
            q4: '希望能多参与用户访谈',
            q5: '学会了PRD文档的撰写规范'
          },
          submittedAt: '2026-06-10',
          hrbpReviewed: false
        }
      ]
    }
  ])

  const addSurvey = (survey) => {
    surveys.value.unshift({
      ...survey,
      id: 'sv' + Date.now(),
      createdAt: new Date().toISOString().split('T')[0],
      submissions: []
    })
  }

  const submitAnswer = (surveyId, submission) => {
    const survey = surveys.value.find(s => s.id === surveyId)
    if (survey) {
      const newSub = {
        ...submission,
        id: 'sub' + Date.now(),
        submittedAt: new Date().toISOString().split('T')[0],
        hrbpReviewed: false
      }
      survey.submissions.push(newSub)

      // 通知系统：自动推送给带教导师和HRBP
      const notifyStore = useNotificationStore()
      notifyStore.sendNotification({
        targetId: submission.mentorId,
        title: '📋 新的实习生反馈',
        content: `${submission.internName}（${submission.position}）刚刚提交了问卷反馈，请及时查看`,
        type: 'info',
        link: '/survey'
      })
      console.log('[通知已发送] → 带教导师', submission.mentorId)
      notifyStore.sendNotification({
        targetRole: 'hrbp',
        title: '📋 新的实习生反馈',
        content: `${submission.internName}（${submission.department}·${submission.position}）提交了问卷反馈`,
        type: 'info',
        link: '/hrbp'
      })
      console.log('[通知已发送] → HRBP (targetRole=hrbp), 当前通知总数:', notifyStore.notifications.length)
    } else {
      console.error('[问卷提交失败] 未找到问卷:', surveyId)
    }
  }

  const getSubmissionsByMentor = (mentorId) => {
    let result = []
    surveys.value.forEach(s => {
      result = result.concat(s.submissions.filter(sub => sub.mentorId === mentorId))
    })
    return result
  }

  const getSubmissionsByHRBP = () => {
    let result = []
    surveys.value.forEach(s => {
      result = result.concat(s.submissions)
    })
    return result
  }

  return { surveys, addSurvey, submitAnswer, getSubmissionsByMentor, getSubmissionsByHRBP }
})

// 实习生管理（Mentor 端）
export const useInternManageStore = defineStore('internManage', () => {
  const interns = ref([
    { id: 'int001', name: '李同学', position: '前端开发', mentorId: 'u001', mentorName: '张导师', department: '研发部', joinDate: '2026-06-01', status: 'active', graduationDate: '2026-09-01' },
    { id: 'int002', name: '赵同学', position: '后端开发', mentorId: 'u001', mentorName: '张导师', department: '研发部', joinDate: '2026-06-01', status: 'active', graduationDate: '2026-09-01' },
    { id: 'int003', name: '陈同学', position: '产品经理', mentorId: 'u001', mentorName: '张导师', department: '产品部', joinDate: '2026-06-08', status: 'active', graduationDate: '2026-09-08' }
  ])

  const getInternsByMentor = (mentorId) => {
    return interns.value.filter(i => i.mentorId === mentorId)
  }

  const addIntern = (intern) => {
    interns.value.push({
      id: 'int' + Date.now(),
      ...intern,
      status: 'active',
      joinDate: new Date().toISOString().slice(0, 10)
    })
  }

  const removeIntern = (id) => {
    interns.value = interns.value.filter(i => i.id !== id)
  }

  const graduateIntern = (id) => {
    const intern = interns.value.find(i => i.id === id)
    if (intern) {
      intern.status = 'graduated'
      intern.graduationDate = new Date().toISOString().slice(0, 10)
    }
  }

  return { interns, getInternsByMentor, addIntern, removeIntern, graduateIntern }
})
