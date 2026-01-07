
import os
from pathlib import Path
from dotenv import load_dotenv
import gspread
from google.oauth2.service_account import Credentials

# Load env vars
env_path = Path(__file__).parent / ".env"
load_dotenv(env_path)

print(f"Loading config from: {env_path.absolute()}")

SHEET_ID = os.getenv("GOOGLE_SHEET_ID")
CREDENTIALS_PATH = os.getenv("GOOGLE_CREDENTIALS_PATH", "credentials.json")
PORT = os.getenv("API_PORT")

print(f"API_PORT: {PORT}")
print(f"SHEET_ID: {SHEET_ID}")
print(f"CREDENTIALS_PATH: {CREDENTIALS_PATH}")

if not SHEET_ID:
    print("ERROR: GOOGLE_SHEET_ID is missing")
    exit(1)

cred_path = Path(__file__).parent / CREDENTIALS_PATH
if not cred_path.exists():
    print(f"ERROR: Credentials file not found at {cred_path}")
    exit(1)

try:
    scopes = [
        'https://www.googleapis.com/auth/spreadsheets',
        'https://www.googleapis.com/auth/drive'
    ]
    credentials = Credentials.from_service_account_file(
        str(cred_path),
        scopes=scopes
    )
    client = gspread.authorize(credentials)
    print("Auth successful.")
    
    print(f"Attempting to open sheet with ID: {SHEET_ID}")
    spreadsheet = client.open_by_key(SHEET_ID)
    print(f"Successfully opened spreadsheet: {spreadsheet.title}")
    
    worksheets = spreadsheet.worksheets()
    print("Worksheets found:", [ws.title for ws in worksheets])
    
    required = ["Input", "Calc", "Output"]
    missing = [r for r in required if r not in [ws.title for ws in worksheets]]
    if missing:
        print(f"WARNING: Missing sheets: {missing}")
    else:
        print("All required sheets present.")
        
except Exception as e:
    print(f"CONNECTION FAILED: {e}")
