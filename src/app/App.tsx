import { ShieldCheck } from 'lucide-react'
import './App.css'

function App() {
  return (
    <main className="landing-shell">
      <section className="landing-card" aria-labelledby="prototype-title">
        <div className="brand-mark" aria-hidden="true">
          <ShieldCheck size={30} strokeWidth={1.8} />
        </div>
        <p className="eyebrow">Tax workflow, thoughtfully connected</p>
        <h1 id="prototype-title">TaxFlow Prototype</h1>
        <p className="description">
          Candidate prototype using simulated tax and AI data.
        </p>
        <p className="disclosure">
          No real client information, tax calculations, or filing services are
          used.
        </p>
      </section>
    </main>
  )
}

export default App
