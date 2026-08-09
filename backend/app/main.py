from fastapi import FastAPI
from app.routers.knowledge import router as knowledge_router
from app.routers.webhook import router as webhook_router

# Initialize FastAPI app
app = FastAPI()

# Mount routers
app.include_router(webhook_router)
app.include_router(knowledge_router)