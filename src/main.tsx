import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import DeviceTrackers from './DeviceTrackers'
import FirstRunPermissions from './FirstRunPermissions'
import { emptyHealthAssessment } from './health'
import './styles.css'

// Keep the existing app profile model, but don't block a new user behind an extensive medical questionnaire.
// This neutral default is not a medical assessment; users can still change health preferences from the app.
try {
  const saved = localStorage.getItem('fpa-profile')
  const profile = saved ? JSON.parse(saved) as Record<string, unknown> : null
  if (!profile?.healthAssessment) {
    localStorage.setItem('fpa-profile', JSON.stringify({ ...(profile ?? {}), ...(!profile ? {} : {}), healthAssessment: { ...emptyHealthAssessment, completedAt: new Date().toISOString() } }))
  }
} catch {
  // App storage fallback remains available if browser storage is disabled or corrupt.
}

function FitnessApp() {
  return <>
    <FirstRunPermissions />
    <App />
    <details className="device-tracker-dock">
      <summary>Device steps &amp; water</summary>
      <DeviceTrackers />
    </details>
  </>
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <FitnessApp />
  </React.StrictMode>,
)
