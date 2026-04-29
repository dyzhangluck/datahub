import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const initialData = {
  knowledge: {
    id: 'knowledge',
    name: '知识文件',
    type: 'folder',
    children: [
      {
        id: 'ml',
        name: '机器学习',
        type: 'folder',
        children: [
          { id: 'ml-1', name: '监督学习笔记.md', type: 'file', content: '# 监督学习\n\n监督学习是机器学习的一个重要分支...', tags: ['机器学习', '基础'] },
          { id: 'ml-2', name: '无监督学习笔记.md', type: 'file', content: '# 无监督学习\n\n无监督学习是指...', tags: ['机器学习'] },
        ]
      },
      {
        id: 'stats',
        name: '统计学',
        type: 'folder',
        children: [
          { id: 'stats-1', name: '概率论基础.md', type: 'file', content: '# 概率论基础\n\n概率论是统计学的基础...', tags: ['统计学', '基础'] },
        ]
      },
      {
        id: 'abtest',
        name: 'A/B测试',
        type: 'folder',
        children: [
          { id: 'ab-1', name: 'AB测试入门.md', type: 'file', content: '# A/B测试\n\nA/B测试是一种...', tags: ['A/B测试'] },
        ]
      },
    ]
  },
  interview: {
    id: 'interview',
    name: '面试记录',
    type: 'folder',
    children: [
      {
        id: 'company-1',
        name: '字节跳动',
        type: 'folder',
        children: [
          { id: 'int-1', name: '一面复盘.md', type: 'file', content: '# 字节一面复盘\n\n时间：2024-xx-xx\n\n## 面试问题\n\n1. 自我介绍\n2. 项目介绍\n3. 算法题：反转链表\n\n## 回答情况\n\n...\n\n## 总结\n\n...', tags: ['字节跳动', '一面'] },
        ]
      },
      {
        id: 'company-2',
        name: '阿里巴巴',
        type: 'folder',
        children: [
          { id: 'int-2', name: '二面复盘.md', type: 'file', content: '# 阿里二面复盘\n\n...', tags: ['阿里', '二面'] },
        ]
      },
    ]
  },
  profile: {
    id: 'profile',
    name: '个人信息',
    type: 'folder',
    children: [
      { id: 'basic', name: '基本信息.md', type: 'file', content: '# 基本信息\n\n姓名：张三\n\n邮箱：zhangsan@email.com\n\n电话：138xxxxx\n\n城市：北京', tags: ['基本信息'] },
      { id: 'edu', name: '教育背景.md', type: 'file', content: '# 教育背景\n\n## 北京大学\n- 计算机科学与技术 学士\n- 2019-2023\n\n## 补充说明\n...', tags: ['教育'] },
      { id: 'skills', name: '技能树.md', type: 'file', content: '# 技能树\n\n## 编程语言\n- Python ⭐⭐⭐⭐⭐\n- Java ⭐⭐⭐⭐\n- C++ ⭐⭐⭐\n\n## 机器学习\n- PyTorch ⭐⭐⭐⭐\n- TensorFlow ⭐⭐⭐⭐', tags: ['技能'] },
    ]
  },
  projects: {
    id: 'projects',
    name: '项目经验',
    type: 'folder',
    children: [
      { id: 'proj-1', name: '推荐系统项目.md', type: 'file', content: '# 推荐系统项目\n\n## 项目概述\n开发了一个个性化推荐系统\n\n## 技术栈\n- Python\n- PyTorch\n- Redis\n\n## 成果\n推荐准确率提升15%', tags: ['推荐系统', '机器学习'] },
      { id: 'proj-2', name: '数据分析平台.md', type: 'file', content: '# 数据分析平台\n\n## 项目概述\n企业级数据分析平台\n\n## 技术栈\n- React\n- Django\n- PostgreSQL', tags: ['数据分析'] },
    ]
  },
  resume: {
    id: 'resume',
    name: '简历管理',
    type: 'folder',
    children: [
      { id: 'resume-1', name: '算法工程师简历.md', type: 'file', content: '# 算法工程师简历\n\n## 个人简介\n3年算法工程师经验\n\n## 工作经历\n### 字节跳动 2021-至今\n- 负责推荐算法开发\n- 优化模型效果\n\n## 项目经验\n...', tags: ['算法工程师'] },
      { id: 'resume-2', name: '数据分析师简历.md', type: 'file', content: '# 数据分析师简历\n\n...', tags: ['数据分析师'] },
    ]
  }
}

