import os
import pandas as pd
import numpy as np
from datetime import datetime, timedelta

def generate_accidents_dataset(num_records=15000, output_path="data/US_Accidents_sample.csv"):
    np.random.seed(42)
    
    # 1. Cities, States, Counties and base coordinates
    cities_db = [
        {"city": "Los Angeles", "state": "CA", "county": "Los Angeles", "lat": 34.0522, "lng": -118.2437, "timezone": "US/Pacific"},
        {"city": "San Francisco", "state": "CA", "county": "San Francisco", "lat": 37.7749, "lng": -122.4194, "timezone": "US/Pacific"},
        {"city": "Houston", "state": "TX", "county": "Harris", "lat": 29.7604, "lng": -95.3698, "timezone": "US/Central"},
        {"city": "Austin", "state": "TX", "county": "Travis", "lat": 30.2672, "lng": -97.7431, "timezone": "US/Central"},
        {"city": "Miami", "state": "FL", "county": "Miami-Dade", "lat": 25.7617, "lng": -80.1918, "timezone": "US/Eastern"},
        {"city": "Orlando", "state": "FL", "county": "Orange", "lat": 28.5383, "lng": -81.3792, "timezone": "US/Eastern"},
        {"city": "New York", "state": "NY", "county": "New York", "lat": 40.7128, "lng": -74.0060, "timezone": "US/Eastern"},
        {"city": "Chicago", "state": "IL", "county": "Cook", "lat": 41.8781, "lng": -87.6298, "timezone": "US/Central"},
        {"city": "Seattle", "state": "WA", "county": "King", "lat": 47.6062, "lng": -122.3321, "timezone": "US/Pacific"},
        {"city": "Atlanta", "state": "GA", "county": "Fulton", "lat": 33.7490, "lng": -84.3880, "timezone": "US/Eastern"},
        {"city": "Boston", "state": "MA", "county": "Suffolk", "lat": 42.3601, "lng": -71.0589, "timezone": "US/Eastern"}
    ]
    
    # Streets by state
    streets_db = {
        "CA": ["I-5 N", "I-405 S", "US-101 N", "Sunset Blvd", "Wilshire Blvd", "Market St", "El Camino Real", "Broadway", "I-80 W", "CA-1 S"],
        "TX": ["I-10 E", "I-35 N", "I-45 S", "US-290 W", "Westheimer Rd", "Congress Ave", "Loop 1 N", "Lamar Blvd", "I-610 N", "Beltway 8 E"],
        "FL": ["I-95 N", "US-1 S", "Palmetto Expy", "Biscayne Blvd", "SR-408 E", "I-4 W", "International Dr", "Collins Ave"],
        "NY": ["I-95 S", "FDR Dr N", "Broadway", "5th Ave", "Queens Blvd", "I-87 N", "West Side Hwy", "Flatbush Ave"],
        "IL": ["I-90 W", "I-94 S", "Michigan Ave", "Lake Shore Dr", "I-290 W", "Clark St", "Halsted St", "Cicero Ave"],
        "WA": ["I-5 S", "I-90 E", "SR-99 N", "Pike St", "Broadway", "Mercer St", "Aurora Ave N", "I-405 N"],
        "GA": ["I-75 N", "I-85 S", "Peachtree St", "Ponce De Leon Ave", "I-285 W", "Buford Hwy", "Northside Dr"],
        "MA": ["I-90 W", "I-93 S", "Beacon St", "Commonwealth Ave", "Mass Ave", "Route 128 N", "Storrow Dr"]
    }
    
    weather_types = ["Clear", "Cloudy", "Rain", "Snow", "Fog"]
    weather_probs = [0.60, 0.23, 0.12, 0.03, 0.02]
    
    # 2. Generate records
    data = []
    
    start_date = datetime(2024, 1, 1)
    end_date = datetime(2025, 12, 31)
    date_delta = end_date - start_date
    total_days = date_delta.days
    
    for i in range(num_records):
        # Pick city
        city_info = np.random.choice(cities_db)
        city = city_info["city"]
        state = city_info["state"]
        county = city_info["county"]
        base_lat = city_info["lat"]
        base_lng = city_info["lng"]
        tz = city_info["timezone"]
        
        # Add random offset for exact coordinates
        lat = base_lat + np.random.normal(0, 0.03)
        lng = base_lng + np.random.normal(0, 0.03)
        
        # Street
        street = np.random.choice(streets_db[state])
        
        # Pick Date and Time
        # More accidents on weekdays than weekends
        day_offset = np.random.randint(0, total_days)
        acc_date = start_date + timedelta(days=day_offset)
        
        # Rush hour modeling: peaks around 7-9 AM (hour 7,8) and 4-6 PM (hour 16,17)
        hour_probs = np.ones(24) * 2.0  # base probability for all hours
        hour_probs[7:9] = 12.0          # morning rush hour peak
        hour_probs[16:19] = 15.0        # evening rush hour peak
        hour_probs[0:5] = 0.5           # low late night accidents
        hour_probs /= hour_probs.sum()
        
        hour = np.random.choice(range(24), p=hour_probs)
        minute = np.random.randint(0, 60)
        second = np.random.randint(0, 60)
        
        acc_datetime = acc_date.replace(hour=hour, minute=minute, second=second)
        
        # Accident duration
        duration_mins = int(np.random.normal(75, 25))
        duration_mins = max(15, duration_mins)  # At least 15 minutes
        end_datetime = acc_datetime + timedelta(minutes=duration_mins)
        
        # Distance affected
        distance = round(max(0.01, np.random.exponential(0.3)), 2)
        
        # Weather Condition
        weather = np.random.choice(weather_types, p=weather_probs)
        
        # Correlate weather parameters
        if weather == "Clear":
            temp = round(np.random.normal(72, 12))
            humidity = round(np.random.normal(45, 15))
            visibility = round(max(8.0, np.random.normal(9.8, 0.5)), 1)
            wind_speed = round(max(0.0, np.random.normal(5.0, 3.0)), 1)
            precip = 0.0
        elif weather == "Cloudy":
            temp = round(np.random.normal(60, 10))
            humidity = round(np.random.normal(65, 12))
            visibility = round(max(6.0, np.random.normal(9.0, 1.0)), 1)
            wind_speed = round(max(0.0, np.random.normal(7.0, 4.0)), 1)
            precip = 0.0
        elif weather == "Rain":
            temp = round(np.random.normal(55, 8))
            humidity = round(np.random.normal(90, 8))
            visibility = round(max(1.0, np.random.normal(4.5, 2.0)), 1)
            wind_speed = round(max(0.0, np.random.normal(10.0, 5.0)), 1)
            precip = round(max(0.01, np.random.exponential(0.08)), 2)
        elif weather == "Snow":
            temp = round(np.random.normal(25, 6))
            humidity = round(np.random.normal(85, 10))
            visibility = round(max(0.5, np.random.normal(2.0, 1.2)), 1)
            wind_speed = round(max(2.0, np.random.normal(12.0, 6.0)), 1)
            precip = round(max(0.01, np.random.exponential(0.04)), 2)
        else:  # Fog
            temp = round(np.random.normal(48, 8))
            humidity = round(np.random.normal(98, 2))
            visibility = round(max(0.1, np.random.normal(1.2, 0.8)), 1)
            wind_speed = round(max(0.0, np.random.normal(3.0, 2.0)), 1)
            precip = 0.0
            
        pressure = round(np.random.normal(29.92, 0.15), 2)
        
        # Wind Chill (only calculated if cold)
        if temp <= 40:
            wind_chill = round(temp - (1.5 * wind_speed))
        else:
            wind_chill = np.nan
            
        # Sunrise / Sunset
        is_night = (hour < 6 or hour > 19)
        sun_state = "Night" if is_night else "Day"
        
        # Road Features (boolean flags)
        crossing = np.random.choice([True, False], p=[0.08, 0.92])
        junction = np.random.choice([True, False], p=[0.10, 0.90])
        traffic_signal = np.random.choice([True, False], p=[0.12, 0.88])
        stop = np.random.choice([True, False], p=[0.05, 0.95])
        roundabout = np.random.choice([True, False], p=[0.002, 0.998])
        bump = np.random.choice([True, False], p=[0.001, 0.999])
        amenity = np.random.choice([True, False], p=[0.01, 0.99])
        give_way = np.random.choice([True, False], p=[0.005, 0.995])
        no_exit = np.random.choice([True, False], p=[0.001, 0.999])
        railway = np.random.choice([True, False], p=[0.008, 0.992])
        station = np.random.choice([True, False], p=[0.02, 0.98])
        traffic_calming = np.random.choice([True, False], p=[0.003, 0.997])
        turning_loop = False  # Consistent with US-Accidents (always False)
        
        # Severity assignment
        # Base weights: Severity 1 (minor), 2 (moderate), 3 (significant), 4 (major)
        # Severity increases with:
        # - Rain/Snow/Fog
        # - Night time
        # - High distance impact
        # - Junction presence
        # - Sub-freezing temperatures
        sev_score = 0.0
        
        # Weather adjustments
        if weather in ["Rain", "Fog"]:
            sev_score += 0.8
        elif weather == "Snow":
            sev_score += 1.4
            
        # Night adjustment
        if is_night:
            sev_score += 0.4
            
        # High distance adjustment
        if distance > 0.8:
            sev_score += 1.2
            
        # Road feature adjustments
        if junction:
            sev_score += 0.6  # Highway junctions are higher risk
        if traffic_signal:
            sev_score -= 0.3  # Intersections with lights generally have lower speed crashes
        if crossing:
            sev_score -= 0.2
            
        # Base random component
        sev_score += np.random.normal(1.8, 0.6)
        
        # Map score to severity integer (1 to 4)
        if sev_score < 1.2:
            severity = 1
        elif sev_score < 2.5:
            severity = 2
        elif sev_score < 3.4:
            severity = 3
        else:
            severity = 4
            
        # Realistic Description
        desc_templates = [
            "Accident on {street} near {city}. Traffic delay expected.",
            "Crash in the center lane of {street} at {city}. Road blocked.",
            "Vehicle accident on {street} at {city}. Expect slow delays.",
            "Multi-vehicle crash on {street} at {city}. Right shoulder blocked.",
            "Accident with lane closure on {street} near {city}."
        ]
        description = np.random.choice(desc_templates).format(street=street, city=city)
        
        zipcode = f"{np.random.randint(10000, 99999)}"
        
        record = {
            "ID": f"A-{i+1}",
            "Severity": severity,
            "Start_Time": acc_datetime.strftime("%Y-%m-%d %H:%M:%S"),
            "End_Time": end_datetime.strftime("%Y-%m-%d %H:%M:%S"),
            "Start_Lat": round(lat, 5),
            "Start_Lng": round(lng, 5),
            "Distance(mi)": distance,
            "Description": description,
            "Street": street,
            "City": city,
            "County": county,
            "State": state,
            "Zipcode": zipcode,
            "Country": "US",
            "Timezone": tz,
            "Airport_Code": f"K{state[:2]}{np.random.randint(10, 99)}",
            "Weather_Timestamp": acc_datetime.strftime("%Y-%m-%d %H:%M:%S"),
            "Temperature(F)": temp,
            "Wind_Chill(F)": wind_chill,
            "Humidity(%)": humidity,
            "Pressure(in)": pressure,
            "Visibility(mi)": visibility,
            "Wind_Direction": np.random.choice(["N", "NE", "E", "SE", "S", "SW", "W", "NW", "CALM", "VAR"]),
            "Wind_Speed(mph)": wind_speed,
            "Precipitation(in)": precip,
            "Weather_Condition": weather,
            "Amenity": amenity,
            "Bump": bump,
            "Crossing": crossing,
            "Give_Way": give_way,
            "Junction": junction,
            "No_Exit": no_exit,
            "Railway": railway,
            "Roundabout": roundabout,
            "Station": station,
            "Stop": stop,
            "Traffic_Calming": traffic_calming,
            "Traffic_Signal": traffic_signal,
            "Turning_Loop": turning_loop,
            "Sunrise_Sunset": sun_state,
            "Civil_Twilight": sun_state,
            "Nautical_Twilight": sun_state,
            "Astronomical_Twilight": sun_state
        }
        data.append(record)
        
    df = pd.DataFrame(data)
    
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    df.to_csv(output_path, index=False)
    print(f"Generated {num_records} records in '{output_path}'.")
    return df

if __name__ == "__main__":
    generate_accidents_dataset()
