import pandas as pd
import json
import os

# File to store last evaluation
CACHE_FILE = "last_evaluation.json"

# Function to load cache
def load_cache():
    if os.path.exists(CACHE_FILE):
        with open(CACHE_FILE, "r") as f:
            return json.load(f)
    return None

# Function to save cache
def save_cache(data):
    with open(CACHE_FILE, "w") as f:
        json.dump(data, f)

# Function to predict groundwater and fluoride
def predict_groundwater(district, village, pincode):
    # Load datasets
    df_groundwater = pd.read_csv("ground_water.csv")
    df_fluoride = pd.read_csv("flourine.csv")

    # Merge both
    merged_df = pd.merge(df_groundwater, df_fluoride, on=['district', 'village', 'pincode'], how='inner')
    merged_df = merged_df.drop_duplicates(subset=['district', 'village', 'pincode'])

    # Ensure numeric types
    merged_df['groundwater'] = pd.to_numeric(merged_df['groundwater'], errors='coerce')
    merged_df['fluoride'] = pd.to_numeric(merged_df['fluoride'], errors='coerce')

    # Prepare cache input
    current_input = {"district": district, "village": village, "pincode": pincode}

    # Check if same input already evaluated
    last_eval = load_cache()
    if last_eval and last_eval["district"].lower() == district.lower() \
       and last_eval["village"].lower() == village.lower() \
       and str(last_eval["pincode"]) == str(pincode):
        return {
            "message": "You already evaluated these values. Please change the input before evaluating again.",
            "groundwater": last_eval["groundwater"],
            "fluoride": last_eval["fluoride"],
            "cached": True
        }

    # Search for record
    row = merged_df[
        (merged_df['district'].str.lower() == district.lower()) &
        (merged_df['village'].str.lower() == village.lower()) &
        (merged_df['pincode'] == int(pincode))
    ]

    if row.empty:
        return {"message": "No data found for this location.", "cached": False}

    groundwater = float(row.iloc[0]['groundwater'])
    fluoride = float(row.iloc[0]['fluoride'])

    # Save to cache
    result = {
        "district": district,
        "village": village,
        "pincode": pincode,
        "groundwater": groundwater,
        "fluoride": fluoride
    }
    save_cache(result)

    return {
        "message": "✅ New evaluation completed successfully.",
        "groundwater": groundwater,
        "fluoride": fluoride,
        "cached": False
    }

# Example direct execution (for testing in Colab)
if __name__ == "__main__":
    district = input("Enter district: ")
    village = input("Enter village: ")
    pincode = input("Enter pincode: ")
    result = predict_groundwater(district, village, pincode)
    print(result)
