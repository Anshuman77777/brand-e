<<<<<<< HEAD
from dotenv import load_dotenv

load_dotenv("backend.env")

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers.knowledge import router as knowledge_router
from app.routers.webhook import router as webhook_router
from app.routers.comment_moderation import router as comment_moderation_router
from app.routers.agent_test import router as agent_router
from app.routers.studio import router as studio_router
from app.routers.instagram import router as instagram_router
from app.routers.products import router as products_router

# Automation routers
from app.routers.email_automation import router as email_automation_router
from app.routers.sms_automation import router as sms_automation_router


# Initialize FastAPI app
app = FastAPI(
    title="Brand-E API",
    version="1.0.0",
)


# ---------------------------------------------------------
# CORS
# ---------------------------------------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5173",
        "http://localhost:5173",
        "http://127.0.0.1:3000",
        "http://localhost:3000",
        "http://127.0.0.1:8000",
        "http://localhost:8000",
    ],
    allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1)(:\d+)?$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"],
)


# ---------------------------------------------------------
# Existing Brand-E routers
# ---------------------------------------------------------
app.include_router(webhook_router)
app.include_router(knowledge_router)
app.include_router(comment_moderation_router)
app.include_router(agent_router)
app.include_router(studio_router)
app.include_router(instagram_router)
app.include_router(products_router)


# ---------------------------------------------------------
# Automation routers
# ---------------------------------------------------------
app.include_router(email_automation_router)
app.include_router(sms_automation_router)


# ---------------------------------------------------------
# Health check
# ---------------------------------------------------------
@app.get("/")
def root():
    return {
        "message": "Brand-E API is running",
        "version": "1.0.0",
    }


@app.get("/health")
def health():
    return {
        "status": "ok",
    }
=======
from dotenv import load_dotenv

load_dotenv("backend.env")

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers.knowledge import router as knowledge_router
from app.routers.webhook import router as webhook_router
from app.routers.comment_moderation import router as comment_moderation_router
from app.routers.agent_test import router as agent_router
from app.routers.studio import router as studio_router
from app.routers.instagram import router as instagram_router
from app.routers.products import router as products_router
from app.routers.daily_intelligence import router as daily_intelligence_router

# Initialize FastAPI app
app = FastAPI(title="Brand-E API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5173",
        "http://localhost:5173",
        "http://127.0.0.1:3000",
        "http://localhost:3000",
        "http://127.0.0.1:8000",
        "http://localhost:8000",
    ],
    allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1)(:\d+)?$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"],
)


# Mount routers
app.include_router(webhook_router)
app.include_router(knowledge_router)
app.include_router(comment_moderation_router)
app.include_router(agent_router)
app.include_router(studio_router)
app.include_router(instagram_router)
app.include_router(products_router)
daily_intelligence_router
app.include_router(daily_intelligence_router)
>>>>>>> 1007e42ae711629568446745c435dc51f9a0eb93
