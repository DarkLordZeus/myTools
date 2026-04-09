import './App.css'
import { useMemo, useState } from 'react'
import { tools, type ToolId } from './tools/registry'

function App() {
  const [activeToolId, setActiveToolId] = useState<ToolId>('medium')

  const activeTool = useMemo(
    () => tools.find((t) => t.id === activeToolId) ?? tools[0],
    [activeToolId],
  )
  const ActiveTool = activeTool.Component

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <div className="brand__title">MyTools</div>
          <div className="brand__sub">Simple link + dev helpers</div>
        </div>

        <nav className="tabs" aria-label="Tools">
          {tools.map((t) => (
            <button
              key={t.id}
              type="button"
              className={t.id === activeToolId ? 'tab tab--active' : 'tab'}
              onClick={() => setActiveToolId(t.id)}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="main">
        <section className="panel">
          <header className="panel__header">
            <h1 className="panel__title">{activeTool.label}</h1>
            {activeTool.description ? (
              <p className="panel__desc">{activeTool.description}</p>
            ) : null}
          </header>

          <ActiveTool />
        </section>
      </main>

      <footer className="footer">
        <span>Built with React + Vite.</span>
      </footer>
    </div>
  )
}

export default App
