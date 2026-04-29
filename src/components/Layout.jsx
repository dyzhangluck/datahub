import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Search, Settings, Plus, FolderPlus, FilePlus, RotateCcw, Trash2, X } from 'lucide-react'
import useStore from '../store/useStore'
import { useState } from 'react'

const defaultNavItems = [
  { path: '/trash', label: '废纸篓', icon: '🗑️', isSpecial: true },
]

function Layout() {
  const navigate = useNavigate()
  const { currentModule, setCurrentModule, searchQuery, setSearchQuery, trash, modules, createModule, deleteModule } = useStore()
  const [showResetConfirm, setShowResetConfirm] = useState(false)
  const [showAddModule, setShowAddModule] = useState(false)
  const [newModuleName, setNewModuleName] = useState('')
  const [deleteConfirm, setDeleteConfirm] = useState({ show: false, moduleKey: null, moduleName: '' })

  const moduleList = Object.keys(modules).filter(k => k !== 'trash').map(key => ({
    path: `/${key}`,
    module: key,
    label: modules[key].name,
    icon: getModuleIcon(key),
    isSpecial: false
  }))

  function getModuleIcon(moduleKey) {
    const icons = {
      'knowledge': '📚',
      'interview': '📝',
      'profile': '👤',
      'projects': '💼',
      'resume': '📄'
    }
    return icons[moduleKey] || '📁'
  }

  const handleNavClick = (path, module) => {
    if (module) {
      setCurrentModule(module)
    }
    navigate(path)
  }

  const handleCreateModule = () => {
    if (newModuleName.trim()) {
      createModule(newModuleName.trim())
      setNewModuleName('')
      setShowAddModule(false)
    }
  }

  const handleDeleteModule = (e, moduleKey, moduleName) => {
    e.preventDefault()
    e.stopPropagation()
    setDeleteConfirm({ show: true, moduleKey, moduleName })
  }

  const confirmDeleteModule = () => {
    if (deleteConfirm.moduleKey) {
      const moduleToDelete = deleteConfirm.moduleKey
      setDeleteConfirm({ show: false, moduleKey: null, moduleName: '' })
      deleteModule(moduleToDelete)
      setTimeout(() => {
        navigate('/knowledge')
      }, 100)
    }
  }

  const cancelDeleteModule = () => {
    setDeleteConfirm({ show: false, moduleKey: null, moduleName: '' })
  }

  return (
    <div className="h-screen flex flex-col bg-background">
      <header className="h-14 bg-white shadow-sm flex items-center justify-between px-6 shrink-0">
        <div className="flex items-center gap-3">
          <span className="text-2xl">🐕</span>
          <h1 className="text-xl font-bold text-accent">DataHub</h1>
        </div>
        
        <div className="flex items-center gap-2 bg-gray-100 rounded-lg px-3 py-1.5">
          <Search size={16} className="text-gray-400" />
          <input 
            type="text" 
            placeholder="搜索内容..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-transparent outline-none text-sm w-48"
          />
        </div>

        <div className="flex items-center gap-3">
          {showResetConfirm ? (
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500">重置数据?</span>
              <button 
                onClick={() => {
                  useStore.getState().resetData()
                  setShowResetConfirm(false)
                }}
                className="px-2 py-1 bg-red-500 text-white rounded text-xs"
              >
                确认
              </button>
              <button 
                onClick={() => setShowResetConfirm(false)}
                className="px-2 py-1 bg-gray-200 text-gray-700 rounded text-xs"
              >
                取消
              </button>
            </div>
          ) : (
            <button 
              onClick={() => setShowResetConfirm(true)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              title="重置数据"
            >
              <RotateCcw size={18} className="text-gray-600" />
            </button>
          )}
          <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <Settings size={18} className="text-gray-600" />
          </button>
          <span className="text-xl">🐕</span>
        </div>
      </header>

      <nav className="h-12 bg-white border-b flex items-center px-6 gap-2 shrink-0 overflow-x-auto">
        {moduleList.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={() => handleNavClick(item.path, item.module)}
            className={({ isActive }) => 
              `group relative px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                isActive 
                  ? 'bg-primary text-text shadow-md' 
                  : 'text-gray-600 hover:bg-gray-100'
              }`
            }
          >
            <span className="mr-1">{item.icon}</span>
            {item.label}
            <button
              onClick={(e) => handleDeleteModule(e, item.module, item.label)}
              className="absolute -top-1 -right-1 opacity-0 group-hover:opacity-100 p-0.5 bg-red-500 text-white rounded-full hover:bg-red-600 transition-opacity"
              title="删除模块"
            >
              <X size={10} />
            </button>
          </NavLink>
        ))}
        
        {showAddModule ? (
          <div className="flex items-center gap-1 px-2">
            <input
              type="text"
              value={newModuleName}
              onChange={(e) => setNewModuleName(e.target.value)}
              placeholder="模块名称"
              className="w-24 px-2 py-1 text-sm border rounded"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCreateModule()
                if (e.key === 'Escape') {
                  setShowAddModule(false)
                  setNewModuleName('')
                }
              }}
            />
            <button
              onClick={handleCreateModule}
              className="p-1 text-green-500 hover:bg-green-100 rounded"
            >
              <Plus size={14} />
            </button>
            <button
              onClick={() => {
                setShowAddModule(false)
                setNewModuleName('')
              }}
              className="p-1 text-red-500 hover:bg-red-100 rounded"
            >
              <X size={14} />
            </button>
          </div>
        ) : (
          <button
            onClick={() => setShowAddModule(true)}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            title="添加模块"
          >
            <Plus size={16} />
          </button>
        )}
        
        {defaultNavItems.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={() => handleNavClick(item.path, null)}
            className={({ isActive }) => 
              `relative px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                isActive 
                  ? 'bg-gray-200 text-gray-800' 
                  : 'text-gray-500 hover:bg-gray-100'
              }`
            }
          >
            <span className="mr-1">{item.icon}</span>
            {item.label}
            {item.isSpecial && trash.length > 0 && (
              <span className="ml-1 px-1.5 py-0.5 bg-red-500 text-white text-xs rounded-full">
                {trash.length}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <main className="flex-1 overflow-hidden">
        <Outlet />
      </main>

      {deleteConfirm.show && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-sm w-full mx-4 shadow-xl">
            <h3 className="text-lg font-semibold mb-2">删除模块</h3>
            <p className="text-gray-600 mb-4">
              确定要删除"{deleteConfirm.moduleName}"模块吗？
              <br />
              <span className="text-red-500 text-sm">该模块及其所有文件将被移到废纸篓。</span>
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={cancelDeleteModule}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
              >
                取消
              </button>
              <button
                onClick={confirmDeleteModule}
                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
              >
                确定删除
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Layout
