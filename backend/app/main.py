from fastapi import FastAPI
from app.routers.webhook import router as webhook_router

# Initialize FastAPI app
app = FastAPI()

# Mount routers
app.include_router(webhook_router)