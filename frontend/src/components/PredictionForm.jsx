import { useState } from 'react'
import axios from 'axios'
import { Send, AlertTriangle, CheckCircle, Loader, Zap, FileText } from 'lucide-react'

const API_BASE = 'http://localhost:8000'

// Sample attack patterns for quick testing
const SAMPLE_PATTERNS = {
  'HTTP Flood Attack': [80.0, 1293792.0, 3.0, 7.0, 26.0, 11607.0, 20.0, 0.0, 8.666666667, 10.26320288, 5840.0, 0.0, 1658.142857, 2137.29708, 8991.398927, 7.72921768, 143754.6667, 430865.8067, 1292730.0, 2.0, 747.0, 373.5, 523.9661249, 744.0, 3.0, 1293746.0, 215624.3333, 527671.9348, 1292730.0, 2.0, 0.0, 0.0, 0.0, 0.0, 72.0, 152.0, 2.318765304, 5.410452376, 0.0, 5840.0, 1057.545455, 1853.437529, 3435230.673, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 2.0, 1163.3, 8.666666667, 1658.142857, 72.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 3.0, 26.0, 7.0, 11607.0, 8192.0, 229.0, 2.0, 20.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0],
  'SYN Flood Attack': [80.0, 15000.0, 200.0, 0.0, 12000.0, 0.0, 60.0, 60.0, 60.0, 0.0, 0.0, 0.0, 0.0, 0.0, 800000.0, 13333.33, 75.0, 25.0, 300.0, 1.0, 200.0, 100.0, 100.0, 200.0, 0.0, 15000.0, 75.0, 50.0, 300.0, 1.0, 0.0, 0.0, 0.0, 0.0, 120.0, 200.0, 1.5, 2.5, 0.0, 12000.0, 800.0, 500.0, 4000000.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 0.0, 800.0, 60.0, 75.0, 120.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 200.0, 12000.0, 0.0, 0.0, 4000.0, 100.0, 0.0, 60.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0],
  'Normal HTTPS Traffic': [443.0, 52.0, 1.0, 1.0, 6.0, 6.0, 6.0, 6.0, 6.0, 0.0, 0.0, 0.0, 0.0, 0.0, 230769.23, 38461.54, 52.0, 0.0, 52.0, 52.0, 1.0, 0.5, 0.5, 1.0, 1.0, 52.0, 52.0, 0.0, 52.0, 52.0, 0.0, 0.0, 0.0, 0.0, 12.0, 12.0, 1.0, 0.0, 0.0, 12.0, 0.23, 0.0, 0.72, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.23, 6.0, 52.0, 12.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 1.0, 6.0, 1.0, 6.0, 0.0, 0.0, 1.0, 6.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0],
  'Normal HTTP Traffic': [80.0, 1500.0, 5.0, 5.0, 2500.0, 2000.0, 500.0, 50.0, 500.0, 200.0, 0.0, 0.0, 0.0, 0.0, 1666.67, 6.67, 300.0, 150.0, 800.0, 10.0, 5.0, 2.5, 1.5, 5.0, 5.0, 1500.0, 300.0, 100.0, 800.0, 10.0, 0.0, 0.0, 0.0, 0.0, 1000.0, 2500.0, 2.5, 5.0, 0.0, 4500.0, 3.0, 2.0, 4500.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 5.0, 3.0, 500.0, 300.0, 1000.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 5.0, 2500.0, 5.0, 2000.0, 1000.0, 250.0, 5.0, 500.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]
}

