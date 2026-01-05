# app/main.py
from fastapi import FastAPI
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware   # ← This import was missing!
from app.routers import auth, oauth ,sso # Import the router
from dotenv import load_dotenv
load_dotenv()

app = FastAPI(title="My Awesome API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # Vite frontend port
    # For development only: allow_origins=["*"],  # Allow all origins (less secure)
    allow_credentials=True,
    allow_methods=["*"],   # Allows all methods (GET, POST, OPTIONS, etc.)
    allow_headers=["*"],   # Allows all headers
)
# Include the router
app.include_router(auth.router)
app.include_router(oauth.router)
app.include_router(sso.router) 
@app.get("/")
def root():
    return {"message": "API is running! Go to /docs for Swagger UI"}