# PRODIGY_DS_05: Traffic Accident Analytics Dashboard
## Prodigy InfoTech Data Science Internship (Task-05)

An executive-level, production-ready Business Intelligence (BI) and Machine Learning platform analyzing traffic accidents across the United States. Designed to identify safety risk factors related to road conditions, meteorological factors, geographic hotspots, and temporal cycles.

---

## 🚀 Features

### 📊 Executive BI Dashboard
* **Dynamic KPIs**: Instant summaries of total incidents, average severity, daily rates, and worst weather/time windows.
* **Temporal Distributions**: High-fidelity charts showing accident counts by hour (diurnal commute cycles), day of week, and seasonal month trends.
* **Roadway Risk Summaries**: Breakdown of incident percentages occurring near crossings, junctions, traffic signals, and stop signs.

### 🗺️ GIS Accident Mapping (React Leaflet)
* **Custom Cyberpunk Markers**: Custom HTML-based pulsing glowing circles color-coded by severity, replacing generic map pins for a premium SaaS look.
* **Accident Density Heatmap**: Canvas overlays drawing large overlapping semi-transparent density grids to track hot zones.
* **Dynamic Centering & Fly-to**: Selecting cascading states or cities triggers automatic zooms. Click cards on the sidebar list to fly-to and open popups with meteorological readings.

### 🧪 ML Severity Classifier Simulator
* **Interactive Inference Simulator**: Set slider levels for Temperature, Humidity, Pressure, Visibility, Wind Speed, and Precipitation, tick infrastructure checkboxes, and query saved model weights in real time.
* **Predictive Classifiers**: Compare outputs between **Random Forest**, **XGBoost**, and **Decision Tree** models.
* **Feature Importances visualizer**: See which features (e.g. weather conditions, junctions, twilight status) influenced the active classifier.

### 📑 Reporting & Data Exporting
* **CSV Downloader**: Export custom filtered dataset subsets to CSV instantaneously.
* **Insights Report compiler**: Synthesizes custom Markdown report summaries (severity profile, weather breakdown, top dangerous streets) based on current filters.

---

## 🛠️ Technologies Used

### Backend Data Science
* **FastAPI**: Asynchronous web framework for high-throughput, low-latency REST API endpoints.
* **Pandas & NumPy**: Core data manipulation and matrix algebra.
* **Scikit-Learn**: Machine learning preprocessing (train/test splits, imputation, metrics reporting, Decision Tree, Random Forest models).
* **XGBoost**: Extreme Gradient Boosting classifier for high-performance severity predictions.
* **Joblib**: Serialized saving and loading of model weights.

### Frontend Client
* **React 18 & TypeScript**: Component architecture with strict typing.
* **Vite**: Rapid asset compilation and hot reloading module bundler.
* **Tailwind CSS**: Custom dark glassmorphism theme utility classes.
* **Recharts**: Responsive SVGs for area charts, bar charts, donut charts, and custom grid correlations.
* **React Leaflet (OpenStreetMap)**: Dynamic spatial GIS mapping.
* **Framer Motion**: Smooth entry slides and hover spring transitions.
* **Lucide React**: Clean vector dashboards icons.

---

## 📁 Project Structure

```
traffic-analytics/
├── backend/                  # FastAPI codebase
│   ├── main.py               # REST API Router (Endpoints, CORS, predictions)
│   ├── data_processor.py     # CSV loading, dynamic query filters
│   ├── generate_data.py      # Statistical data generator (schema matching)
│   └── train_models.py       # ML Pipeline trainer (Random Forest, XGBoost, Decision Tree)
├── frontend/                 # Vite + React + TS Client
│   ├── src/
│   │   ├── components/       # Reusable components (Sidebar, Navbar, FilterPanel, StatCard)
│   │   ├── App.tsx           # Layout, state coordinator, API fetchers
│   │   ├── index.css         # Tailwind configurations & custom Leaflet overrides
│   │   └── api.ts            # Type interfaces & backend fetching helpers
│   ├── tailwind.config.js    # Glassmorphic themes variables
│   └── index.html            # Web entry point
├── data/                     # CSV raw dataset files
├── models/                   # Serialized classifiers (.joblib) & metadata (.json)
├── notebooks/                # Jupyter EDA notebooks & scripts
├── reports/                  # Generated insights reports & offline EDA figures
├── screenshots/              # UI previews and graphics
├── requirements.txt          # Python requirements dependencies
└── .gitignore                # Version control exclusions
```

---

## ⚙️ Installation & Running

### 1. Backend Server Setup
From the project root directory, set up your Python virtual environment and run the FastAPI server:

```bash
# Create and activate python virtual environment
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install python dependencies
pip install -r requirements.txt

# Generate the mock dataset and train the ML models (pre-saved to models/)
python3 backend/generate_data.py
python3 backend/train_models.py

# Run the FastAPI server locally on port 8000
uvicorn backend.main:app --reload
```
The REST API documentation will be available at `http://127.0.0.1:8000/docs`.

### 2. Frontend Client Setup
From the project root directory, navigate to the frontend folder, install npm packages and launch Vite:

```bash
# Navigate to client folder
cd frontend

# Install node dependencies
npm install

# Run Vite local development server
npm run dev
```
The React application will be served at `http://localhost:5173`.

---

## 📈 ML Model Performance Summaries

Our classifiers were trained on a stratified 80% split and tested on a 20% validation split (3,000 records). Performance scores are saved directly in `models/model_metrics.json`:

| Classifier Model | Validation Accuracy | F1 Macro Avg | Key Contributing Risk Features |
| :--- | :---: | :---: | :--- |
| **Random Forest** | 62.3% | 0.3364 | Visibility, Humidity, Coordinates, Temperature |
| **XGBoost** | 62.2% | 0.3372 | Weather Condition Code, Junction, Sunrise Sunset Code |
| **Decision Tree** | 59.0% | 0.3263 | Weather Condition Code, Coordinates, Temperature |

---

## 🔮 Future Improvements
1. **Database Integration**: Implement PostgreSQL with PostGIS extension for spatial queries.
2. **WebSocket Integration**: Connect real-time feeds using standard WebSockets.
3. **Deep Learning Forecasting**: Incorporate PyTorch Neural Networks for forecasting accident density probability based on weather API inputs.

---

## 📄 License
This project is licensed under the MIT License - see the LICENSE file for details.
Designed and built by **Rahul** for Prodigy InfoTech Internship 2026.