function PredictionForm({ apiStatus, onUpdate }) {
  const [features, setFeatures] = useState('')
  const [prediction, setPrediction] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handlePredict = async (e) => {
    e.preventDefault()
    
    if (apiStatus !== 'online') {
      setError('API is not available. Please check the backend connection.')
      return
    }

    setLoading(true)
    setError('')
    setPrediction(null)

    try {
      let featureArray
      
      if (features.trim().startsWith('[') && features.trim().endsWith(']')) {
        // Parse as JSON array
        featureArray = JSON.parse(features.trim())
      } else {
        // Parse as comma-separated values
        featureArray = features.split(',').map(f => parseFloat(f.trim())).filter(f => !isNaN(f))
      }

      if (featureArray.length !== 78) {
        setError(`Expected 78 features, but got ${featureArray.length}. Please provide exactly 78 network flow features.`)
        setLoading(false)
        return
      }

      const response = await axios.post(`${API_BASE}/predict`, {
        features: featureArray
      })

      setPrediction(response.data)
      if (onUpdate) onUpdate()
      
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Prediction failed')
    } finally {
      setLoading(false)
    }
  }

  const loadSamplePattern = (patternName) => {
    const pattern = SAMPLE_PATTERNS[patternName]
    setFeatures(JSON.stringify(pattern))
    setPrediction(null)
    setError('')
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="cyber-card bg-gradient-to-r from-cyber-purple/10 to-cyber-blue/10">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold mb-2">Network Flow Analysis</h2>
            <p className="text-gray-400">Analyze network flows for DDoS attack detection</p>
          </div>
          <Zap className="h-16 w-16 text-cyber-purple opacity-50" />
        </div>
      </div>

      {/* Sample Patterns */}
      <div className="cyber-card">
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <FileText className="h-5 w-5 text-cyber-blue mr-2" />
          Quick Test Patterns
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {Object.keys(SAMPLE_PATTERNS).map((patternName) => (
            <button
              key={patternName}
              onClick={() => loadSamplePattern(patternName)}
              className={`p-3 rounded-lg border transition-all ${
                patternName.includes('Attack') 
                  ? 'border-cyber-red/30 bg-cyber-red/5 hover:bg-cyber-red/10 text-cyber-red'
                  : 'border-cyber-green/30 bg-cyber-green/5 hover:bg-cyber-green/10 text-cyber-green'
              }`}
            >
              <div className="text-sm font-medium">{patternName}</div>
              <div className="text-xs opacity-70 mt-1">
                {patternName.includes('Attack') ? 'Malicious Pattern' : 'Benign Pattern'}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Prediction Form */}
      <form onSubmit={handlePredict} className="cyber-card">
        <h3 className="text-lg font-semibold mb-4">Network Flow Features</h3>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Feature Vector (78 values)
            </label>
            <textarea
              value={features}
              onChange={(e) => setFeatures(e.target.value)}
              placeholder="Enter 78 comma-separated values or JSON array: [80.0, 1293792.0, 3.0, ...]"
              className="w-full h-32 bg-cyber-dark border border-cyber-blue/30 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-cyber-blue font-mono text-sm"
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              Provide exactly 78 network flow features. Use sample patterns above for quick testing.
            </p>
          </div>

          <div className="flex items-center space-x-4">
            <button
              type="submit"
              disabled={loading || apiStatus !== 'online'}
              className="cyber-button flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? <Loader className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              <span>{loading ? 'Analyzing...' : 'Analyze Flow'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setFeatures('')
                setPrediction(null)
                setError('')
              }}
              className="px-4 py-2 border border-cyber-blue/30 text-cyber-blue rounded-lg hover:bg-cyber-blue/10 transition-colors"
            >
              Clear
            </button>
          </div>
        </div>
      </form>

      {/* Error Display */}
      {error && (
        <div className="cyber-card bg-cyber-red/10 border-cyber-red/30">
          <div className="flex items-start space-x-3">
            <AlertTriangle className="h-5 w-5 text-cyber-red mt-0.5" />
            <div>
              <h4 className="text-cyber-red font-medium">Analysis Error</h4>
              <p className="text-gray-300 text-sm mt-1">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Prediction Result */}
      {prediction && (
        <div className={`cyber-card ${
          prediction.prediction === 'DDoS Attack' 
            ? 'bg-cyber-red/10 border-cyber-red/30' 
            : 'bg-cyber-green/10 border-cyber-green/30'
        }`}>
          <div className="flex items-start justify-between">
            <div className="flex items-start space-x-3">
              {prediction.prediction === 'DDoS Attack' ? (
                <AlertTriangle className="h-6 w-6 text-cyber-red mt-1" />
              ) : (
                <CheckCircle className="h-6 w-6 text-cyber-green mt-1" />
              )}
              <div>
                <h4 className={`text-lg font-bold ${
                  prediction.prediction === 'DDoS Attack' ? 'text-cyber-red' : 'text-cyber-green'
                }`}>
                  {prediction.prediction}
                </h4>
                <p className="text-gray-300 text-sm mt-1">
                  Detected by {prediction.model_used} model
                </p>
                <p className="text-gray-400 text-xs mt-1">
                  {new Date(prediction.timestamp).toLocaleString()}
                </p>
              </div>
            </div>
            
            <div className="text-right">
              <div className={`text-2xl font-bold ${
                prediction.prediction === 'DDoS Attack' ? 'text-cyber-red' : 'text-cyber-green'
              }`}>
                {(prediction.confidence * 100).toFixed(1)}%
              </div>
              <div className="text-sm text-gray-400">Confidence</div>
            </div>
          </div>

          {/* Probability Breakdown */}
          <div className="mt-4 pt-4 border-t border-gray-600">
            <h5 className="text-sm font-medium text-gray-300 mb-2">Probability Breakdown</h5>
            <div className="space-y-2">
              {Object.entries(prediction.probabilities).map(([label, prob]) => (
                <div key={label} className="flex items-center justify-between">
                  <span className="text-sm text-gray-400">{label}</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-20 h-2 bg-cyber-dark rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${label === 'DDoS Attack' ? 'bg-cyber-red' : 'bg-cyber-green'}`}
                        style={{ width: `${prob * 100}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium w-12 text-right">
                      {(prob * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default PredictionForm
