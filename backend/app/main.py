from dotenv import load_dotenv

load_dotenv("backend.env")

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers.knowledge import router as knowledge_router
from app.routers.webhook import router as webhook_router
from app.routers.comment_moderation import router as comment_moderation_router
from app.routers.agent_test import router as agent_router
from app.routers.products import router as products_router

# Initialize FastAPI app
app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5173",
        "http://localhost:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount routers
app.include_router(webhook_router)
app.include_router(knowledge_router)
app.include_router(comment_moderation_router)
app.include_router(agent_router)
app.include_router(products_router)