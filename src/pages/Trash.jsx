import { useState, useMemo } from 'react'
import { RotateCcw, Trash2, RotateCw, AlertTriangle } from 'lucide-react'
import useStore from '../store/useStore'

function parseMarkdown(text) {
  if (!text) return ''
  let html = text
    .replace(/^### (.*$)/gm, '<h3 class="text-lg font-semibold mt-4 mb-2">$1</h3>')
    .replace(/^## (.*$)/gm, '<h2 class="text-xl font-semibold mt-4 mb-2">$1</h2>')
    .replace(/^# (.*$)/gm, '<h1 class="text-2xl font-bold mt-4 mb-2">$1</h1>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code class="bg-gray-100 px-1 rounded text-sm">$1</code>')
    .replace(/^- (.*$)/gm, '<li class="ml-4">$1</li>')
    .replace(/^\d+\. (.*$)/gm, '<li class="ml-4">$1</li>')
    .replace(/\n\n/g, '</p><p class="mb-2">')
    .replace(/\n/g, '<br>')
  return `<p class="mb-2">${html}</p>`
}

function Editor({ content, isPreview }) {
  const renderedContent = useMemo(() => parseMarkdown(content), [content])

  if (isPreview) return <div className="flex-1 p-4 overflow-y-auto bg-white"><div className="prose max-w-none" dangerouslySetInnerHTML={{ __html: renderedContent }} /></div>

  return <textarea value={content} onChange={() => {}} className="flex-1 p-4 resize-none outline-none bg-gray-50 font-mono text-sm" placeholder="只读内容" readOnly />
}

function TrashPage() {
  const { trash, restoreFromTrash, permanentlyDelete, emptyTrash, currentModule, modules } = useStore()
  const [selectedItem, setSelectedItem] = useState(null)
  const [showEmptyConfirm, setShowEmptyConfirm] = useState(false)
  const [showRestoreConfirm, setShowRestoreConfirm] = useState(false)

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('zh-CN', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const moduleList = Object.keys(modules).map(key => ({
    key,
    name: modules[key].name
  }))

  const handleRestoreClick = () => {
    if (selectedItem?.originalModule && modules[selectedItem.originalModule]) {
      restoreFromTrash(selectedItem.id, selectedItem.originalModule)
      setSelectedItem(null)
    } else {
      setShowRestoreConfirm(true)
    }
  }

  const handleRestore = (moduleKey) => {
    if (!selectedItem) return
    restoreFromTrash(selectedItem.id, moduleKey)
    setShowRestoreConfirm(false)
    setSelectedItem(null)
  }

  const handlePermanentDelete = (itemId) => {
    permanentlyDelete(itemId)
    if (selectedItem?.id === itemId) {
      setSelectedItem(null)
    }
  }

  const handleEmptyTrash = () => {
    emptyTrash()
    setShowEmptyConfirm(false)
    setSelectedItem(null)
  }

  return (
    <div className="h-full flex">
      <aside className="w-64 border-r bg-white p-3 overflow-y-auto shrink-0 flex flex-col">
        <div className="flex items-center justify-between mb-3 pb-2 border-b">
          <h3 className="font-medium text-gray-700">废纸篓</h3>
          {trash.length > 0 && (
            <button 
              onClick={() => setShowEmptyConfirm(true)}
              className="text-xs text-red-500 hover:text-red-600 flex items-center gap-1"
            >
              <Trash2 size={12} />
              清空
            </button>
          )}
        </div>

        {showEmptyConfirm && (
          <div className="mb-3 p-3 bg-red-50 rounded-lg border border-red-200">
            <div className="flex items-center gap-2 text-red-600 text-sm mb-2">
              <AlertTriangle size={16} />
              <span>确定清空废纸篓？</span>
            </div>
            <p className="text-xs text-gray-500 mb-2">删除后无法恢复</p>
            <div className="flex gap-2">
              <button 
                onClick={handleEmptyTrash}
                className="flex-1 px-2 py-1 bg-red-500 text-white rounded text-xs"
              >
                确定删除
              </button>
              <button 
                onClick={() => setShowEmptyConfirm(false)}
                className="flex-1 px-2 py-1 bg-gray-200 text-gray-600 rounded text-xs"
              >
                取消
              </button>
            </div>
          </div>
        )}

        <div className="space-y-1">
          {trash.length === 0 ? (
            <div className="text-center text-gray-400 py-8">
              <p className="text-4xl mb-2">🗑️</p>
              <p className="text-sm">废纸篓是空的</p>
            </div>
          ) : (
            trash.map(item => (
              <div
                key={item.id}
                className={`group flex items-center gap-2 px-2 py-2 rounded-lg cursor-pointer transition-colors ${
                  selectedItem?.id === item.id 
                    ? 'bg-secondary/20 text-secondary' 
                    : 'hover:bg-gray-100'
                }`}
                onClick={() => setSelectedItem(item)}
              >
                <span className="text-sm">{item.type === 'folder' ? '📁' : '📄'}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{item.name}</p>
                  <p className="text-xs text-gray-400">{formatDate(item.deletedAt)}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        {selectedItem ? (
          <>
            <div className="h-14 border-b flex items-center justify-between px-4 bg-white">
              <div>
                <h2 className="font-medium">{selectedItem.name}</h2>
                <p className="text-xs text-gray-400">
                  删除于 {formatDate(selectedItem.deletedAt)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={handleRestoreClick}
                  className="px-4 py-1.5 bg-accent text-white rounded-lg text-sm hover:bg-accent/90 transition-colors flex items-center gap-1"
                >
                  <RotateCw size={14} />
                  恢复
                </button>
                <button 
                  onClick={() => handlePermanentDelete(selectedItem.id)}
                  className="px-4 py-1.5 bg-red-500 text-white rounded-lg text-sm hover:bg-red-600 transition-colors flex items-center gap-1"
                >
                  <Trash2 size={14} />
                  彻底删除
                </button>
              </div>
            </div>
            
            {showRestoreConfirm && (
              <div className="p-4 bg-yellow-50 border-b">
                <p className="text-sm mb-2">选择恢复到哪个模块：</p>
                <div className="flex flex-wrap gap-2">
                  {moduleList.map(m => (
                    <button
                      key={m.key}
                      onClick={() => handleRestore(m.key)}
                      className="px-3 py-1.5 bg-white border rounded-lg text-sm hover:bg-gray-50"
                    >
                      {m.name}
                    </button>
                  ))}
                  <button
                    onClick={() => setShowRestoreConfirm(false)}
                    className="px-3 py-1.5 bg-gray-200 rounded-lg text-sm"
                  >
                    取消
                  </button>
                </div>
              </div>
            )}
            
            <Editor content={selectedItem.content || ''} isPreview={true} />
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-400">
            <div className="text-center">
              <p className="text-4xl mb-4">🗑️</p>
              <p>选择一个文件查看详情</p>
              <p className="text-sm mt-2">可以恢复或彻底删除</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default TrashPage
