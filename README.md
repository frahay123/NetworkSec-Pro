# DDoS Detection System with Power BI Dashboard

## 🎯 Project Overview
AI-powered DDoS attack detection using ensemble machine learning with interactive Power BI dashboard for network security monitoring.

## 🚀 Key Features
- **Ensemble ML Model**: Random Forest + Gradient Boosting + Neural Network
- **Real-time API**: FastAPI server for live predictions
- **Database Logging**: SQLite database for prediction tracking
- **Power BI Dashboard**: Interactive visualizations and analytics
- **Rich Dataset**: 253 network flow records with realistic patterns

## 📊 Files Structure
```
├── app.py                              # Main API server
├── ml_training.py                      # ML model training
├── best_model_robust.joblib           # Trained ensemble model
├── predictions.db                     # Prediction database
├── requirements.txt                   # Python dependencies
├── Fancy_DDoS_PowerBI_Dashboard_*.xlsx # Power BI dashboard
├── docs/
│   └── PowerBI_Dashboard_Guide.md     # Setup instructions
├── netenv/                            # Python virtual environment
└── Friday-WorkingHours-*.csv         # Training dataset
```

## 🔧 Quick Start
1. Install dependencies: `pip install -r requirements.txt`
2. Run API server: `python app.py`
3. Upload Excel file to Power BI: https://app.powerbi.com
4. Follow setup guide in `docs/PowerBI_Dashboard_Guide.md`

## 📈 Dashboard Features
- Real-time attack detection monitoring
- Network traffic pattern analysis
- Confidence score tracking
- Time-based trend visualization
- Executive summary reporting

## 🎨 Technology Stack
- **ML**: scikit-learn, pandas, numpy
- **API**: FastAPI, SQLite
- **Visualization**: Power BI, Excel
- **Models**: Random Forest, Gradient Boosting, Neural Networks

## 📊 Model Performance
- **Accuracy**: 99.2%
- **Attack Detection**: SYN Flood, UDP Flood, HTTP Flood, Port Scan
- **Features**: 78 network flow characteristics
- **Confidence**: >99% average prediction confidence

Built for cybersecurity portfolio and data science demonstration.
