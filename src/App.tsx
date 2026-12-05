import { Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from './components/AppLayout'
import { Archived } from './pages/Archived'
import { Dashboard } from './pages/Dashboard'
import { IdeasPage } from './pages/ideas/IdeasPage'
import { Board } from './pages/projects/tabs/Board'
import { Canvas } from './pages/projects/tabs/Canvas'
import { Overview } from './pages/projects/tabs/Overview'
import { Roadmap } from './pages/projects/tabs/Roadmap'
import { ProjectDetailLayout } from './pages/projects/ProjectDetailLayout'
import { ProjectsPage } from './pages/projects/ProjectsPage'
import { PresentationMode } from './pages/PresentationMode'
import { DemandasPage } from './pages/hub/DemandasPage'
import { HubHome } from './pages/hub/HubHome'
import { RotinaPage } from './pages/rotina/RotinaPage'
import { Login } from './pages/Login'
import { RequireAuth } from './auth/RequireAuth'

function App() {
  return (
    <Routes>
      <Route path="login" element={<Login />} />

      <Route element={<RequireAuth />}>
        <Route index element={<HubHome />} />
        <Route path="demandas" element={<DemandasPage />} />
        <Route path="rotina" element={<RotinaPage />} />

        <Route path="gerenciador/apresentacao" element={<PresentationMode />} />
        <Route path="gerenciador" element={<AppLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="ideias" element={<IdeasPage />} />
          <Route path="projetos" element={<ProjectsPage />} />
          <Route path="projetos/:projectId" element={<ProjectDetailLayout />}>
            <Route index element={<Overview />} />
            <Route path="canvas" element={<Canvas />} />
            <Route path="roadmap" element={<Roadmap />} />
            <Route path="board" element={<Board />} />
            {/* abas antigas: redirecionam para o roadmap */}
            <Route path="backlog" element={<Navigate to="../roadmap" replace />} />
            <Route path="milestones" element={<Navigate to="../roadmap" replace />} />
            <Route path="decisoes" element={<Navigate to="../roadmap" replace />} />
          </Route>
          <Route path="arquivados" element={<Archived />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
