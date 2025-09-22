#!/usr/bin/env python3
"""
Validate the DDoS detection model to check for overfitting and data leakage
"""

import joblib
import pickle
import numpy as np
import pandas as pd
from sklearn.metrics import accuracy_score, f1_score, classification_report
from sklearn.model_selection import cross_val_score, StratifiedKFold
import matplotlib.pyplot as plt
import seaborn as sns

def load_model_and_data():
    """Load the trained model and preprocessing objects"""
    try:
        model = joblib.load('best_model_robust.joblib')
        
        with open('scaler.pkl', 'rb') as f:
            scaler = pickle.load(f)
        with open('label_encoder.pkl', 'rb') as f:
            label_encoder = pickle.load(f)
        with open('feature_names.pkl', 'rb') as f:
            feature_names = pickle.load(f)
            
        return model, scaler, label_encoder, feature_names
    except Exception as e:
        print(f"❌ Error loading model: {e}")
        return None, None, None, None

def generate_realistic_test_data(n_samples=100):
    """Generate realistic test data to validate the model"""
    np.random.seed(42)
    
    # Generate benign traffic patterns (80%)
    benign_samples = int(n_samples * 0.8)
    
    benign_data = []
    for i in range(benign_samples):
        # Normal HTTPS traffic pattern
        sample = [
            443,  # Destination Port (HTTPS)
            np.random.normal(5000, 2000),  # Flow Duration
            np.random.poisson(5),  # Total Fwd Packets
            np.random.poisson(5),  # Total Backward Packets
            np.random.normal(2000, 500),  # Total Length Fwd
            np.random.normal(1800, 400),  # Total Length Bwd
            np.random.normal(400, 100),  # Fwd Packet Length Max
            50,  # Fwd Packet Length Min
            np.random.normal(400, 50),  # Fwd Packet Length Mean
            np.random.normal(50, 20),  # Fwd Packet Length Std
        ]
        # Fill remaining 68 features with realistic values
        sample.extend([np.random.normal(0, 1) for _ in range(68)])
        benign_data.append(sample + [0])  # Label: 0 (Benign)
    
    # Generate attack traffic patterns (20%)
    attack_samples = n_samples - benign_samples
    
    attack_data = []
    for i in range(attack_samples):
        # DDoS attack pattern - higher volume, different characteristics
        sample = [
            80,  # Destination Port (HTTP)
            np.random.normal(1000, 500),  # Shorter Flow Duration
            np.random.poisson(50),  # High Fwd Packets
            np.random.poisson(2),  # Low Backward Packets
            np.random.normal(20000, 5000),  # High Total Length Fwd
            np.random.normal(200, 100),  # Low Total Length Bwd
            np.random.normal(500, 100),  # Fwd Packet Length Max
            60,  # Fwd Packet Length Min
            np.random.normal(400, 30),  # Fwd Packet Length Mean
            np.random.normal(30, 10),  # Fwd Packet Length Std
        ]
        # Fill remaining 68 features with attack-like values
        sample.extend([np.random.normal(2, 1) for _ in range(68)])
        attack_data.append(sample + [1])  # Label: 1 (Attack)
    
    # Combine and shuffle
    all_data = benign_data + attack_data
    np.random.shuffle(all_data)
    
    df = pd.DataFrame(all_data)
    return df.iloc[:, :-1], df.iloc[:, -1]  # Features, Labels

def validate_model_performance():
    """Comprehensive model validation"""
    print("🔍 DDOS Model Validation Report")
    print("=" * 50)
    
    # Load model
    model, scaler, label_encoder, feature_names = load_model_and_data()
    if model is None:
        return
    
    print(f"✅ Model loaded: {type(model).__name__}")
    print(f"📏 Features: {len(feature_names)}")
    
    # Generate test data
    print("\n📊 Generating realistic test data...")
    X_test, y_test = generate_realistic_test_data(200)
    
    # Apply preprocessing
    X_test_scaled = scaler.transform(X_test)
    
    # Make predictions
    predictions = model.predict(X_test_scaled)
    probabilities = model.predict_proba(X_test_scaled)
    
    # Calculate metrics
    accuracy = accuracy_score(y_test, predictions)
    f1 = f1_score(y_test, predictions, average='weighted')
    
    print(f"\n📈 Performance on Fresh Test Data:")
    print(f"   Accuracy: {accuracy:.4f} ({accuracy*100:.2f}%)")
    print(f"   F1-Score: {f1:.4f}")
    
    # Analyze confidence distribution
    max_probs = np.max(probabilities, axis=1)
    print(f"\n🎯 Confidence Analysis:")
    print(f"   Mean Confidence: {np.mean(max_probs):.4f}")
    print(f"   Min Confidence:  {np.min(max_probs):.4f}")
    print(f"   Max Confidence:  {np.max(max_probs):.4f}")
    print(f"   Std Confidence:  {np.std(max_probs):.4f}")
    
    # Count predictions with >99% confidence
    high_confidence = np.sum(max_probs > 0.99)
    print(f"   Predictions >99%: {high_confidence}/{len(max_probs)} ({high_confidence/len(max_probs)*100:.1f}%)")
    
    # Show classification report
    print(f"\n📋 Detailed Classification Report:")
    target_names = ['Benign Traffic', 'DDoS Attack']
    print(classification_report(y_test, predictions, target_names=target_names))
    
    # Check for suspiciously perfect predictions
    if high_confidence / len(max_probs) > 0.8:
        print("\n🚨 WARNING: Suspiciously High Confidence!")
        print("   This suggests possible data leakage or overfitting.")
        print("   Real-world models rarely achieve >99% confidence consistently.")
        
        print("\n💡 Recommendations:")
        print("   1. Retrain with proper cross-validation")
        print("   2. Use more diverse, realistic test data")
        print("   3. Apply regularization techniques")
        print("   4. Check for data preprocessing leakage")
    
    return accuracy, max_probs

if __name__ == "__main__":
    validate_model_performance()
