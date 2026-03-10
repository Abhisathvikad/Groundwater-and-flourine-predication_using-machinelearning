import pandas as pd

# Load the two CSV files
df_groundwater = pd.read_csv("ground_water.csv")
df_fluoride = pd.read_csv("flourine.csv")

# Check column names
print("Groundwater columns:", df_groundwater.columns.tolist())
print("Fluoride columns:", df_fluoride.columns.tolist())

# Merge CSVs on district, village, pincode
merged_df = pd.merge(df_groundwater, df_fluoride, on=['district','village','pincode'], how='inner')

# Remove duplicates (keep first occurrence)
merged_df = merged_df.drop_duplicates(subset=['district','village','pincode'])

# Ensure numeric types
merged_df['groundwater'] = pd.to_numeric(merged_df['groundwater'], errors='coerce')
merged_df['fluoride'] = pd.to_numeric(merged_df['fluoride'], errors='coerce')

# User input
district = input("Enter district: ").strip()
village = input("Enter village: ").strip()
pincode = int(input("Enter pincode: ").strip())

# Lookup in merged dataset
row = merged_df[(merged_df['district'].str.lower() == district.lower()) &
                (merged_df['village'].str.lower() == village.lower()) &
                (merged_df['pincode'] == pincode)]

if row.empty:
    print("No data found for this location")
else:
    groundwater = float(row.iloc[0]['groundwater'])
    fluoride = float(row.iloc[0]['fluoride'])
    print(f"Groundwater (m): {groundwater}")
    print(f"Fluoride (mg/l): {fluoride}")