const useStore = create(
  persist(
    (set, get) => ({
      modules: initialData,
      trash: [],
      currentModule: 'knowledge',
      selectedFile: null,
      searchQuery: '',

      setCurrentModule: (module) => set({ currentModule: module, selectedFile: null }),
      
      setSelectedFile: (file) => set({ selectedFile: file }),

      setSearchQuery: (query) => set({ searchQuery: query }),

      createModule: (name) => {
        const moduleId = name.toLowerCase().replace(/\s+/g, '-')
        set((state) => {
          if (state.modules[moduleId]) return state
          return {
            modules: {
              ...state.modules,
              [moduleId]: {
                id: moduleId,
                name,
                type: 'folder',
                children: []
              }
            }
          }
        })
      },

      deleteModule: (moduleId) => {
        const collectItems = (node, items = []) => {
          if (!node) return items
          if (node.type === 'file') {
            items.push({ ...node, deletedAt: new Date().toISOString() })
          } else if (node.children) {
            items.push({ ...node, deletedAt: new Date().toISOString() })
            node.children.forEach(child => collectItems(child, items))
          }
          return items
        }

        set((state) => {
          const moduleToDelete = state.modules[moduleId]
          if (!moduleToDelete) return state
          
          const itemsToTrash = collectItems(moduleToDelete)
          const newTrash = [...(state.trash || []), ...itemsToTrash]
          
          const newModules = { ...state.modules }
          delete newModules[moduleId]
          
          return {
            modules: newModules,
            trash: newTrash,
            currentModule: state.currentModule === moduleId ? 'knowledge' : state.currentModule,
            selectedFile: null
          }
        })
      },

      updateFileContent: (fileId, content) => {
        set((state) => {
          const updateInTree = (node) => {
            if (!node) return null
            if (node.id === fileId) {
              return { ...node, content, updatedAt: new Date().toISOString() }
            }
            if (node.children) {
              return { ...node, children: node.children.map(updateInTree) }
            }
            return node
          }
          
          const newModules = { ...state.modules }
          newModules[state.currentModule] = updateInTree(newModules[state.currentModule])
          
          return { modules: newModules }
        })
      },

      createFolder: (parentId, name) => {
        set((state) => {
          const newFolder = {
            id: `folder-${Date.now()}`,
            name,
            type: 'folder',
            children: [],
            createdAt: new Date().toISOString()
          }

          const addToParent = (node) => {
            if (!node) return node
            if (node.id === parentId) {
              return { 
                ...node, 
                children: [...(node.children || []), newFolder],
                expanded: true 
              }
            }
            if (node.children) {
              return { ...node, children: node.children.map(addToParent) }
            }
            return node
          }

          const newModules = { ...state.modules }
          if (parentId === state.currentModule) {
            newModules[state.currentModule] = {
              ...newModules[state.currentModule],
              children: [...(newModules[state.currentModule].children || []), newFolder]
            }
          } else {
            newModules[state.currentModule] = addToParent(newModules[state.currentModule])
          }

          return { modules: newModules }
        })
      },

      createFile: (parentId, name) => {
        set((state) => {
          const newFile = {
            id: `file-${Date.now()}`,
            name,
            type: 'file',
            content: `# ${name.replace('.md', '')}\n\n开始编写内容...`,
            tags: [],
            createdAt: new Date().toISOString()
          }

          const addToParent = (node) => {
            if (!node) return node
            if (node.id === parentId) {
              return { 
                ...node, 
                children: [...(node.children || []), newFile],
                expanded: true 
              }
            }
            if (node.children) {
              return { ...node, children: node.children.map(addToParent) }
            }
            return node
          }

          const newModules = { ...state.modules }
          if (parentId === state.currentModule) {
            newModules[state.currentModule] = {
              ...newModules[state.currentModule],
              children: [...(newModules[state.currentModule].children || []), newFile]
            }
          } else {
            newModules[state.currentModule] = addToParent(newModules[state.currentModule])
          }

          return { modules: newModules, selectedFile: newFile }
        })
      },

      deleteItem: (itemId) => {
        let deletedItem = null
        let currentMod = null
        const findAndRemove = (node) => {
          if (!node) return null
          if (node.children) {
            const childIndex = node.children.findIndex(child => child.id === itemId)
            if (childIndex !== -1) {
              deletedItem = { 
                ...node.children[childIndex], 
                deletedAt: new Date().toISOString(),
                originalModule: currentMod
              }
              const newChildren = [...node.children]
              newChildren.splice(childIndex, 1)
              return { ...node, children: newChildren }
            }
            return { ...node, children: node.children.map(findAndRemove) }
          }
          return node
        }

        set((state) => {
          currentMod = state.currentModule
          const newModules = { ...state.modules }
          newModules[state.currentModule] = findAndRemove(newModules[state.currentModule])
          
          const newTrash = deletedItem ? [...(state.trash || []), deletedItem] : state.trash || []

          return { 
            modules: newModules,
            selectedFile: state.selectedFile?.id === itemId ? null : state.selectedFile,
            trash: newTrash
          }
        })
      },

      restoreFromTrash: (itemId, targetModule) => {
        set((state) => {
          const item = state.trash?.find(t => t.id === itemId)
          if (!item) return state

          const restoredItem = { ...item }
          delete restoredItem.deletedAt
          delete restoredItem.originalModule

          const moduleToUse = targetModule || item.originalModule || state.currentModule
          
          if (!state.modules[moduleToUse]) {
            if (Object.keys(state.modules).length === 0) return state
            const fallbackModule = Object.keys(state.modules)[0]
            return {
              modules: {
                ...state.modules,
                [fallbackModule]: {
                  ...state.modules[fallbackModule],
                  children: [...(state.modules[fallbackModule].children || []), restoredItem]
                }
              },
              trash: state.trash.filter(t => t.id !== itemId)
            }
          }

          return {
            modules: {
              ...state.modules,
              [moduleToUse]: {
                ...state.modules[moduleToUse],
                children: [...(state.modules[moduleToUse].children || []), restoredItem]
              }
            },
            trash: state.trash.filter(t => t.id !== itemId)
          }
        })
      },

      permanentlyDelete: (itemId) => {
        set((state) => ({
          trash: state.trash.filter(t => t.id !== itemId)
        }))
      },

      emptyTrash: () => {
        set({ trash: [] })
      },

      renameItem: (itemId, newName) => {
        set((state) => {
          const renameInTree = (node) => {
            if (!node) return null
            if (node.id === itemId) {
              return { ...node, name: newName }
            }
            if (node.children) {
              return { ...node, children: node.children.map(renameInTree) }
            }
            return node
          }

          const newModules = { ...state.modules }
          newModules[state.currentModule] = renameInTree(newModules[state.currentModule])

          if (state.selectedFile?.id === itemId) {
            return { 
              modules: newModules, 
              selectedFile: { ...state.selectedFile, name: newName } 
            }
          }

          return { modules: newModules }
        })
      },

      toggleExpanded: (folderId) => {
        set((state) => {
          const toggleInTree = (node) => {
            if (!node) return null
            if (node.id === folderId) {
              return { ...node, expanded: !node.expanded }
            }
            if (node.children) {
              return { ...node, children: node.children.map(toggleInTree) }
            }
            return node
          }

          const newModules = { ...state.modules }
          newModules[state.currentModule] = toggleInTree(newModules[state.currentModule])

          return { modules: newModules }
        })
      },

      resetData: () => set({ modules: initialData, trash: [] })
    }),
    {
      name: 'datahub-storage',
    }
  )
)

export default useStore
