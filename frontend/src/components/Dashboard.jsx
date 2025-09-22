import { Shield, AlertTriangle, CheckCircle, Activity, Target, Zap } from 'lucide-react'

function Dashboard({ stats }) {
  if (!stats) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="cyber-card animate-pulse">
              <div className="h-16 bg-cyber-blue/10 rounded"></div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  const attackRate = ((stats.prediction_breakdown['DDoS Attack'] || 0) / stats.total_predictions * 100).toFixed(1)
  const benignRate = ((stats.prediction_breakdown['Benign Traffic'] || 0) / stats.total_predictions * 100).toFixed(1)

  return (
    <div className="space-y-6">
      {/* Hero Section */}
      <div className="cyber-card bg-gradient-to-r from-cyber-blue/10 to-cyber-purple/10">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold mb-2">Security Command Center</h2>
            <p className="text-gray-400">Real-time DDoS detection and network monitoring</p>
          </div>
          <Shield className="h-16 w-16 text-cyber-blue opacity-50" />
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="cyber-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Total Predictions</p>
              <p className="text-2xl font-bold text-cyber-blue">{stats.total_predictions.toLocaleString()}</p>
            </div>
            <Activity className="h-8 w-8 text-cyber-blue" />
          </div>
        </div>

        <div className="cyber-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Attack Rate</p>
              <p className="text-2xl font-bold text-cyber-red">{attackRate}%</p>
            </div>
            <AlertTriangle className="h-8 w-8 text-cyber-red" />
          </div>
        </div>

        <div className="cyber-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Benign Traffic</p>
              <p className="text-2xl font-bold text-cyber-green">{benignRate}%</p>
            </div>
            <CheckCircle className="h-8 w-8 text-cyber-green" />
          </div>
        </div>

        <div className="cyber-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">System Status</p>
              <p className="text-2xl font-bold text-cyber-green">Online</p>
            </div>
            <Zap className="h-8 w-8 text-cyber-green" />
          </div>
        </div>
      </div>

      {/* Detection Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="cyber-card">
          <h3 className="text-lg font-semibold mb-4 flex items-center">
            <Target className="h-5 w-5 text-cyber-blue mr-2" />
            Detection Summary
          </h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-400">DDoS Attacks Detected</span>
              <span className="text-cyber-red font-semibold">
                {stats.prediction_breakdown['DDoS Attack'] || 0}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Benign Traffic</span>
              <span className="text-cyber-green font-semibold">
                {stats.prediction_breakdown['Benign Traffic'] || 0}
              </span>
            </div>
            <div className="pt-4 border-t border-cyber-blue/20">
              <div className="flex justify-between items-center">
                <span className="text-gray-400">Current Model</span>
                <span className="text-cyber-blue font-semibold">
                  {stats.rotation_mode || 'Ensemble'}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="cyber-card">
          <h3 className="text-lg font-semibold mb-4 flex items-center">
            <Activity className="h-5 w-5 text-cyber-blue mr-2" />
            Recent Activity
          </h3>
          <div className="space-y-3">
            {stats.recent_activity && stats.recent_activity.slice(0, 5).map((activity, index) => (
              <div key={index} className="flex items-center justify-between py-2 border-b border-cyber-blue/10 last:border-b-0">
                <div className="flex items-center space-x-3">
                  <div className={`w-2 h-2 rounded-full ${
                    activity.prediction === 'DDoS Attack' ? 'bg-cyber-red' : 'bg-cyber-green'
                  }`}></div>
                  <span className="text-sm text-gray-300">
                    {activity.prediction}
                  </span>
                </div>
                <div className="text-right">
                  <div className="text-sm text-cyber-blue">
                    {(activity.confidence * 100).toFixed(1)}%
                  </div>
                  <div className="text-xs text-gray-500">
                    {new Date(activity.timestamp).toLocaleTimeString()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Model Usage Stats */}
      {stats.current_session_usage && (
        <div className="cyber-card">
          <h3 className="text-lg font-semibold mb-4 flex items-center">
            <Zap className="h-5 w-5 text-cyber-blue mr-2" />
            Model Usage Statistics
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {Object.entries(stats.current_session_usage).map(([model, count]) => (
              <div key={model} className="bg-cyber-dark/50 rounded-lg p-4">
                <p className="text-sm text-gray-400">{model}</p>
                <p className="text-xl font-bold text-cyber-blue">{count}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default Dashboard
