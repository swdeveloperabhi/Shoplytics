import { useState, useEffect } from 'react'
import axios from 'axios'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts'
import { Activity, ShoppingBag, Users, TrendingUp } from 'lucide-react'

// Base URL for FastAPI backend
const API_URL = 'http://localhost:8000'

function App() {
  const [summary, setSummary] = useState(null)
  
  // Predictor States
  const [churnData, setChurnData] = useState({ age: 35, total_spend: 500, account_age_days: 100, last_login_days: 10 })
  const [churnResult, setChurnResult] = useState(null)
  const [churnLoading, setChurnLoading] = useState(false)

  const [purchaseData, setPurchaseData] = useState({ pages_visited: 5, session_duration: 600, items_in_cart: 2 })
  const [purchaseResult, setPurchaseResult] = useState(null)
  const [purchaseLoading, setPurchaseLoading] = useState(false)

  const [recommendUser, setRecommendUser] = useState(1)
  const [recommendResult, setRecommendResult] = useState(null)
  const [recommendLoading, setRecommendLoading] = useState(false)

  const [forecastDays] = useState(30)
  const [forecastResult, setForecastResult] = useState(null)

  useEffect(() => {
    // Fetch initial dashboard summary
    axios.get(`${API_URL}/analytics/summary`)
      .then(res => setSummary(res.data))
      .catch(err => console.error("Error fetching summary", err))
      
    // Fetch initial forecast
    fetchForecast(30)
  }, [])

  const fetchForecast = async (days) => {
    try {
      const res = await axios.get(`${API_URL}/sales-forecast?days_ahead=${days}`)
      const formattedData = res.data.forecast.map((val, i) => ({
        day: `Day ${i+1}`,
        predicted_sales: Math.round(val)
      }))
      setForecastResult(formattedData)
    } catch (err) {
      console.error(err)
    }
  }

  const handlePredictChurn = async (e) => {
    e.preventDefault()
    setChurnLoading(true)
    try {
      const res = await axios.post(`${API_URL}/predict-churn`, churnData)
      setChurnResult(res.data)
    } catch (err) {
      console.error(err)
    }
    setChurnLoading(false)
  }

  const handlePredictPurchase = async (e) => {
    e.preventDefault()
    setPurchaseLoading(true)
    try {
      const res = await axios.post(`${API_URL}/predict-purchase`, purchaseData)
      setPurchaseResult(res.data)
    } catch (err) {
      console.error(err)
    }
    setPurchaseLoading(false)
  }

  const handleRecommend = async (e) => {
    e.preventDefault()
    setRecommendLoading(true)
    try {
      const res = await axios.post(`${API_URL}/recommend-products?user_id=${recommendUser}`)
      setRecommendResult(res.data)
    } catch (err) {
      console.error(err)
    }
    setRecommendLoading(false)
  }

  return (
    <div className="app-container">
      <header>
        <h1>PredictCart AI</h1>
        <p>E-commerce Predictive Analytics Dashboard</p>
      </header>

      {summary && (
        <div className="stat-grid">
          <div className="stat-card">
            <Users size={24} color="var(--accent-color)" style={{marginBottom: '0.5rem'}}/>
            <div className="stat-value">{summary.total_users}</div>
            <div className="stat-label">Total Users</div>
          </div>
          <div className="stat-card">
            <ShoppingBag size={24} color="var(--success-color)" style={{marginBottom: '0.5rem'}}/>
            <div className="stat-value">${Math.round(summary.average_spend).toLocaleString()}</div>
            <div className="stat-label">Avg. User Spend</div>
          </div>
          <div className="stat-card">
            <Activity size={24} color="var(--warning-color)" style={{marginBottom: '0.5rem'}}/>
            <div className="stat-value">{summary.recent_sales ? summary.recent_sales.length : 0} Days</div>
            <div className="stat-label">Historical Data</div>
          </div>
        </div>
      )}

      <div className="analytics-grid">
        {/* Demand Forecasting Chart */}
        <div className="glass-panel" style={{ gridColumn: '1 / -1' }}>
          <h2><TrendingUp size={20} /> Demand Forecasting (Next {forecastDays} Days)</h2>
          <div className="chart-container">
            {forecastResult ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={forecastResult}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <XAxis dataKey="day" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }} 
                  />
                  <Line type="monotone" dataKey="predicted_sales" stroke="var(--accent-color)" strokeWidth={3} dot={{r: 4, fill: 'var(--bg-color)', strokeWidth: 2}} activeDot={{r: 6}} />
                </LineChart>
              </ResponsiveContainer>
            ) : <div className="loader" style={{marginTop: '100px'}}></div>}
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Churn Predictor */}
        <div className="glass-panel">
          <h2><Users size={20} /> Customer Churn Prediction</h2>
          <form onSubmit={handlePredictChurn}>
            <div className="form-group">
              <label>Age</label>
              <input type="number" className="form-input" value={churnData.age} onChange={e => setChurnData({...churnData, age: Number(e.target.value)})} />
            </div>
            <div className="form-group">
              <label>Total Spend ($)</label>
              <input type="number" className="form-input" value={churnData.total_spend} onChange={e => setChurnData({...churnData, total_spend: Number(e.target.value)})} />
            </div>
            <div className="form-group">
              <label>Days Since Last Login</label>
              <input type="number" className="form-input" value={churnData.last_login_days} onChange={e => setChurnData({...churnData, last_login_days: Number(e.target.value)})} />
            </div>
            <div className="form-group">
              <label>Account Age (Days)</label>
              <input type="number" className="form-input" value={churnData.account_age_days} onChange={e => setChurnData({...churnData, account_age_days: Number(e.target.value)})} />
            </div>
            <button type="submit" className="btn" disabled={churnLoading}>
              {churnLoading ? <div className="loader"></div> : 'Predict Churn Risk'}
            </button>
          </form>
          
          {churnResult && (
            <div className={`result-box ${churnResult.risk_level === 'High' ? 'high-risk' : churnResult.risk_level === 'Medium' ? 'medium-risk' : 'low-risk'}`}>
              <div className="result-title">Churn Probability</div>
              <div className="result-value">
                {(churnResult.churn_probability * 100).toFixed(1)}%
                <span className={`badge ${churnResult.risk_level === 'High' ? 'danger' : churnResult.risk_level === 'Medium' ? 'warning' : 'success'}`}>
                  {churnResult.risk_level} Risk
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Purchase Predictor */}
        <div className="glass-panel">
          <h2><ShoppingBag size={20} /> Live Session Purchase Prediction</h2>
          <form onSubmit={handlePredictPurchase}>
            <div className="form-group">
              <label>Pages Visited</label>
              <input type="number" className="form-input" value={purchaseData.pages_visited} onChange={e => setPurchaseData({...purchaseData, pages_visited: Number(e.target.value)})} />
            </div>
            <div className="form-group">
              <label>Session Duration (seconds)</label>
              <input type="number" className="form-input" value={purchaseData.session_duration} onChange={e => setPurchaseData({...purchaseData, session_duration: Number(e.target.value)})} />
            </div>
            <div className="form-group">
              <label>Items in Cart</label>
              <input type="number" className="form-input" value={purchaseData.items_in_cart} onChange={e => setPurchaseData({...purchaseData, items_in_cart: Number(e.target.value)})} />
            </div>
            <button type="submit" className="btn" disabled={purchaseLoading}>
              {purchaseLoading ? <div className="loader"></div> : 'Predict Purchase Logic'}
            </button>
          </form>

          {purchaseResult && (
            <div className={`result-box ${purchaseResult.likelihood === 'High' ? 'low-risk' : 'high-risk'}`}>
              <div className="result-title">Purchase Probability</div>
              <div className="result-value">
                {(purchaseResult.purchase_probability * 100).toFixed(1)}%
                <span className={`badge ${purchaseResult.likelihood === 'High' ? 'success' : 'danger'}`}>
                  {purchaseResult.likelihood} Likelihood
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Recommendation System */}
        <div className="glass-panel">
          <h2><Activity size={20} /> Product Recommendations</h2>
          <form onSubmit={handleRecommend}>
            <div className="form-group">
              <label>User ID</label>
              <input type="number" className="form-input" value={recommendUser} onChange={e => setRecommendUser(Number(e.target.value))} />
            </div>
            <button type="submit" className="btn" disabled={recommendLoading}>
              {recommendLoading ? <div className="loader"></div> : 'Get Recommendations'}
            </button>
          </form>

          {recommendResult && (
            <div className="result-box low-risk">
              <div className="result-title">Top Suggested Products</div>
              <ul className="product-list" style={{marginTop: '0.5rem'}}>
                {recommendResult.recommended_product_ids.map((id, idx) => (
                  <li key={idx} className="product-item">
                    <strong>#{id}</strong> Recommended Item
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default App
