import { Database, BarChart, TrendingUp, Users, Clock, Target } from 'lucide-react'

function Stats({ stats }) {
  if (!stats) {
    return (
      <div className="space-y-6">
        <div className="cyber-card animate-pulse">
          <div className="h-8 bg-cyber-blue/10 rounded mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-4 bg-cyber-blue/10 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  const attackCount = stats.prediction_breakdown['DDoS Attack'] || 0
  const benignCount = stats.prediction_breakdown['Benign Traffic'] || 0
  const attackRate = ((attackCount / stats.total_predictions) * 100).toFixed(2)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="cyber-card bg-gradient-to-r from-cyber-green/10 to-cyber-blue/10">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold mb-2">System Statistics</h2>
            <p className="text-gray-400">Comprehensive analytics and performance metrics</p>
          </div>
          <Database className="h-16 w-16 text-cyber-green opacity-50" />
        </div>
      </div>

      {/* Overall Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="cyber-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Total Predictions</h3>
            <BarChart className="h-5 w-5 text-cyber-blue" />
          </div>
          <div className="text-3xl font-bold text-cyber-blue mb-2">
            {stats.total_predictions.toLocaleString()}
          </div>
          <p className="text-sm text-gray-400">Network flows analyzed</p>
        </div>

        <div className="cyber-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Attack Detection</h3>
            <Target className="h-5 w-5 text-cyber-red" />
          </div>
          <div className="text-3xl font-bold text-cyber-red mb-2">
            {attackCount.toLocaleString()}
          </div>
          <p className="text-sm text-gray-400">{attackRate}% attack rate</p>
        </div>

        <div className="cyber-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Clean Traffic</h3>
            <TrendingUp className="h-5 w-5 text-cyber-green" />
          </div>
          <div className="text-3xl font-bold text-cyber-green mb-2">
            {benignCount.toLocaleString()}
          </div>
          <p className="text-sm text-gray-400">
            {((benignCount / stats.total_predictions) * 100).toFixed(2)}% benign rate
          </p>
        </div>
      </div>

      {/* Detailed Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="cyber-card">
          <h3 className="text-lg font-semibold mb-4 flex items-center">
            <BarChart className="h-5 w-5 text-cyber-blue mr-2" />
            Prediction Breakdown
          </h3>
          <div className="space-y-4">
            {Object.entries(stats.prediction_breakdown).map(([type, count]) => {
              const percentage = ((count / stats.total_predictions) * 100).toFixed(1)
              const isAttack = type === 'DDoS Attack'
              
              return (
                <div key={type} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">{type}</span>
                    <span className={`font-semibold ${isAttack ? 'text-cyber-red' : 'text-cyber-green'}`}>
                      {count.toLocaleString()} ({percentage}%)
                    </span>
                  </div>
                  <div className="w-full bg-cyber-dark rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${isAttack ? 'bg-cyber-red' : 'bg-cyber-green'}`}
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {stats.database_model_usage && (
          <div className="cyber-card">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <Users className="h-5 w-5 text-cyber-blue mr-2" />
              Model Usage (Database)
            </h3>
            <div className="space-y-3">
              {Object.entries(stats.database_model_usage).map(([model, count]) => {
                const percentage = ((count / stats.total_predictions) * 100).toFixed(1)
                
                return (
                  <div key={model} className="flex justify-between items-center py-2 border-b border-cyber-blue/10 last:border-b-0">
                    <span className="text-gray-300">{model}</span>
                    <div className="text-right">
                      <div className="text-cyber-blue font-semibold">{count.toLocaleString()}</div>
                      <div className="text-xs text-gray-500">{percentage}%</div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>

      {/* Current Session Stats */}
      {stats.current_session_usage && (
        <div className="cyber-card">
          <h3 className="text-lg font-semibold mb-4 flex items-center">
            <Clock className="h-5 w-5 text-cyber-blue mr-2" />
            Current Session Usage
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {Object.entries(stats.current_session_usage).map(([model, count]) => (
              <div key={model} className="bg-cyber-dark/50 rounded-lg p-4 text-center">
                <div className="text-sm text-gray-400 mb-1">{model}</div>
                <div className="text-2xl font-bold text-cyber-blue">{count}</div>
                <div className="text-xs text-gray-500">predictions</div>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-cyber-blue/20">
            <p className="text-sm text-gray-400">
              Current rotation mode: <span className="text-cyber-blue font-semibold">{stats.rotation_mode}</span>
            </p>
          </div>
        </div>
      )}

      {/* Recent Activity */}
      {stats.recent_activity && (
        <div className="cyber-card">
          <h3 className="text-lg font-semibold mb-4 flex items-center">
            <Clock className="h-5 w-5 text-cyber-blue mr-2" />
            Recent Activity ({stats.recent_activity.length} latest)
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-cyber-blue/20">
                  <th className="text-left py-2 text-sm font-medium text-gray-400">Time</th>
                  <th className="text-left py-2 text-sm font-medium text-gray-400">Prediction</th>
                  <th className="text-left py-2 text-sm font-medium text-gray-400">Confidence</th>
                  <th className="text-left py-2 text-sm font-medium text-gray-400">Model</th>
                </tr>
              </thead>
              <tbody>
                {stats.recent_activity.map((activity, index) => (
                  <tr key={index} className="border-b border-cyber-blue/10 last:border-b-0">
                    <td className="py-2 text-sm text-gray-300">
                      {new Date(activity.timestamp).toLocaleTimeString()}
                    </td>
                    <td className="py-2">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                        activity.prediction === 'DDoS Attack' 
                          ? 'bg-cyber-red/20 text-cyber-red' 
                          : 'bg-cyber-green/20 text-cyber-green'
                      }`}>
                        {activity.prediction}
                      </span>
                    </td>
                    <td className="py-2 text-sm">
                      <span className="text-cyber-blue font-medium">
                        {(activity.confidence * 100).toFixed(1)}%
                      </span>
                    </td>
                    <td className="py-2 text-sm text-gray-400">
                      {activity.model_used}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

export default Stats
