import pandas as pd
import numpy as np
import pickle
import json
import time
import logging
from datetime import datetime
import warnings
warnings.filterwarnings('ignore')

# Core ML imports
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier, VotingClassifier
from sklearn.neural_network import MLPClassifier
from sklearn.metrics import classification_report, confusion_matrix, f1_score, accuracy_score
from sklearn.model_selection import cross_val_score
from joblib import dump


logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(message)s')

def load_data():
    train_df = pd.read_csv('train.csv')
    test_df = pd.read_csv('test.csv')

    with open('scaler.pkl', 'rb') as f:
        scaler = pickle.load(f)
    with open('label_encoder.pkl', 'rb') as f:
        label_encoder = pickle.load(f)
    with open('feature_names.pkl', 'rb') as f:
        feature_names = pickle.load(f)


    X_train = train_df.drop('Label', axis=1)
    y_train = train_df['Label']
    X_test = test_df.drop('Label', axis=1)
    y_test = test_df['Label']

    return X_train, X_test, y_train, y_test, scaler, label_encoder, feature_names

def models():

    models = {
        'Random Forest':RandomForestClassifier(
            n_estimators = 100,
            max_depth = 20,
            random_state = 42,
            n_jobs = -1,
            class_weight = 'balanced'
        ),
        'Gradient Boosting':GradientBoostingClassifier(
            n_estimators = 150,
            learning_rate = 0.1,
            max_depth = 10,
            random_state = 42,

        ),
        'Neural Network': MLPClassifier(
            hidden_layer_sizes=(246,128,64),
            activation = 'relu',
            solver = 'adam',
            max_iter = 1000,
            random_state = 42
        )
    }
    return models
    
def train_models(models, X_train, y_train):
    trained_models = {}

    for name, model in models.items():
        start_time = time.time()
        model.fit(X_train, y_train)

        training_time = time.time() - start_time
        trained_models[name] = model

    ensemble = VotingClassifier(
        estimators=[
            ('rf', trained_models['Random Forest']),
            ('gb', trained_models['Gradient Boosting']),
            ('nn', trained_models['Neural Network'])
        ],
        voting='soft'
    )

    ensemble.fit(X_train, y_train)
    trained_models['Ensemble'] = ensemble

    print("All models are now trained")

    return trained_models

def evaluate_models(models, X_test, y_test, label_encoder):
    results = {}

    for name, model in models.items():
        y_pred = model.predict(X_test)

        accuracy = accuracy_score(y_test, y_pred)
        f1_weighted = f1_score(y_test, y_pred, average='weighted')
        f1_macro = f1_score(y_test, y_pred, average='macro')
        
        results[name] = {
            'accuracy': accuracy,
            'f1_weighted': f1_weighted,
            'f1_macro': f1_macro
        }

        print(f"\n{name} Results:")
        print(f"  Accuracy: {accuracy:.4f} ({accuracy*100:.2f}%)")
        print(f"  F1-Score (Weighted): {f1_weighted:.4f}")
        print(f"  F1-Score (Macro): {f1_macro:.4f}")

    return results

def save_best_model(models, results):
    """Save the ensemble model (which includes all models)"""
    # Save the ensemble model which uses all models
    ensemble_model = models['Ensemble']
    best_model_name = max(results.keys(), key=lambda x: results[x]['accuracy'])
    
    # Save the ensemble as the main model
    dump(ensemble_model, 'best_model_robust.joblib')
    print(f"\nEnsemble model saved (contains RF + GB + NN)")
    print(f"Best individual model was: {best_model_name} with accuracy: {results[best_model_name]['accuracy']:.4f}")
    print(f"Ensemble accuracy: {results['Ensemble']['accuracy']:.4f}")
    
    return 'Ensemble', ensemble_model

def main():
    print("Starting DDoS Detection ML Training Pipeline...")
    print("=" * 50)
    
    # Load preprocessed data
    print("Loading data...")
    X_train, X_test, y_train, y_test, scaler, label_encoder, feature_names = load_data()
    
    print(f"Training set size: {X_train.shape}")
    print(f"Test set size: {X_test.shape}")
    print(f"Number of features: {len(feature_names)}")
    
    # Initialize models
    print("\nInitializing models...")
    model_dict = models()
    
    # Train models
    print("\nTraining models...")
    trained_models = train_models(model_dict, X_train, y_train)
    
    # Evaluate models
    print("\nEvaluating models...")
    results = evaluate_models(trained_models, X_test, y_test, label_encoder)
    
    # Save best model
    best_name, best_model = save_best_model(trained_models, results)
    
    # Print summary
    print("\n" + "=" * 50)
    print("TRAINING COMPLETE - RESULTS SUMMARY")
    print("=" * 50)
    for name, metrics in results.items():
        print(f"{name:20} | Accuracy: {metrics['accuracy']:.4f} | F1-Weighted: {metrics['f1_weighted']:.4f}")
    
    print(f"\nBest Model: {best_name}")
    print("Models and results saved successfully!")

if __name__ == "__main__":
    main()