import sys
import os
import asyncio

# Add parent directory to path so we can import modules
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import httpx
from backend.main import app

async def run_api_smoke_tests():
    print("=== STARTING BACKEND REST API SMOKE TESTS (ASYNC ASGI DIRECT) ===")
    
    # Initialize ASGITransport
    transport = httpx.ASGITransport(app=app)
    
    async with httpx.AsyncClient(transport=transport, base_url="http://testserver") as client:
        # 1. Test GET /api/stats
        print("\nTesting GET /api/stats...")
        response = await client.get("/api/stats")
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = response.json()
        assert "kpis" in data, "Response missing 'kpis' key"
        assert "charts" in data, "Response missing 'charts' key"
        
        kpis = data["kpis"]
        print(f"  ✓ Success: KPI total_accidents = {kpis['total_accidents']}")
        print(f"  ✓ Success: KPI avg_severity = {kpis['avg_severity']}")
        
        # 2. Test GET /api/accidents
        print("\nTesting GET /api/accidents...")
        response = await client.get("/api/accidents?limit=100")
        assert response.status_code == 200
        data = response.json()
        assert "total_found" in data
        assert "markers" in data
        assert len(data["markers"]) > 0
        print(f"  ✓ Success: Found {data['total_found']} incidents (Sample size limit set to {len(data['markers'])})")
        
        # 3. Test POST /api/predict
        print("\nTesting POST /api/predict...")
        payload = {
            "model": "random_forest",
            "Start_Lat": 34.05,
            "Start_Lng": -118.24,
            "Temperature": 72.0,
            "Humidity": 50.0,
            "Pressure": 29.92,
            "Visibility": 10.0,
            "Wind_Speed": 5.0,
            "Precipitation": 0.0,
            "Hour": 8,
            "Month": 5,
            "DayOfWeek": 1,
            "Weather_Condition": "Clear",
            "Sunrise_Sunset": "Day",
            "Junction": False,
            "Crossing": False,
            "Traffic_Signal": True,
            "Stop": False,
            "Station": False,
            "Railway": False,
            "Amenity": False
        }
        response = await client.post("/api/predict", json=payload)
        assert response.status_code == 200
        data = response.json()
        assert data["success"] is True
        assert "predicted_severity" in data
        print(f"  ✓ Success: Simulated Predicted Severity = {data['predicted_severity']} (Model: {data['model_used']})")
        
        # 4. Test GET /api/model-info
        print("\nTesting GET /api/model-info...")
        response = await client.get("/api/model-info")
        assert response.status_code == 200
        data = response.json()
        assert "random_forest" in data
        assert "xgboost" in data
        assert "decision_tree" in data
        print(f"  ✓ Success: Random Forest Validation Accuracy = {data['random_forest']['accuracy']:.4f}")
        print(f"  ✓ Success: XGBoost Validation Accuracy = {data['xgboost']['accuracy']:.4f}")
        print(f"  ✓ Success: Decision Tree Validation Accuracy = {data['decision_tree']['accuracy']:.4f}")
        
    print("\n=== ALL REST API SMOKE TESTS COMPLETED SUCCESSFULLY ===")

if __name__ == "__main__":
    asyncio.run(run_api_smoke_tests())
