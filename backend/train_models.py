import os
import json
import pandas as pd
import numpy as np
import joblib
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report
from xgboost import XGBClassifier

# Preprocessing helpers
WEATHER_MAP = {"Clear": 0, "Cloudy": 1, "Rain": 2, "Snow": 3, "Fog": 4}
SUNRISE_MAP = {"Day": 0, "Night": 1}

FEATURES = [
    "Start_Lat", "Start_Lng", "Temperature(F)", "Humidity(%)", 
    "Pressure(in)", "Visibility(mi)", "Wind_Speed(mph)", "Precipitation(in)",
    "Hour", "Month", "DayOfWeek", "Weather_Condition_Code", "Sunrise_Sunset_Code",
    "Junction", "Crossing", "Traffic_Signal", "Stop", "Station", "Railway", "Amenity"
]

def preprocess_data(df):
    # Convert timestamps
    df["Start_Time"] = pd.to_datetime(df["Start_Time"], format='mixed')
    
    # Extract temporal features
    df["Hour"] = df["Start_Time"].dt.hour
    df["Month"] = df["Start_Time"].dt.month
    df["DayOfWeek"] = df["Start_Time"].dt.dayofweek
    
    # Fill numeric missing values with median
    numeric_cols = ["Temperature(F)", "Humidity(%)", "Pressure(in)", "Visibility(mi)", "Wind_Speed(mph)", "Precipitation(in)"]
    for col in numeric_cols:
        df[col] = df[col].fillna(df[col].median())
        
    # Map Weather Condition and Sunrise Sunset
    df["Weather_Condition"] = df["Weather_Condition"].fillna("Clear")
    df["Weather_Condition_Code"] = df["Weather_Condition"].map(lambda x: WEATHER_MAP.get(x, 0))
    
    df["Sunrise_Sunset"] = df["Sunrise_Sunset"].fillna("Day")
    df["Sunrise_Sunset_Code"] = df["Sunrise_Sunset"].map(lambda x: SUNRISE_MAP.get(x, 0))
    
    # Convert boolean features to int
    bool_cols = ["Junction", "Crossing", "Traffic_Signal", "Stop", "Station", "Railway", "Amenity"]
    for col in bool_cols:
        df[col] = df[col].fillna(False).astype(int)
        
    return df

def train_and_evaluate():
    print("Loading data...")
    data_path = "data/US_Accidents_sample.csv"
    if not os.path.exists(data_path):
        raise FileNotFoundError(f"Dataset not found at {data_path}. Please run generate_data.py first.")
        
    df = pd.read_csv(data_path)
    df = preprocess_data(df)
    
    # Prepare X and y
    # Severity in dataset is 1,2,3,4. 
    # For XGBoost, targets must start at 0 (0, 1, 2, 3), so we will subtract 1 from Severity for target y, 
    # and add 1 back during inference.
    X = df[FEATURES]
    y_raw = df["Severity"]
    y = y_raw - 1
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
    
    models = {
        "decision_tree": DecisionTreeClassifier(max_depth=12, random_state=42),
        "random_forest": RandomForestClassifier(n_estimators=100, max_depth=15, random_state=42, n_jobs=-1),
        "xgboost": XGBClassifier(n_estimators=100, max_depth=6, learning_rate=0.1, random_state=42, eval_metric="mlogloss")
    }
    
    metrics_summary = {}
    
    os.makedirs("models", exist_ok=True)
    
    for name, model in models.items():
        print(f"Training {name}...")
        model.fit(X_train, y_train)
        
        # Predictions
        y_pred = model.predict(X_test)
        
        # Evaluation metrics
        acc = accuracy_score(y_test, y_pred)
        report = classification_report(y_test, y_pred, output_dict=True, zero_division=0)
        
        # Format metrics
        metrics_summary[name] = {
            "accuracy": float(acc),
            "precision": float(report["macro avg"]["precision"]),
            "recall": float(report["macro avg"]["recall"]),
            "f1_score": float(report["macro avg"]["f1-score"]),
            "class_reports": {
                str(int(k) + 1): {
                    "precision": float(v["precision"]),
                    "recall": float(v["recall"]),
                    "f1_score": float(v["f1-score"]),
                    "support": int(v["support"])
                }
                for k, v in report.items() if k.isdigit()
            }
        }
        
        # Feature importances
        importances = model.feature_importances_
        feature_imp = [
            {"feature": feat, "importance": float(imp)}
            for feat, imp in zip(FEATURES, importances)
        ]
        # Sort by importance descending
        feature_imp = sorted(feature_imp, key=lambda x: x["importance"], reverse=True)
        metrics_summary[name]["feature_importances"] = feature_imp
        
        # Save model file
        model_file = f"models/{name}_model.joblib"
        joblib.dump(model, model_file)
        print(f"Saved model to {model_file}")
        
    # Write summary metrics JSON
    with open("models/model_metrics.json", "w") as f:
        json.dump(metrics_summary, f, indent=4)
    print("Saved model_metrics.json")
    
if __name__ == "__main__":
    train_and_evaluate()
