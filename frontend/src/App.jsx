import { Routes, Route, Navigate } from 'react-router-dom'
import { CssBaseline, ThemeProvider, createTheme } from '@mui/material'
import './App.css'

// Public pages
import SurveyPage from './pages/SurveyPage.jsx'
import ResponsePage from './pages/ResponsePage.jsx'

// Admin pages and layout
import AdminLoginPage from './pages/admin/AdminLoginPage.jsx'
import AdminLayout from './pages/admin/AdminLayout.jsx'
import AdminHomePage from './pages/admin/AdminHomePage.jsx'
import AdminQuestionnairePage from './pages/admin/AdminQuestionnairePage.jsx'
import AdminResponsesPage from './pages/admin/AdminResponsesPage.jsx'

// Route protection
import PrivateRoute from './routes/PrivateRoute.jsx'

/**
 * App
 * Root component that defines the application theme and client-side routes.
 * Uses React Router for navigation and Material UI for consistent styling.
 */
function App() {
  /**
   * theme
   * Application-wide MUI theme instance to ensure consistent UI.
   */
  const theme = createTheme({
    palette: {
      mode: 'light',
      primary: { main: '#1976d2' },
      secondary: { main: '#9c27b0' },
      background: { default: '#f5f7fb' }
    }
  })

  return (
    <ThemeProvider theme={theme}>
      {/* CssBaseline applies sensible defaults across browsers */}
      <CssBaseline />
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<SurveyPage />} />
        <Route path="/r/:token" element={<ResponsePage />} />

        {/* Admin login route */}
        <Route path="/administration" element={<AdminLoginPage />} />

        {/* Admin protected routes */}
        <Route
          path="/admin"
          element={
            <PrivateRoute>
              <AdminLayout />
            </PrivateRoute>
          }
        >
          {/* Default admin landing */}
          <Route index element={<AdminHomePage />} />
          <Route path="home" element={<AdminHomePage />} />
          <Route path="questionnaire" element={<AdminQuestionnairePage />} />
          <Route path="responses" element={<AdminResponsesPage />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ThemeProvider>
  )
}

export default App
