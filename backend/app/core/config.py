from dotenv import load_dotenv
import os

# Load backend/backend.env first
load_dotenv("backend.env")
load_dotenv()

# Webhook Configuration
VERIFY_TOKEN = os.getenv("SECRET_TOKEN")

# Hugging Face Configuration
HF_TOKEN = os.getenv("HF_TOKEN")
HF_MODEL_ID = os.getenv("HF_MODEL_ID", "BAAI/bge-m3")

# LLM Configuration
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
GROQ_MODEL = os.getenv("GROQ_MODEL", "openai/gpt-oss-120b")
GROQ_CLASSIFIER_MODEL = os.getenv(
    "GROQ_CLASSIFIER_MODEL",
    "openai/gpt-oss-20b",
)
GROQ_BASE_URL = "https://api.groq.com/openai/v1"

# Brand social links (used in generated marketing emails)
INSTAGRAM_HANDLE = os.getenv("INSTAGRAM_HANDLE", "@cosmeticsbybd")
INSTAGRAM_PROFILE_URL = os.getenv(
    "INSTAGRAM_PROFILE_URL",
    "https://www.instagram.com/cosmeticsbybd",
)

# Agent trace logging
AGENT_TRACE_ENABLED = os.getenv("AGENT_TRACE_ENABLED", "false")
AGENT_TRACE_DIR = os.getenv("AGENT_TRACE_DIR", "logs/agent_traces")

# Supabase
SUPABASE_SERVICE_ROLE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY")

# WhatsApp Cloud API
WHATSAPP_ACCESS_TOKEN = os.getenv("WHATSAPP_ACCESS_TOKEN")
WHATSAPP_PHONE_NUMBER_ID = os.getenv("WHATSAPP_PHONE_NUMBER_ID")
WHATSAPP_API_VERSION = os.getenv(
    "WHATSAPP_API_VERSION",
    "v23.0",
)