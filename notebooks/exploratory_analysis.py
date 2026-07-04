import os
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

def run_offline_eda():
    print("=== STARTING OFFLINE EXPLORATORY DATA ANALYSIS (EDA) ===")
    
    # 1. Load sample dataset
    data_path = "data/US_Accidents_sample.csv"
    if not os.path.exists(data_path):
        print(f"Error: Dataset not found at {data_path}. Please run generate_data.py first.")
        return
        
    df = pd.read_csv(data_path)
    df["Start_Time"] = pd.to_datetime(df["Start_Time"])
    df["Hour"] = df["Start_Time"].dt.hour
    
    # Create reports output directory
    os.makedirs("reports", exist_ok=True)
    
    # 2. Print Summary Statistics
    total_accidents = len(df)
    print(f"Total Logged Accidents: {total_accidents:,}")
    print(f"Mean Severity Score: {df['Severity'].mean():.3f} / 4.000")
    print(f"Median Temperature: {df['Temperature(F)'].median():.1f}°F")
    print(f"Median Visibility: {df['Visibility(mi)'].median():.1f} miles")
    print("\nAccidents by State:")
    print(df["State"].value_counts().to_string())
    
    print("\nAccidents by Weather Condition:")
    print(df["Weather_Condition"].value_counts().to_string())
    
    # 3. Figure 1: Severity Distribution
    plt.figure(figsize=(7, 4.5))
    sns.set_theme(style="darkgrid")
    
    colors = ["#10b981", "#3b82f6", "#f59e0b", "#f43f5e"] # Green, Blue, Amber, Rose
    ax1 = sns.countplot(x="Severity", data=df, hue="Severity", palette=colors, legend=False)
    plt.title("US Traffic Accidents Severity Distribution", fontsize=12, fontweight="bold", pad=12)
    plt.xlabel("Severity Level (1=Minor Delay, 4=Critical Road Closure)", fontsize=10)
    plt.ylabel("Accident Count", fontsize=10)
    
    # Add count labels on top of bars
    for p in ax1.patches:
        ax1.annotate(f"{int(p.get_height()):,}", 
                     (p.get_x() + p.get_width() / 2., p.get_height() + 100), 
                     ha="center", va="center", fontsize=9, xytext=(0, 5), 
                     textcoords="offset points")
                     
    fig1_path = "reports/severity_distribution.png"
    plt.tight_layout()
    plt.savefig(fig1_path, dpi=200)
    plt.close()
    print(f"Saved: {fig1_path}")
    
    # 4. Figure 2: Hourly Accident Distribution (Rush Hour highlights)
    plt.figure(figsize=(9, 4.5))
    hourly_counts = df.groupby("Hour").size().reset_index(name="count")
    
    ax2 = sns.lineplot(x="Hour", y="count", data=hourly_counts, color="#3b82f6", linewidth=2.5)
    plt.fill_between(hourly_counts["Hour"], hourly_counts["count"], color="#3b82f6", alpha=0.15)
    
    # Highlight morning rush hour (7-9 AM) and evening rush hour (4-6 PM)
    plt.axvspan(7, 9, color="orange", alpha=0.12, label="Morning Rush (7-9 AM)")
    plt.axvspan(16, 18, color="red", alpha=0.1, label="Evening Rush (4-6 PM)")
    
    plt.title("Diurnal Traffic Accident Distribution (24-Hour Cycle)", fontsize=12, fontweight="bold", pad=12)
    plt.xlabel("Hour of Day (0-23)", fontsize=10)
    plt.ylabel("Accident Count", fontsize=10)
    plt.xticks(range(0, 24))
    plt.legend(loc="upper left", fontsize=9)
    
    fig2_path = "reports/hourly_distribution.png"
    plt.tight_layout()
    plt.savefig(fig2_path, dpi=200)
    plt.close()
    print(f"Saved: {fig2_path}")
    
    # 5. Figure 3: Weather Factors Boxplot (Temp vs Severity)
    plt.figure(figsize=(8, 5))
    sns.boxplot(x="Weather_Condition", y="Temperature(F)", data=df, hue="Weather_Condition", palette="Set2", legend=False)
    plt.title("Temperature Distributions by Weather Condition", fontsize=12, fontweight="bold", pad=12)
    plt.xlabel("Weather Condition", fontsize=10)
    plt.ylabel("Temperature (°F)", fontsize=10)
    
    fig3_path = "reports/temperature_by_weather.png"
    plt.tight_layout()
    plt.savefig(fig3_path, dpi=200)
    plt.close()
    print(f"Saved: {fig3_path}")
    
    print("\n=== OFFLINE EDA PROCESSING COMPLETED SUCCESSFULY ===")

if __name__ == "__main__":
    run_offline_eda()
