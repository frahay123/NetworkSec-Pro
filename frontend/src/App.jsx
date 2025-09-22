import { useState, useEffect } from 'react'
import axios from 'axios'
import { Shield, Activity, AlertTriangle, CheckCircle, Zap, Database, BarChart3 } from 'lucide-react'
import Dashboard from './components/Dashboard'
import PredictionForm from './components/PredictionForm'
import Stats from './components/Stats'
import './App.css'

const API_BASE = 'http://localhost:8000'

function App() {
  const [currentView, setCurrentView] = useState('dashboard')
  const [apiStatus, setApiStatus] = useState('checking')
  const [stats, setStats] = useState(null)

  useEffect(() => {
    checkApiStatus()
    if (apiStatus === 'online') {
      fetchStats()
    }
  }, [apiStatus])

  const checkApiStatus = async () => {
    try {
      const response = await axios.get(`${API_BASE}/health`)
      setApiStatus(response.data.status === 'healthy' ? 'online' : 'offline')
    } catch (error) {
      setApiStatus('offline')
    }
  }

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API_BASE}/database/stats`)
      setStats(response.data)
    } catch (error) {
      console.error('Failed to fetch stats:', error)
    }
  }

  return (
    <div style={{ minHeight: '100vh' }}>
      {/* Header */}
      <header className="header">
        <div className="header-content">
          <div className="logo-section">
            <Shield className="text-blue-500" size={32} />
            <div>
              <h1 className="logo-title">NetworkSec Pro</h1>
              <p className="logo-subtitle">DDoS Detection Platform</p>
            </div>
          </div>
          
          <div className="nav-section">
            <div className="status-indicator">
              <div className={`status-dot ${apiStatus === 'online' ? 'status-online' : 'status-attack'}`}></div>
              <span>API {apiStatus === 'online' ? 'Online' : 'Offline'}</span>
            </div>
            
            <nav className="nav-menu">
              <button
                onClick={() => setCurrentView('dashboard')}
                className={`nav-button ${currentView === 'dashboard' ? 'active' : ''}`}
              >
                <BarChart3 size={16} />
                Dashboard
              </button>
              <button
                onClick={() => setCurrentView('predict')}
                className={`nav-button ${currentView === 'predict' ? 'active' : ''}`}
              >
                <Zap size={16} />
                Analyze Flow
              </button>
              <button
                onClick={() => setCurrentView('stats')}
                className={`nav-button ${currentView === 'stats' ? 'active' : ''}`}
              >
                <Database size={16} />
                Statistics
              </button>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="main-content">
        {apiStatus === 'offline' && (
          <div className="alert alert-error">
            <AlertTriangle size={20} className="text-red-500" />
            <div>
              <h3 className="text-red-500 font-medium">API Connection Failed</h3>
              <p className="text-gray-400 text-sm mt-1">
                Make sure the FastAPI backend is running on http://localhost:8000
              </p>
              <button 
                onClick={checkApiStatus}
                className="cyber-button mt-2"
                style={{ fontSize: '12px', padding: '4px 12px' }}
              >
                Retry Connection
              </button>
            </div>
          </div>
        )}

        {currentView === 'dashboard' && <Dashboard stats={stats} />}
        {currentView === 'predict' && <PredictionForm apiStatus={apiStatus} onUpdate={fetchStats} />}
        {currentView === 'stats' && <Stats stats={stats} />}
      </main>

      {/* Footer */}
      <footer style={{ 
        background: 'rgba(30, 41, 59, 0.3)', 
        borderTop: '1px solid rgba(14, 165, 233, 0.1)', 
        marginTop: '48px' 
      }}>
        <div className="main-content" style={{ paddingTop: '16px', paddingBottom: '16px' }}>
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-400">
              © 2024 NetworkSec Pro - DDoS Detection Platform
            </p>
            <div className="flex items-center space-x-4 text-xs text-gray-500">
              <span>FastAPI Backend</span>
              <span>•</span>
              <span>React Frontend</span>
              <span>•</span>
              <span>ML Ensemble</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default App