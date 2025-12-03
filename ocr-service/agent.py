"""Refactored HandwritingExtractionAgent using modular components."""
from typing import Dict, Any
from openai import OpenAI

from config import settings
from cache import get_image_hash, get_cached_correction, save_correction, export_finetune_dataset
from llm import extract_with_huggingface, extract_with_groq
from observability import LangfuseTracer

try:
    from groq import Groq
except ImportError:
    Groq = None


class HandwritingExtractionAgent:
    """Main orchestrator for handwriting extraction."""
    
    def __init__(self):
        # Initialize API clients
        self.hf_client = None
        if settings.hf_token:
            self.hf_client = OpenAI(
                base_url="https://router.huggingface.co/v1",
                api_key=settings.hf_token,
            )
            print("[OK] HuggingFace API configured (Qwen2.5-VL-7B-Instruct)")
        else:
            print("[WARNING] HuggingFace token not configured")
        
        self.groq_client = None
        if settings.groq_api_key and settings.groq_api_key.strip() and settings.groq_api_key != "your_groq_api_key_here" and Groq:
            try:
                self.groq_client = Groq(api_key=settings.groq_api_key)
                print("[OK] Groq API configured")
            except Exception as e:
                print(f"[WARNING] Failed to initialize Groq client: {e}")
        else:
            print("[WARNING] Groq API key not configured")
        
        # Initialize Langfuse tracer
        self.langfuse_tracer = LangfuseTracer()
        
        print(f"[OK] Ollama configured (host={settings.ollama_host}, model={settings.ollama_model})")
    
    def extract_handwriting(self, image_path: str, filename: str) -> Dict[str, Any]:
        """
        Main extraction method.
        
        Args:
            image_path: Path to image file
            filename: Original filename
            
        Returns:
            Extraction result dictionary
        """
        try:
            print(f"[DEBUG] Starting extraction for {filename}")
            
            # Check for cached correction first
            image_hash = get_image_hash(image_path)
            cached = get_cached_correction(image_hash)
            if cached:
                print(f"[INFO] Using cached correction for {filename}")
                return {
                    "success": True,
                    "filename": filename,
                    "extracted_data": cached["data"],
                    "message": "Used human-corrected result from cache",
                    "source": "cached_correction"
                }
            
            # Prefer HuggingFace (supports vision)
            if self.hf_client:
                print(f"[DEBUG] Using HuggingFace for {filename}")
                result = extract_with_huggingface(
                    image_path,
                    filename,
                    self.hf_client,
                    self.langfuse_tracer if self.langfuse_tracer.langfuse else None,
                    image_hash
                )
                
                # Flush Langfuse traces
                if self.langfuse_tracer:
                    self.langfuse_tracer.flush()
                
                return result
            else:
                # Fallback to Groq (will return error for images)
                print(f"[DEBUG] Falling back to Groq for {filename}")
                return extract_with_groq(image_path, filename, self.groq_client)
                
        except Exception as e:
            import traceback
            print(f"[ERROR] extract_handwriting failed for {filename}: {type(e).__name__}: {str(e)}")
            print(f"[ERROR] Traceback: {traceback.format_exc()}")
            return {
                "success": False,
                "filename": filename,
                "error": str(e),
                "message": f"Extraction failed: {type(e).__name__}",
                "source": "error"
            }
    
    def provide_feedback(self, image_path: str, filename: str, corrected_data: Dict[str, Any]):
        """
        Provide human feedback to correct an extraction.
        
        Args:
            image_path: Path to image file
            filename: Original filename
            corrected_data: Corrected extraction data
        """
        image_hash = get_image_hash(image_path)
        save_correction(image_hash, corrected_data, image_path)
        
        # Log to Langfuse as ground truth
        if self.langfuse_tracer.langfuse:
            try:
                self.langfuse_tracer.langfuse.trace(
                    name="handwriting_correction",
                    input={"image_path": filename, "image_hash": image_hash},
                    output={"corrected_data": corrected_data}
                )
            except Exception as e:
                print(f"[WARNING] Failed to log correction to Langfuse: {e}")
        
        print(f"[SUCCESS] Feedback accepted for {filename}. Future requests will use this correction.")
    
    def export_finetune_dataset(self):
        """Export all human-corrected examples for fine-tuning."""
        return export_finetune_dataset()
