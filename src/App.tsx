import { Route, Routes } from 'react-router'
import RequireAuth from './auth/RequireAuth'
import Layout from './components/Layout'
import SpaceLayout from './components/SpaceLayout'
import DownloadPage from './pages/DownloadPage'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import MySpacePage from './pages/MySpacePage'
import NotFoundPage from './pages/NotFoundPage'
import RegisterPage from './pages/RegisterPage'

/** Les routes : quelle page afficher pour quelle adresse. */
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/d/:token" element={<DownloadPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
      {/* Pages réservées aux utilisateurs connectés. */}
      <Route element={<RequireAuth />}>
        <Route element={<SpaceLayout />}>
          <Route path="/mon-espace" element={<MySpacePage />} />
        </Route>
      </Route>
    </Routes>
  )
}
