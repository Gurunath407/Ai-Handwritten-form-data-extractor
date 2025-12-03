"""HuggingFace API integration for vision-based OCR."""
import base64
from typing import Dict, Any, Optional
from openai import OpenAI

from config import settings
from llm.prompts import build_extraction_prompt
from postprocessing.parser import parse_response


def extract_with_huggingface(
    image_path: str,
    filename: str,
    hf_client: OpenAI,
    langfuse_tracer: Optional[Any] = None,
    image_hash: Optional[str] = None
) -> Dict[str, Any]:
    """
    Extract handwriting using HuggingFace Qwen2.5-VL model.
    
    Args:
        image_path: Path to image file
        filename: Original filename
        hf_client: OpenAI client configured for HuggingFace
        langfuse_tracer: Optional Langfuse tracer for observability
        image_hash: Optional image hash for caching
        
    Returns:
        Extraction result dictionary
    """
    try:
        # Encode image
        with open(image_path, "rb") as image_file:
            image_data = base64.standard_b64encode(image_file.read()).decode("utf-8")
        
        prompt = build_extraction_prompt()
        
        # Prepare messages
        messages = [
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": prompt},
                    {"type": "image_url", "image_url": {"url": f"data:image/jpeg;base64,{image_data}"}}
                ]
            }
        ]
        
        # Call API with optional tracing
        if langfuse_tracer:
            completion = langfuse_tracer.trace_generation(
                model="Qwen/Qwen2.5-VL-7B-Instruct:hyperbolic",
                messages=messages,
                image_path=image_path,
                filename=filename,
                image_hash=image_hash,
                hf_client=hf_client
            )
        else:
            completion = hf_client.chat.completions.create(
                model="Qwen/Qwen2.5-VL-7B-Instruct:hyperbolic",
                messages=messages
            )
        
        # Extract and parse response
        extracted_text = completion.choices[0].message.content
        structured_data = parse_response(extracted_text)
        
        return {
            "success": True,
            "filename": filename,
            "extracted_data": structured_data,
            "message": "Handwriting extracted successfully using HuggingFace",
            "source": "huggingface_qwen_vl"
        }
        
    except Exception as e:
        import traceback
        error_msg = f"{type(e).__name__}: {str(e)}"
        print(f"[ERROR] HuggingFace extraction failed: {error_msg}")
        print(f"[ERROR] Traceback: {traceback.format_exc()}")
        
        return {
            "success": False,
            "filename": filename,
            "error": error_msg,
            "message": f"HuggingFace extraction failed: {error_msg}",
            "source": "huggingface_qwen_vl"
        }
