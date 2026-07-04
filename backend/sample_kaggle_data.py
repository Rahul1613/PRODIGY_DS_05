import os
import pandas as pd

def sample_real_kaggle_dataset(raw_csv_path="data/US_Accidents_March23.csv", sample_size=50000, output_path="data/US_Accidents_sample.csv"):
    """
    Loads the massive raw Kaggle US Accidents CSV in chunks (to prevent Out-Of-Memory crashes)
    and samples a clean, randomized subset for the dashboard and ML models.
    """
    print(f"=== KAGGLE DATA SAMPLING PIPELINE ===")
    
    if not os.path.exists(raw_csv_path):
        # Look for any large CSV in data folder as fallback
        csv_files = [f for f in os.listdir("data") if f.endswith(".csv") and f != "US_Accidents_sample.csv"]
        if csv_files:
            raw_csv_path = os.path.join("data", csv_files[0])
            print(f"Detected raw dataset candidate: {raw_csv_path}")
        else:
            print(f"Error: Raw Kaggle dataset file not found at '{raw_csv_path}'.")
            print("Please download the dataset from Kaggle (https://www.kaggle.com/datasets/sobhanmoosavi/us-accidents)")
            print("and place the CSV file in the 'data/' folder.")
            return False
            
    print(f"Reading raw dataset from: {raw_csv_path} in chunks...")
    
    # We load in chunks to prevent memory overhead
    chunk_size = 100000
    chunks = []
    
    # Define columns we care about to speed up parsing
    cols_to_use = [
        "ID", "Severity", "Start_Time", "End_Time", "Start_Lat", "Start_Lng", 
        "Distance(mi)", "Description", "Street", "City", "County", "State", 
        "Zipcode", "Country", "Timezone", "Airport_Code", "Weather_Timestamp", 
        "Temperature(F)", "Wind_Chill(F)", "Humidity(%)", "Pressure(in)", 
        "Visibility(mi)", "Wind_Direction", "Wind_Speed(mph)", "Precipitation(in)", 
        "Weather_Condition", "Amenity", "Bump", "Crossing", "Give_Way", 
        "Junction", "No_Exit", "Railway", "Roundabout", "Station", "Stop", 
        "Traffic_Calming", "Traffic_Signal", "Turning_Loop", "Sunrise_Sunset", 
        "Civil_Twilight", "Nautical_Twilight", "Astronomical_Twilight"
    ]
    
    try:
        # Loop through chunks and collect samples
        for i, chunk in enumerate(pd.read_csv(raw_csv_path, usecols=cols_to_use, chunksize=chunk_size, low_memory=False)):
            # Take a small random fraction of each chunk
            sample_fraction = min(1.0, (sample_size / 7700000) * 1.5) # estimate fraction with safety margin
            sampled_chunk = chunk.sample(frac=sample_fraction, random_state=42)
            chunks.append(sampled_chunk)
            print(f"  Processed chunk {i+1}... Collected {len(sampled_chunk)} sample rows")
            
        # Combine all samples
        combined_df = pd.concat(chunks, ignore_index=True)
        
        # Trim down to the exact sample size requested
        if len(combined_df) > sample_size:
            combined_df = combined_df.sample(n=sample_size, random_state=42)
            
        print(f"Combined samples count: {len(combined_df)}")
        
        # Basic Preprocessing/Cleaning to align with dashboard expectations
        print("Cleaning and aligning sampled data...")
        # Map Weather conditions to primary classes (Clear, Cloudy, Rain, Snow, Fog)
        def simplify_weather(w):
            if pd.isna(w): return "Clear"
            w_lower = str(w).lower()
            if "rain" in w_lower or "drizzle" in w_lower or "shower" in w_lower: return "Rain"
            elif "snow" in w_lower or "sleet" in w_lower or "ice" in w_lower or "hail" in w_lower: return "Snow"
            elif "fog" in w_lower or "mist" in w_lower or "haze" in w_lower or "smoke" in w_lower: return "Fog"
            elif "cloud" in w_lower or "overcast" in w_lower: return "Cloudy"
            else: return "Clear"
            
        combined_df["Weather_Condition"] = combined_df["Weather_Condition"].map(simplify_weather)
        
        # Ensure coordinates and other numerics are floats
        combined_df["Start_Lat"] = combined_df["Start_Lat"].astype(float)
        combined_df["Start_Lng"] = combined_df["Start_Lng"].astype(float)
        combined_df["Temperature(F)"] = pd.to_numeric(combined_df["Temperature(F)"], errors='coerce')
        combined_df["Humidity(%)"] = pd.to_numeric(combined_df["Humidity(%)"], errors='coerce')
        combined_df["Visibility(mi)"] = pd.to_numeric(combined_df["Visibility(mi)"], errors='coerce')
        
        # Save clean sample
        os.makedirs(os.path.dirname(output_path), exist_ok=True)
        combined_df.to_csv(output_path, index=False)
        
        print(f"✓ SUCCESS: Cleaned and saved {len(combined_df)} raw Kaggle records over '{output_path}'.")
        print("You can now run model training: './venv/bin/python3 backend/train_models.py'")
        return True
    except Exception as e:
        print(f"Error during sampling pipeline: {e}")
        return False

if __name__ == "__main__":
    import sys
    args = sys.argv[1:]
    path = args[0] if args else "data/US_Accidents_March23.csv"
    sample_real_kaggle_dataset(raw_csv_path=path)
