"""Response parsing utilities."""
import json
import tomllib
from typing import Dict, Any


def parse_response(text: str) -> Dict[str, Any]:
    """
    Parse LLM response, handling TOML or JSON formatting.
    
    Args:
        text: Raw LLM response text
        
    Returns:
        Parsed dictionary
    """
    extracted_text = text.strip()
    
    # Remove markdown code blocks if present
    if extracted_text.startswith("```toml"):
        extracted_text = extracted_text[7:]
    elif extracted_text.startswith("```json"):
        extracted_text = extracted_text[7:]
    elif extracted_text.startswith("```"):
        extracted_text = extracted_text[3:]
    
    if extracted_text.endswith("```"):
        extracted_text = extracted_text[:-3]
        
    extracted_text = extracted_text.strip()

    try:
        # Try parsing as TOML first (preferred format)
        return tomllib.loads(extracted_text)
    except Exception:
        # Fallback to JSON if TOML fails
        try:
            return json.loads(extracted_text)
        except json.JSONDecodeError:
            return {"raw_text": extracted_text, "error": "Failed to parse as TOML or JSON"}
