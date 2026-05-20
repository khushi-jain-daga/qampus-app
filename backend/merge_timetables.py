import pandas as pd
import json
import glob

def clean_data():
    master_list = []
    excel_files = glob.glob("VI Sem*.xlsx")
    
    # JECRC Standard Slots
    lecture_slots = ["8:00-8:50", "8:50-9:40", "9:40-10:30", "10:30-11:20", "11:20-12:05", "12:05-12:50"]
    days_of_week = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

    for file in excel_files:
        try:
            # Step 1: Load the sheet and find the Room
            df_raw = pd.read_excel(file, header=None)
            room_name = "KAB 301"
            for cell in df_raw.values.flatten():
                if "LT :" in str(cell):
                    room_name = str(cell).split("LT :")[-1].strip()

            # Step 2: "ffill" (Forward Fill) the days if they are merged
            df = pd.read_excel(file, skiprows=3, header=None)
            df[0] = df[0].ffill() 

            for _, row in df.iterrows():
                day = str(row[0]).strip()
                if day in days_of_week:
                    # Scan all 6 lecture columns
                    for i in range(1, 7):
                        subject = str(row[i]).strip()
                        # Capture anything that looks like a subject or Lab
                        if subject != 'nan' and len(subject) > 2:
                            master_list.append({
                                "day": day,
                                "slot": f"Lecture {i}",
                                "time": lecture_slots[i-1],
                                "room": room_name,
                                "subject": subject,
                                "status": "Occupied"
                            })
        except Exception as e:
            print(f"Error: {e}")

    # Remove duplicates if any
    unique_data = [dict(t) for t in {tuple(d.items()) for d in master_list}]

    with open('timetable.json', 'w') as f:
        json.dump(unique_data, f, indent=4)
    
    print(f"✅ FINAL SUCCESS! Found {len(unique_data)} occupied slots.")

if __name__ == "__main__":
    clean_data()