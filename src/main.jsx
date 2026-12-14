import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './App.css'
import { initializeStore } from './services/storeService'

const root = createRoot(document.getElementById('root'))

async function startApp() {
  root.render(<main className="container not-found" role="status">Loading store data…</main>)

  try {
    await initializeStore()
    const { default: App } = await import('./App.jsx')
    root.render(<StrictMode><App /></StrictMode>)
  } catch (error) {
    console.error('Failed to load store data', error)
    root.render(
      <main className="container not-found" role="alert">
        <h1>تعذر تحميل بيانات المتجر / Unable to load store data</h1>
        <p>تحقق من اتصال الإنترنت وإتاحة مستودع البيانات للعامة.</p>
        <button className="button button-dark" onClick={startApp}>إعادة المحاولة / Retry</button>
      </main>,
    )
  }
}

startApp()
