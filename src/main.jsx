import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './App.css'
import { initializeStore } from './services/storeService'

const root = createRoot(document.getElementById('root'))

function StoreLoadingScreen() {
  return (
    <main className="store-loading" role="status" aria-live="polite">
      <div className="store-loading-glow store-loading-glow-one" />
      <div className="store-loading-glow store-loading-glow-two" />
      <section className="store-loading-card">
        <div className="store-loading-mark">
          <span className="store-loading-spinner" />
          <img src="/images/logo.jpg" alt="" />
        </div>
        <p className="store-loading-brand">SADOON</p>
        <h1>لحظات ونفتح لك المتجر</h1>
        <p className="store-loading-copy">جارٍ تحميل المنتجات والأقسام والعروض</p>
        <div className="store-loading-track" aria-hidden="true"><span /></div>
        <div className="store-loading-state"><span /> جارٍ تجهيز المتجر</div>
      </section>
    </main>
  )
}

async function startApp() {
  root.render(<StoreLoadingScreen />)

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
