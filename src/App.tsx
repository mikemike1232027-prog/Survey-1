import { useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import SurveyList from './pages/SurveyList'
import TakeSurvey from './pages/TakeSurvey'
import ThankYou from './pages/ThankYou'
import Privacy from './pages/Privacy'
//import NotFound from './pages/NotFound'
//import Admin from './admin/Admin'
import LanguagePage from './pages/LanguagePage'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="surveys" element={<SurveyList />} />
          <Route path="survey" element={<TakeSurvey />} />
          <Route path="surveys/:id" element={<TakeSurvey />} />
          <Route path="thank-you" element={<ThankYou />} />
          <Route path="privacy" element={<Privacy />} />
          <Route path="language" element={<LanguagePage />} />
          {/* <Route path="admin/*" element={<Admin />} />
          <Route path="*" element={<NotFound />} /> */}
        </Route>
      </Routes>
    </>
  )
}
