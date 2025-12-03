"""Groq API integration (text-only fallback)."""
from typing import Dict, Any

from config import settings


def extract_with_groq(image_path: str, filename: str, groq_client: Any = None) -> Dict[str, Any]:
    """
    Groq models are text-only and cannot process images.
    This is a fallback that returns an error message.
    
    Args:
        image_path: Path to image file (unused)
        filename: Original filename
        groq_client: Groq client (unused)
        
    Returns:
        Error result dictionary
    """
    return {
        "success": False,
        "filename": filename,
        "error": "Groq API models don't support vision/image inputs",
        "message": "Please configure HF_TOKEN for HuggingFace vision model (Qwen2.5-VL-7B-Instruct) to process images"
    }
