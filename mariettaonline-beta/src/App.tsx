import { useState } from 'react'
import { PlannerView } from './components/Planner/PlannerView'
import { Presentation } from './components/Presentation/Presentation'
import { usePlannerStore } from './state/plannerStore'
import './App.css'

export default function App() {
  const [presenting, setPresenting] = useState(false)
  const plannedCount = usePlannerStore((s) => s.plannedIds.length)

  if (presenting) {
    return <Presentation initialIndex={0} onExit={() => setPresenting(false)} />
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Marietta Beta</h1>
        <button className="present-button" disabled={plannedCount === 0} onClick={() => setPresenting(true)}>
          Present
        </button>
      </header>
      <PlannerView />
    </div>
  )
}
