"""Correction cache for feedback and learning."""
import json
import os
import hashlib
from typing import Dict, Any, Optional, List

from config import settings


def get_image_hash(image_path: str) -> str:
    """Generate a stable hash for the image."""
    with open(image_path, "rb") as f:
        return hashlib.sha256(f.read()).hexdigest()[:16]


def get_cached_correction(image_hash: str) -> Optional[Dict[str, Any]]:
    """Check if a corrected extraction exists for this image."""
    cache_path = os.path.join(settings.corrections_cache_dir, f"{image_hash}.json")
    if os.path.exists(cache_path):
        try:
            with open(cache_path, "r") as f:
                return json.load(f)
        except Exception as e:
            print(f"[WARNING] Failed to load cached correction: {e}")
    return None


def save_correction(image_hash: str, corrected_data: Dict[str, Any], original_image_path: str):
    """Save a human-corrected extraction for future use."""
    import time
    cache_path = os.path.join(settings.corrections_cache_dir, f"{image_hash}.json")
    metadata = {
        "corrected_at": time.time(),
        "original_image": os.path.basename(original_image_path),
        "data": corrected_data
    }
    with open(cache_path, "w") as f:
        json.dump(metadata, f, indent=2)
    print(f"[INFO] Saved correction for image hash {image_hash}")


def export_finetune_dataset() -> List[Dict[str, Any]]:
    """
    Export all human-corrected examples as a fine-tuning dataset.
    Returns list of { "image_hash", "completion", "metadata" }.
    """
    dataset = []
    for file in os.listdir(settings.corrections_cache_dir):
        if file.endswith(".json"):
            path = os.path.join(settings.corrections_cache_dir, file)
            try:
                with open(path, "r") as f:
                    data = json.load(f)
                    dataset.append({
                        "image_hash": file.replace(".json", ""),
                        "completion": data["data"],
                        "metadata": {
                            "corrected_at": data.get("corrected_at"),
                            "original_image": data.get("original_image")
                        }
                    })
            except Exception as e:
                print(f"[WARNING] Skipping corrupted feedback file {file}: {e}")
    return dataset
