import { useState, useEffect, useMemo } from 'react'
import { FolderPlus, FilePlus, Trash2, Edit3, Save, X, Eye, Edit2 } from 'lucide-react'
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

function FileTree({ items, level = 0, onSelect, selectedId, onCreateFolder, onCreateFile, onDelete, onRename }) {
  const [expanded, setExpanded] = useState({})
  const [showNewFolder, setShowNewFolder] = useState(null)
  const [showNewFile, setShowNewFile] = useState(null)
  const [newName, setNewName] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editName, setEditName] = useState('')

  const handleToggleExpand = (id) => {
    setExpanded(prev => ({ ...prev, [id]: !prev[id] }))
  }

  const handleCreateFolder = (parentId) => {
    if (newName.trim()) {
      onCreateFolder(parentId, newName.trim())
      setNewName('')
      setShowNewFolder(null)
    }
  }

  const handleCreateFile = (parentId) => {
    if (newName.trim()) {
      const fileName = newName.trim().endsWith('.md') ? newName.trim() : newName.trim() + '.md'
      onCreateFile(parentId, fileName)
      setNewName('')
      setShowNewFile(null)
    }
  }

  const handleRename = (id) => {
    if (editName.trim()) {
      onRename(id, editName.trim())
      setEditingId(null)
      setEditName('')
    }
  }

  if (!items || items.length === 0) return null

  return (
    <div className="space-y-1">
      {items.map(item => (
        <div key={item.id}>
          <div
            className={`group flex items-center gap-1 px-2 py-1.5 rounded-lg cursor-pointer transition-colors ${
              selectedId === item.id ? 'bg-secondary/20 text-secondary' : 'hover:bg-gray-100'
            }`}
            style={{ paddingLeft: `${level * 12 + 8}px` }}
          >
            {item.type === 'folder' ? (
              <>
                <button
                  onClick={() => handleToggleExpand(item.id)}
                  className="text-xs text-gray-400 hover:text-gray-600"
                >
                  {expanded[item.id] ? '📂' : '📁'}
                </button>
                {editingId === item.id ? (
                  <div className="flex items-center gap-1 flex-1">
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="text-sm px-1 py-0.5 border rounded flex-1"
                      autoFocus
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleRename(item.id)
                        if (e.key === 'Escape') setEditingId(null)
                      }}
                    />
                    <button onClick={() => handleRename(item.id)} className="text-green-500">
                      <Save size={12} />
                    </button>
                    <button onClick={() => setEditingId(null)} className="text-red-500">
                      <X size={12} />
                    </button>
                  </div>
                ) : (
                  <>
                    <span 
                      className="text-sm font-medium flex-1"
                      onClick={() => {
                        handleToggleExpand(item.id)
                        onSelect(item)
                      }}
                    >
                      {item.name}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        setShowNewFile(item.id)
                      }}
                      className="p-1 hover:bg-green-100 rounded opacity-60 hover:opacity-100"
                      title="新建文件"
                    >
                      <FilePlus size={12} className="text-green-500" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        setShowNewFolder(item.id)
                      }}
                      className="p-1 hover:bg-orange-100 rounded opacity-60 hover:opacity-100"
                      title="新建文件夹"
                    >
                      <FolderPlus size={12} className="text-orange" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        onDelete(item.id)
                      }}
                      className="p-1 hover:bg-red-100 rounded opacity-60 hover:opacity-100"
                      title="删除"
                    >
                      <Trash2 size={12} className="text-red-400" />
                    </button>
                  </>
                )}
              </>
            ) : (
              <>
                {editingId === item.id ? (
                  <div className="flex items-center gap-1 flex-1">
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="text-sm px-1 py-0.5 border rounded flex-1"
                      autoFocus
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleRename(item.id)
                        if (e.key === 'Escape') setEditingId(null)
                      }}
                    />
                    <button onClick={() => handleRename(item.id)} className="text-green-500">
                      <Save size={12} />
                    </button>
                    <button onClick={() => setEditingId(null)} className="text-red-500">
                      <X size={12} />
                    </button>
                  </div>
                ) : (
                  <>
                    <span className="text-xs">📄</span>
                    <span 
                      className="text-sm flex-1"
                      onClick={() => onSelect(item)}
                    >
                      {item.name}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        onDelete(item.id)
                      }}
                      className="p-1 hover:bg-red-100 rounded opacity-60 hover:opacity-100"
                      title="删除"
                    >
                      <Trash2 size={12} className="text-red-400" />
                    </button>
                  </>
                )}
              </>
            )}
          </div>

          {showNewFolder === item.id && (
            <div className="flex items-center gap-1 ml-8 mt-1" style={{ paddingLeft: `${level * 12}px` }}>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="文件夹名称"
                className="text-sm px-2 py-1 border rounded flex-1"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleCreateFolder(item.id)
                  if (e.key === 'Escape') setShowNewFolder(null)
                }}
              />
              <button onClick={() => handleCreateFolder(item.id)} className="text-green-500">
                <Save size={14} />
              </button>
              <button onClick={() => setShowNewFolder(null)} className="text-red-500">
                <X size={14} />
              </button>
            </div>
          )}

          {showNewFile === item.id && (
            <div className="flex items-center gap-1 ml-8 mt-1" style={{ paddingLeft: `${level * 12}px` }}>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="文件名 (xxx.md)"
                className="text-sm px-2 py-1 border rounded flex-1"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleCreateFile(item.id)
                  if (e.key === 'Escape') setShowNewFile(null)
                }}
              />
              <button onClick={() => handleCreateFile(item.id)} className="text-green-500">
                <Save size={14} />
              </button>
              <button onClick={() => setShowNewFile(null)} className="text-red-500">
                <X size={14} />
              </button>
            </div>
          )}

          {item.type === 'folder' && expanded[item.id] && item.children && (
            <FileTree 
              items={item.children}
              level={level + 1} 
              onSelect={onSelect}
              selectedId={selectedId}
              onCreateFolder={onCreateFolder}
              onCreateFile={onCreateFile}
              onDelete={onDelete}
              onRename={onRename}
            />
          )}
        </div>
      ))}
    </div>
  )
}

