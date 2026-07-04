import os
import json
import io
import pandas as pd
import numpy as np
import joblib
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse, JSONResponse
from pydantic import BaseModel

from data_processor import DataProcessor

app = FastAPI(
    title="Traffic Accident Analytics Dashboard API",
    description="Backend API for PRODIGY_DS_05 Traffic Accident Analytics Dashboard",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For production, restrict this to the frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Data Processor
DATA_PATH = "data/US_Accidents_sample.csv"
processor = DataProcessor(DATA_PATH)

# Categorical encoding mappings
WEATHER_MAP = {"Clear": 0, "Cloudy": 1, "Rain": 2, "Snow": 3, "Fog": 4}
SUNRISE_MAP = {"Day": 0, "Night": 1}
FEATURES = [
    "Start_Lat", "Start_Lng", "Temperature(F)", "Humidity(%)", 
    "Pressure(in)", "Visibility(mi)", "Wind_Speed(mph)", "Precipitation(in)",
    "Hour", "Month", "DayOfWeek", "Weather_Condition_Code", "Sunrise_Sunset_Code",
    "Junction", "Crossing", "Traffic_Signal", "Stop", "Station", "Railway", "Amenity"
]

class PredictionRequest(BaseModel):
    model: str
    Start_Lat: float
    Start_Lng: float
    Temperature: float
    Humidity: float
    Pressure: float
    Visibility: float
    Wind_Speed: float
    Precipitation: float
    Hour: int
    Month: int
    DayOfWeek: int
    Weather_Condition: str
    Sunrise_Sunset: str
    Junction: bool
    Crossing: bool
    Traffic_Signal: bool
    Stop: bool
    Station: bool
    Railway: bool
    Amenity: bool

# Helper function to get query filters
def get_filters_dict(state, city, weather, severity, start_date, end_date, time_of_day, road_condition):
    return {
        "state": state,
        "city": city,
        "weather": weather,
        "severity": severity,
        "start_date": start_date,
        "end_date": end_date,
        "time_of_day": time_of_day,
        "road_condition": road_condition
    }

@app.get("/api/stats")
def get_dashboard_stats(
    state: str = "All",
    city: str = "All",
    weather: str = "All",
    severity: str = "All",
    start_date: str = None,
    end_date: str = None,
    time_of_day: str = "All",
    road_condition: str = "All"
):
    filters = get_filters_dict(state, city, weather, severity, start_date, end_date, time_of_day, road_condition)
    df = processor.get_filtered_df(filters)
    
    if df.empty:
        return {
            "kpis": {
                "total_accidents": 0,
                "avg_severity": 0.0,
                "avg_daily_accidents": 0.0,
                "most_dangerous_weather": "N/A",
                "most_dangerous_time": "N/A",
                "highest_state": "N/A"
            },
            "charts": {}
        }
    
    # 1. Calculate KPIs
    total_accidents = len(df)
    avg_severity = round(df["Severity"].mean(), 2)
    
    # Average Daily Accidents
    daily_counts = df.groupby("Date").size()
    avg_daily = round(daily_counts.mean(), 1) if not daily_counts.empty else 0.0
    
    # Most Dangerous Weather
    weather_counts = df["Weather_Condition"].value_counts()
    most_dangerous_weather = weather_counts.index[0] if not weather_counts.empty else "N/A"
    
    # Most Dangerous Time (Hour Bin)
    # Morning: 6-12, Afternoon: 12-17, Evening: 17-22, Night: 22-6
    def get_time_bin_name(h):
        if 6 <= h < 12: return "Morning (6:00 - 12:00)"
        elif 12 <= h < 17: return "Afternoon (12:00 - 17:00)"
        elif 17 <= h < 22: return "Evening (17:00 - 22:00)"
        else: return "Night (22:00 - 6:00)"
        
    df["Time_Bin"] = df["Hour"].map(get_time_bin_name)
    time_bin_counts = df["Time_Bin"].value_counts()
    most_dangerous_time = time_bin_counts.index[0] if not time_bin_counts.empty else "N/A"
    
    # Highest Accident State
    state_counts = df["State"].value_counts()
    highest_state = state_counts.index[0] if not state_counts.empty else "N/A"
    
    # 2. Charts Data
    # Accidents by Severity
    severity_counts = df["Severity"].value_counts().sort_index()
    severity_data = [{"severity": int(k), "count": int(v)} for k, v in severity_counts.items()]
    
    # Accidents by Weekday
    weekday_map = {0: "Monday", 1: "Tuesday", 2: "Wednesday", 3: "Thursday", 4: "Friday", 5: "Saturday", 6: "Sunday"}
    weekday_counts = df["DayOfWeek"].value_counts().sort_index()
    weekday_data = [{"weekday": weekday_map[int(k)], "count": int(v)} for k, v in weekday_counts.items()]
    
    # Accidents by Month
    month_map = {1: "Jan", 2: "Feb", 3: "Mar", 4: "Apr", 5: "May", 6: "Jun", 7: "Jul", 8: "Aug", 9: "Sep", 10: "Oct", 11: "Nov", 12: "Dec"}
    month_counts = df["Month"].value_counts().sort_index()
    month_data = [{"month": month_map[int(k)], "count": int(v)} for k, v in month_counts.items()]
    
    # Accidents by Hour
    hour_counts = df["Hour"].value_counts().sort_index()
    hour_data = [{"hour": int(k), "count": int(v)} for k, v in hour_counts.items()]
    
    # Monthly Trend (Chronological Line Chart)
    df["YearMonth"] = df["Start_Time"].dt.strftime("%Y-%m")
    trend_counts = df.groupby("YearMonth").size().sort_index()
    trend_data = [{"date": k, "count": int(v)} for k, v in trend_counts.items()]
    
    # Accidents by State
    state_data = [{"state": k, "count": int(v)} for k, v in state_counts.items()]
    
    # Accidents by City (Top 10)
    city_counts = df["City"].value_counts().head(10)
    city_data = [{"city": k, "count": int(v)} for k, v in city_counts.items()]
    
    # Accidents by Weather (Conditions, counts and average severity)
    weather_stats = df.groupby("Weather_Condition").agg(
        count=("ID", "count"),
        avg_severity=("Severity", "mean")
    ).reset_index()
    weather_data = [
        {"weather": row["Weather_Condition"], "count": int(row["count"]), "avg_severity": round(float(row["avg_severity"]), 2)}
        for _, row in weather_stats.iterrows()
    ]
    
    # Road Conditions (crossing, junction, traffic signal, stop, roundabout, station, railway)
    road_cols = ["Crossing", "Junction", "Traffic_Signal", "Stop", "Roundabout", "Station", "Railway"]
    road_data = []
    for col in road_cols:
        count = int(df[col].sum())
        pct = round((count / total_accidents) * 100, 1) if total_accidents > 0 else 0.0
        friendly_name = col.replace("_", " ")
        road_data.append({"condition": friendly_name, "count": count, "pct": pct})
        
    # Top 10 Dangerous Roads / Streets
    street_counts = df["Street"].value_counts().head(10)
    street_data = [{"street": k, "count": int(v)} for k, v in street_counts.items()]
    
    # Correlation Matrix
    corr_cols = [
        "Severity", "Temperature(F)", "Humidity(%)", "Pressure(in)", 
        "Visibility(mi)", "Wind_Speed(mph)", "Precipitation(in)",
        "Junction", "Crossing", "Traffic_Signal", "Stop", "Station", "Railway"
    ]
    # Filter columns that exist and have numeric dtype
    existing_corr_cols = [c for c in corr_cols if c in df.columns]
    
    # Compute correlation
    corr_df = df[existing_corr_cols].copy()
    for col in corr_df.columns:
        if corr_df[col].dtype == bool:
            corr_df[col] = corr_df[col].astype(int)
    corr_matrix = corr_df.corr().fillna(0)
    
    correlation_data = []
    for col1 in existing_corr_cols:
        for col2 in existing_corr_cols:
            correlation_data.append({
                "x": col1,
                "y": col2,
                "value": round(float(corr_matrix.loc[col1, col2]), 3)
            })
            
    # Weather factors bins vs severity
    # Temp bins (every 10 deg F)
    temp_bins = pd.cut(df["Temperature(F)"].fillna(60), bins=range(0, 130, 15))
    temp_stats = df.groupby(temp_bins, observed=False).agg(
        count=("ID", "count"),
        avg_severity=("Severity", "mean")
    ).reset_index()
    temp_data = [
        {"bin": f"{int(row['Temperature(F)'].left)}-{int(row['Temperature(F)'].right)}°F", "count": int(row["count"]), "avg_severity": round(float(row["avg_severity"]), 2) if not pd.isna(row["avg_severity"]) else 0.0}
        for _, row in temp_stats.iterrows() if row["count"] > 0
    ]
    
    # Visibility bins
    vis_bins = pd.cut(df["Visibility(mi)"].fillna(10), bins=[-1, 2, 5, 8, 11])
    vis_labels = {pd.Interval(-1, 2): "Poor (<2mi)", pd.Interval(2, 5): "Moderate (2-5mi)", pd.Interval(5, 8): "Good (5-8mi)", pd.Interval(8, 11): "Excellent (>8mi)"}
    vis_stats = df.groupby(vis_bins, observed=False).agg(
        count=("ID", "count"),
        avg_severity=("Severity", "mean")
    ).reset_index()
    visibility_data = [
        {"bin": vis_labels.get(row['Visibility(mi)'], str(row['Visibility(mi)'])), "count": int(row["count"]), "avg_severity": round(float(row["avg_severity"]), 2) if not pd.isna(row["avg_severity"]) else 0.0}
        for _, row in vis_stats.iterrows() if row["count"] > 0
    ]
    
    return {
        "kpis": {
            "total_accidents": total_accidents,
            "avg_severity": avg_severity,
            "avg_daily_accidents": avg_daily,
            "most_dangerous_weather": most_dangerous_weather,
            "most_dangerous_time": most_dangerous_time,
            "highest_state": highest_state
        },
        "charts": {
            "severity_distribution": severity_data,
            "accidents_by_weekday": weekday_data,
            "accidents_by_month": month_data,
            "accidents_by_hour": hour_data,
            "monthly_trend": trend_data,
            "accidents_by_state": state_data,
            "accidents_by_city": city_data,
            "accidents_by_weather": weather_data,
            "road_conditions": road_data,
            "dangerous_roads": street_data,
            "correlation_matrix": correlation_data,
            "temperature_vs_severity": temp_data,
            "visibility_vs_severity": visibility_data
        }
    }

@app.get("/api/accidents")
def get_accidents_markers(
    state: str = "All",
    city: str = "All",
    weather: str = "All",
    severity: str = "All",
    start_date: str = None,
    end_date: str = None,
    time_of_day: str = "All",
    road_condition: str = "All",
    limit: int = 800
):
    filters = get_filters_dict(state, city, weather, severity, start_date, end_date, time_of_day, road_condition)
    df = processor.get_filtered_df(filters)
    
    total_found = len(df)
    
    if df.empty:
        return {"total_found": 0, "markers": []}
        
    # Sample markers to prevent Leaflet from lagging on the frontend
    if len(df) > limit:
        df_sampled = df.sample(n=limit, random_state=42)
    else:
        df_sampled = df
        
    markers = []
    for _, row in df_sampled.iterrows():
        markers.append({
            "id": row["ID"],
            "severity": int(row["Severity"]),
            "lat": float(row["Start_Lat"]),
            "lng": float(row["Start_Lng"]),
            "desc": row["Description"],
            "street": row["Street"],
            "city": row["City"],
            "state": row["State"],
            "weather": row["Weather_Condition"],
            "time": row["Start_Time"].strftime("%Y-%m-%d %H:%M"),
            "temp": float(row["Temperature(F)"]) if not pd.isna(row["Temperature(F)"]) else None,
            "visibility": float(row["Visibility(mi)"]) if not pd.isna(row["Visibility(mi)"]) else None
        })
        
    return {
        "total_found": total_found,
        "markers": markers
    }

@app.post("/api/predict")
def predict_accident_severity(req: PredictionRequest):
    model_name = req.model.lower()
    model_path = f"models/{model_name}_model.joblib"
    
    if not os.path.exists(model_path):
        raise HTTPException(status_code=404, detail=f"Model {req.model} not trained or file missing.")
        
    try:
        model = joblib.load(model_path)
        
        # Prepare inputs
        weather_code = WEATHER_MAP.get(req.Weather_Condition, 0)
        sunrise_code = SUNRISE_MAP.get(req.Sunrise_Sunset, 0)
        
        # Create DataFrame to avoid feature name mismatch warning/error
        features_df = pd.DataFrame([[
            req.Start_Lat,
            req.Start_Lng,
            req.Temperature,
            req.Humidity,
            req.Pressure,
            req.Visibility,
            req.Wind_Speed,
            req.Precipitation,
            req.Hour,
            req.Month,
            req.DayOfWeek,
            weather_code,
            sunrise_code,
            int(req.Junction),
            int(req.Crossing),
            int(req.Traffic_Signal),
            int(req.Stop),
            int(req.Station),
            int(req.Railway),
            int(req.Amenity)
        ]], columns=FEATURES)
        
        prediction = model.predict(features_df)
        # Remember: target y was mapped to 0-3 in training for Severity 1-4
        predicted_severity = int(prediction[0]) + 1
        
        return {
            "success": True,
            "predicted_severity": predicted_severity,
            "model_used": req.model
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction error: {str(e)}")

@app.get("/api/model-info")
def get_model_info():
    metrics_path = "models/model_metrics.json"
    if not os.path.exists(metrics_path):
        return JSONResponse(
            status_code=404,
            content={"message": "Model metrics file not found. Models may not be trained yet."}
        )
        
    try:
        with open(metrics_path, "r") as f:
            metrics = json.load(f)
        return metrics
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error reading model metrics: {str(e)}")

@app.get("/api/export/csv")
def export_csv(
    state: str = "All",
    city: str = "All",
    weather: str = "All",
    severity: str = "All",
    start_date: str = None,
    end_date: str = None,
    time_of_day: str = "All",
    road_condition: str = "All"
):
    filters = get_filters_dict(state, city, weather, severity, start_date, end_date, time_of_day, road_condition)
    df = processor.get_filtered_df(filters)
    
    stream = io.StringIO()
    # Export full dataset structure
    df.to_csv(stream, index=False)
    response = StreamingResponse(
        iter([stream.getvalue()]),
        media_type="text/csv"
    )
    # Set headers for downloading
    response.headers["Content-Disposition"] = "attachment; filename=filtered_accidents.csv"
    return response

@app.get("/api/export/report")
def generate_insights_report(
    state: str = "All",
    city: str = "All",
    weather: str = "All",
    severity: str = "All",
    start_date: str = None,
    end_date: str = None,
    time_of_day: str = "All",
    road_condition: str = "All"
):
    filters = get_filters_dict(state, city, weather, severity, start_date, end_date, time_of_day, road_condition)
    df = processor.get_filtered_df(filters)
    
    total = len(df)
    if total == 0:
        return {"report": "# Traffic Accident Insights Report\n\nNo records found matching filters."}
        
    avg_sev = df["Severity"].mean()
    state_counts = df["State"].value_counts()
    city_counts = df["City"].value_counts()
    weather_counts = df["Weather_Condition"].value_counts()
    
    # Calculate percentages
    night_pct = round((df["Sunrise_Sunset"] == "Night").mean() * 100, 1)
    rush_hour_acc = df["Hour"].isin([7, 8, 16, 17, 18]).mean() * 100
    junction_pct = round(df["Junction"].mean() * 100, 1)
    signal_pct = round(df["Traffic_Signal"].mean() * 100, 1)
    crossing_pct = round(df["Crossing"].mean() * 100, 1)
    
    # Calculate severity counts
    sev_counts = df["Severity"].value_counts()
    sev1 = sev_counts.get(1, 0)
    sev2 = sev_counts.get(2, 0)
    sev3 = sev_counts.get(3, 0)
    sev4 = sev_counts.get(4, 0)
    
    # Weather stats
    weather_breakdown = ""
    for w, count in weather_counts.items():
        w_df = df[df["Weather_Condition"] == w]
        w_avg_sev = w_df["Severity"].mean()
        w_pct = round((count / total) * 100, 1)
        weather_breakdown += f"- **{w}**: {count} accidents ({w_pct}%) | Average Severity: {round(w_avg_sev, 2)}\n"

    # Compile Markdown report
    report_md = f"""# Traffic Accident Insights Report
Generated on: {datetime.now().strftime("%Y-%m-%d %H:%M:%S")}

## 1. Executive Summary
This report analyzes traffic accident patterns based on a filtered sample of **{total:,}** records.
- **Overall Average Severity**: {round(avg_sev, 2)} out of 4 (1 = Minor Delay, 4 = Severe Road Closure).
- **Most Critical State**: {state_counts.index[0]} ({state_counts.iloc[0]} accidents)
- **Most Critical City**: {city_counts.index[0]} ({city_counts.iloc[0]} accidents)

---

## 2. Severity Profile
The distribution of accident severity in the filtered subset is as follows:
- **Severity 1 (Minor)**: {sev1:,} accidents ({round(sev1/total*100, 1)}%)
- **Severity 2 (Moderate)**: {sev2:,} accidents ({round(sev2/total*100, 1)}%)
- **Severity 3 (Significant)**: {sev3:,} accidents ({round(sev3/total*100, 1)}%)
- **Severity 4 (Major)**: {sev4:,} accidents ({round(sev4/total*100, 1)}%)

---

## 3. Environmental Factors
Weather and lighting conditions play a vital role in accident occurrence and severity:
- **Night-time Accidents**: {night_pct}% of crashes occurred after sunset.
- **Precipitation / Fog**: {round(df["Weather_Condition"].isin(["Rain", "Snow", "Fog"]).mean() * 100, 1)}% of accidents occurred in adverse weather.

### Weather Condition Breakdown:
{weather_breakdown}
---

## 4. Road Infrastructure and Coordinates
Infrastructure elements can act as safety checkpoints or accident hotspots:
- **Near Junctions**: {junction_pct}% of accidents occurred at a highway junction.
- **At Traffic Signals**: {signal_pct}% of accidents happened near traffic lights.
- **At Pedestrian Crossings**: {crossing_pct}% occurred at marked crossings.

### Top 5 Most Dangerous Streets:
"""
    for street, count in df["Street"].value_counts().head(5).items():
        report_md += f"- **{street}**: {count} accidents ({round(count/total*100, 1)}% of subset)\n"
        
    report_md += f"""
---

## 5. Temporal Analysis
- **Rush Hour Concentration**: {round(rush_hour_acc, 1)}% of accidents occurred during morning (7-9 AM) and evening (4-7 PM) commute hours.
- **Weekend Rate**: {round(df["DayOfWeek"].isin([5, 6]).mean() * 100, 1)}% of accidents happened on Saturdays and Sundays.

---
*Report generated automatically by PRODIGY_DS_05 Traffic Accident Analytics Dashboard.*
"""
    return {"report": report_md}
