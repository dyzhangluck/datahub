import { useParams } from 'react-router-dom'
import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import Trash from './pages/Trash'
import Knowledge from './pages/Knowledge'

function DynamicModule() {
  const { moduleId } = useParams()
  return <Knowledge forceModule={moduleId} />
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Navigate to="/knowledge" replace />} />
        <Route path="trash" element={<Trash />} />
        <Route path=":moduleId" element={<DynamicModule />} />
      </Route>
    </Routes>
  )
}

export default App