function Editor({ content, onChange, onSave, isPreview, onTogglePreview }) {
  const [localContent, setLocalContent] = useState(content)

  useEffect(() => {
    setLocalContent(content)
  }, [content])

  const handleChange = (e) => {
    setLocalContent(e.target.value)
    onChange(e.target.value)
  }

  const handleBlur = () => {
    onSave(localContent)
  }

  const renderedContent = useMemo(() => parseMarkdown(localContent), [localContent])

  if (isPreview) {
    return (
      <div className="flex-1 p-4 overflow-y-auto bg-white">
        <div 
          className="prose max-w-none"
          dangerouslySetInnerHTML={{ __html: renderedContent }}
        />
      </div>
    )
  }

  return (
    <textarea
      value={localContent}
      onChange={handleChange}
      onBlur={handleBlur}
      className="flex-1 p-4 resize-none outline-none bg-white font-mono text-sm"
      placeholder="开始编辑内容...

支持 Markdown 语法：
# 标题
## 二级标题
**粗体** *斜体*
- 列表项
1. 有序列表
`代码`"
    />
  )
}

function PageContent({ module: propModule }) {
  const { 
    modules, 
    selectedFile, 
    setSelectedFile,
    updateFileContent,
    createFolder,
    createFile,
    deleteItem,
    renameItem,
    currentModule
  } = useStore()
  
  const module = propModule || currentModule
  
  const [content, setContent] = useState('')
  const [showNewFolder, setShowNewFolder] = useState(false)
  const [showNewFile, setShowNewFile] = useState(false)
  const [newName, setNewName] = useState('')
  const [isPreview, setIsPreview] = useState(false)
  const [saveMessage, setSaveMessage] = useState('')

  const currentData = modules[module]

  useEffect(() => {
    setSelectedFile(null)
    setContent('')
    setIsPreview(false)
    setSaveMessage('')
  }, [module])

  const handleSelect = (item) => {
    if (item.type === 'file') {
      setSelectedFile(item)
      setContent(item.content || '')
      setIsPreview(false)
      setSaveMessage('')
    }
  }

  const handleSave = (newContent) => {
    if (selectedFile) {
      updateFileContent(selectedFile.id, newContent)
      setSaveMessage('保存成功!')
      setTimeout(() => setSaveMessage(''), 2000)
    }
  }

  const handleContentChange = (newContent) => {
    setContent(newContent)
    setSaveMessage('')
  }

  const handleCreateFolder = (parentId, name) => {
    createFolder(parentId || module, name)
  }

  const handleCreateFile = (parentId, name) => {
    createFile(parentId || module, name)
  }

  const handleCreateFolderRoot = () => {
    if (newName.trim()) {
      createFolder(module, newName.trim())
      setNewName('')
      setShowNewFolder(false)
    }
  }

  const handleCreateFileRoot = () => {
    if (newName.trim()) {
      const fileName = newName.trim().endsWith('.md') ? newName.trim() : newName.trim() + '.md'
      createFile(module, fileName)
      setNewName('')
      setShowNewFile(false)
    }
  }

  return (
    <div className="h-full flex">
      <aside className="w-64 border-r bg-white p-3 overflow-y-auto shrink-0 flex flex-col">
        <div className="flex items-center gap-2 mb-3 pb-2 border-b">
          <button 
            onClick={() => setShowNewFolder(true)}
            className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 bg-orange/10 text-orange rounded-lg text-sm hover:bg-orange/20 transition-colors"
          >
            <FolderPlus size={14} />
            新建文件夹
          </button>
          <button 
            onClick={() => setShowNewFile(true)}
            className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 bg-accent/10 text-accent rounded-lg text-sm hover:bg-accent/20 transition-colors"
          >
            <FilePlus size={14} />
            新建文件
          </button>
        </div>

        {showNewFolder && (
          <div className="flex items-center gap-1 mb-2">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="文件夹名称"
              className="text-sm px-2 py-1 border rounded flex-1"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCreateFolderRoot()
                if (e.key === 'Escape') {
                  setShowNewFolder(false)
                  setNewName('')
                }
              }}
            />
            <button onClick={handleCreateFolderRoot} className="text-green-500 p-1">
              <Save size={14} />
            </button>
            <button onClick={() => {
              setShowNewFolder(false)
              setNewName('')
            }} className="text-red-500 p-1">
              <X size={14} />
            </button>
          </div>
        )}

        {showNewFile && (
          <div className="flex items-center gap-1 mb-2">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="文件名 (xxx.md)"
              className="text-sm px-2 py-1 border rounded flex-1"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCreateFileRoot()
                if (e.key === 'Escape') {
                  setShowNewFile(false)
                  setNewName('')
                }
              }}
            />
            <button onClick={handleCreateFileRoot} className="text-green-500 p-1">
              <Save size={14} />
            </button>
            <button onClick={() => {
              setShowNewFile(false)
              setNewName('')
            }} className="text-red-500 p-1">
              <X size={14} />
            </button>
          </div>
        )}

        <div className="flex-1 overflow-y-auto">
          <FileTree 
            items={currentData?.children || []}
            onSelect={handleSelect}
            selectedId={selectedFile?.id}
            onCreateFolder={handleCreateFolder}
            onCreateFile={handleCreateFile}
            onDelete={deleteItem}
            onRename={renameItem}
          />
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        {selectedFile ? (
          <>
            <div className="h-12 border-b flex items-center justify-between px-4 bg-white">
              <div className="flex items-center gap-3">
                <h2 className="font-medium">{selectedFile.name}</h2>
                <span className="text-xs text-gray-400">
                  {isPreview ? '预览模式' : '编辑模式'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setIsPreview(!isPreview)}
                  className={`px-3 py-1.5 rounded-lg text-sm flex items-center gap-1 transition-colors ${
                    isPreview 
                      ? 'bg-secondary text-white' 
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {isPreview ? <><Edit2 size={14} /> 编辑</> : <><Eye size={14} /> 预览</>}
                </button>
                <button 
                  onClick={() => handleSave(content)}
                  className="px-4 py-1.5 bg-accent text-white rounded-lg text-sm hover:bg-accent/90 transition-colors flex items-center gap-1"
                >
                  <Save size={14} />
                  {saveMessage || '保存'}
                </button>
              </div>
            </div>
            <Editor 
              content={content}
              onChange={handleContentChange}
              onSave={handleSave}
              isPreview={isPreview}
              onTogglePreview={() => setIsPreview(!isPreview)}
            />
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-400">
            <div className="text-center">
              <p className="text-4xl mb-4">🐕</p>
              <p>选择一个文件开始编辑</p>
              <p className="text-sm mt-2">或创建新的文件夹和文件</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default function KnowledgePage({ forceModule }) {
  return <PageContent module={forceModule} />
}
