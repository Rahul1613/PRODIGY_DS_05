import os
import sys
import subprocess
import kagglehub

# Add parent directory to path so we can import modules
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from backend.sample_kaggle_data import sample_real_kaggle_dataset

def main():
    print("=== AUTOMATED REAL KAGGLE DATASET INTEGRATION ===")
    try:
        # 1. Download dataset via kagglehub
        print("Downloading sobhanmoosavi/us-accidents dataset via kagglehub...")
        print("Note: This is a 3.5 GB download and may take several minutes depending on your internet connection.")
        
        path = kagglehub.dataset_download("sobhanmoosavi/us-accidents")
        print(f"\n✓ Download finished. Cached dataset path: {path}")
        
        # 2. Find the CSV file inside the downloaded path
        csv_file = None
        for root, dirs, files in os.walk(path):
            for file in files:
                if file.endswith(".csv"):
                    csv_file = os.path.join(root, file)
                    break
                    
        if not csv_file:
            print("Error: No CSV file found in the downloaded Kaggle files.")
            return
            
        print(f"Targeting raw Kaggle CSV file: {csv_file}")
        
        # 3. Sample 50,000 records directly from the cache to keep disk space low
        sample_size = 50000
        output_sample_path = "data/US_Accidents_sample.csv"
        
        print(f"Sampling {sample_size} records from the raw file to {output_sample_path}...")
        success = sample_real_kaggle_dataset(
            raw_csv_path=csv_file, 
            sample_size=sample_size, 
            output_path=output_sample_path
        )
        
        if not success:
            print("Error: Dataset sampling failed.")
            return
            
        # 4. Retrain models on real Kaggle samples
        print("\nRetraining ML models on the real Kaggle sample data...")
        # Get python executable in current venv
        python_exe = sys.executable
        # Run backend/train_models.py
        result = subprocess.run([python_exe, "backend/train_models.py"], capture_output=False)
        if result.returncode == 0:
            print("\n✓ SUCCESS: Models trained on real Kaggle data successfully!")
            print("The dashboard will update instantly on refresh.")
        else:
            print("Error: Model training returned a non-zero exit code.")
            
    except Exception as e:
        print(f"Error during Kaggle dataset integration: {e}")

if __name__ == "__main__":
    main()
