"""Configuration settings for the OCR service."""
import os
from typing import Optional


class Settings:
    """Application settings loaded from environment variables."""
    
    # Model pricing (per 1M tokens) - Hyperbolic pricing for Qwen2.5-VL-7B
    QWEN_VL_INPUT_COST_PER_1M = 0.10
    QWEN_VL_OUTPUT_COST_PER_1M = 0.10
    
    def __init__(self):
        # Ollama settings
        self.ollama_host = os.getenv("OLLAMA_HOST", "http://localhost:11434")
        self.ollama_model = os.getenv("OLLAMA_MODEL", "bakllava:latest")
        self.request_timeout = float(os.getenv("OLLAMA_TIMEOUT_SECONDS", "120"))
        self.temperature = float(os.getenv("OLLAMA_TEMPERATURE", "0.1"))
        self.num_predict = int(os.getenv("OLLAMA_NUM_PREDICT", "2048"))
        
        # Feature flags
        self.enable_preprocessing = os.getenv("ENABLE_IMAGE_PREPROCESSING", "true").lower() == "true"
        self.use_consensus = os.getenv("USE_CONSENSUS_MODE", "true").lower() == "true"
        
        # Langfuse settings
        self.langfuse_public_key = os.getenv("LANGFUSE_PUBLIC_KEY")
        self.langfuse_secret_key = os.getenv("LANGFUSE_SECRET_KEY")
        self.langfuse_host = os.getenv("LANGFUSE_HOST", "https://cloud.langfuse.com")
        
        # API keys
        self.hf_token = os.getenv("HF_TOKEN")
        self.groq_api_key = os.getenv("GROQ_API_KEY")
        
        # Feedback & learning directories
        self.feedback_dir = os.getenv("FEEDBACK_DIR", "./handwriting_feedback")
        self.corrections_cache_dir = os.path.join(self.feedback_dir, "corrections")
        
        # Create directories
        os.makedirs(self.feedback_dir, exist_ok=True)
        os.makedirs(self.corrections_cache_dir, exist_ok=True)


# Global settings instance
settings = Settings()
