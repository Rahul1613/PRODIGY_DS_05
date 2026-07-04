import pandas as pd
import numpy as np
from datetime import datetime

class DataProcessor:
    def __init__(self, data_path="data/US_Accidents_sample.csv"):
        self.data_path = data_path
        self.df = None
        self.load_data()
        
    def load_data(self):
        try:
            self.df = pd.read_csv(self.data_path)
            self.df["Start_Time"] = pd.to_datetime(self.df["Start_Time"], format='mixed')
            self.df["End_Time"] = pd.to_datetime(self.df["End_Time"], format='mixed')
            # Extract features for filtering/aggregation
            self.df["Hour"] = self.df["Start_Time"].dt.hour
            self.df["Month"] = self.df["Start_Time"].dt.month
            self.df["Year"] = self.df["Start_Time"].dt.year
            self.df["DayOfWeek"] = self.df["Start_Time"].dt.dayofweek
            self.df["Date"] = self.df["Start_Time"].dt.date
        except Exception as e:
            print(f"Error loading dataset: {e}")
            self.df = pd.DataFrame()  # Empty fallback
            
    def get_filtered_df(self, filters=None):
        if self.df is None or self.df.empty:
            self.load_data()
            
        df_filtered = self.df.copy()
        if not filters:
            return df_filtered
            
        # 1. State filter
        state = filters.get("state")
        if state and state != "All":
            df_filtered = df_filtered[df_filtered["State"] == state]
            
        # 2. City filter
        city = filters.get("city")
        if city and city != "All":
            df_filtered = df_filtered[df_filtered["City"] == city]
            
        # 3. Severity filter
        severity = filters.get("severity")
        if severity and severity != "All":
            try:
                df_filtered = df_filtered[df_filtered["Severity"] == int(severity)]
            except ValueError:
                pass
                
        # 4. Weather Condition filter
        weather = filters.get("weather")
        if weather and weather != "All":
            df_filtered = df_filtered[df_filtered["Weather_Condition"] == weather]
            
        # 5. Date range filters
        start_date_str = filters.get("start_date")
        if start_date_str:
            try:
                start_date = pd.to_datetime(start_date_str)
                df_filtered = df_filtered[df_filtered["Start_Time"] >= start_date]
            except Exception:
                pass
                
        end_date_str = filters.get("end_date")
        if end_date_str:
            try:
                end_date = pd.to_datetime(end_date_str + " 23:59:59")
                df_filtered = df_filtered[df_filtered["Start_Time"] <= end_date]
            except Exception:
                pass
                
        # 6. Time of Day filter (Morning: 6-12, Afternoon: 12-17, Evening: 17-22, Night: 22-6)
        time_of_day = filters.get("time_of_day")
        if time_of_day and time_of_day != "All":
            if time_of_day == "Morning":
                df_filtered = df_filtered[(df_filtered["Hour"] >= 6) & (df_filtered["Hour"] < 12)]
            elif time_of_day == "Afternoon":
                df_filtered = df_filtered[(df_filtered["Hour"] >= 12) & (df_filtered["Hour"] < 17)]
            elif time_of_day == "Evening":
                df_filtered = df_filtered[(df_filtered["Hour"] >= 17) & (df_filtered["Hour"] < 22)]
            elif time_of_day == "Night":
                df_filtered = df_filtered[(df_filtered["Hour"] >= 22) | (df_filtered["Hour"] < 6)]
                
        # 7. Road condition filters (looks for column name and filters True values)
        road_cond = filters.get("road_condition")
        if road_cond and road_cond != "All":
            # Map friendly name to database columns
            mapping = {
                "Junction": "Junction",
                "Crossing": "Crossing",
                "Traffic Signal": "Traffic_Signal",
                "Stop": "Stop",
                "Roundabout": "Roundabout",
                "Railway": "Railway",
                "Station": "Station"
            }
            db_col = mapping.get(road_cond)
            if db_col in df_filtered.columns:
                df_filtered = df_filtered[df_filtered[db_col] == True]
                
        return df_filtered
