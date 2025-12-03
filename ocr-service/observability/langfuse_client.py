"""Langfuse observability integration."""
from typing import Any, Optional, Dict
from langfuse import Langfuse

from config import settings, Settings

try:
    from langfuse.callback import CallbackHandler
except ImportError:
    CallbackHandler = None


class LangfuseTracer:
    """Wrapper for Langfuse tracing functionality."""
    
    def __init__(self):
        self.langfuse: Optional[Langfuse] = None
        self.handler = None
        
        if settings.langfuse_public_key and settings.langfuse_secret_key:
            try:
                self.langfuse = Langfuse(
                    public_key=settings.langfuse_public_key,
                    secret_key=settings.langfuse_secret_key,
                    host=settings.langfuse_host
                )
                if CallbackHandler:
                    self.handler = CallbackHandler(
                        public_key=settings.langfuse_public_key,
                        secret_key=settings.langfuse_secret_key,
                        host=settings.langfuse_host
                    )
                print("[OK] Langfuse initialized successfully")
            except Exception as e:
                print(f"[WARNING] Langfuse initialization failed: {e}")
                print("Continuing without Langfuse tracing...")
        else:
            print("[WARNING] Langfuse credentials not found. Continuing without tracing...")
    
    def trace_generation(self, model: str, messages: list, image_path: str, filename: str, image_hash: str, hf_client: Any):
        """
        Trace a generation with Langfuse.
        
        Args:
            model: Model name
            messages: Chat messages
            image_path: Path to image
            filename: Original filename
            image_hash: Image hash for caching
            hf_client: HuggingFace client
            
        Returns:
            Completion object from API call
        """
        if not self.langfuse:
            # No tracing, just call API
            return hf_client.chat.completions.create(model=model, messages=messages)
        
        try:
            print(f"[DEBUG] Starting Langfuse trace for {filename}")
            
            with self.langfuse.start_as_current_generation(
                name="qwen_vl_extraction",
                model=model,
                input=[{"role": "user", "content": messages[0]["content"][0]["text"]}],
                metadata={
                    "filename": filename,
                    "image_path": image_path,
                    "image_included": True,
                    "source": "huggingface_qwen_vl",
                    "image_hash": image_hash
                }
            ) as generation:
                
                # Set parent trace
                self.langfuse.update_current_trace(
                    name="ocr.extract",
                    input={"filename": filename, "image_path": image_path},
                    metadata={"source": "huggingface_qwen_vl"}
                )
                
                # Run extraction
                completion = hf_client.chat.completions.create(model=model, messages=messages)
                
                extracted_text = completion.choices[0].message.content
                
                # Update generation with usage and cost
                if hasattr(completion, 'usage') and completion.usage:
                    input_tokens = completion.usage.prompt_tokens
                    output_tokens = completion.usage.completion_tokens
                    
                    # Calculate costs
                    input_cost = (input_tokens / 1_000_000) * Settings.QWEN_VL_INPUT_COST_PER_1M
                    output_cost = (output_tokens / 1_000_000) * Settings.QWEN_VL_OUTPUT_COST_PER_1M
                    total_cost = input_cost + output_cost
                    
                    print(f"[LANGFUSE DEBUG] Token Usage - Input: {input_tokens}, Output: {output_tokens}")
                    print(f"[LANGFUSE DEBUG] Costs - Total: ${total_cost:.6f}")
                    
                    generation.update(
                        output=extracted_text,
                        model=model,
                        usage_details={
                            "prompt_tokens": input_tokens,
                            "completion_tokens": output_tokens
                        },
                        cost_details={
                            "input": input_cost,
                            "output": output_cost,
                            "total": total_cost
                        }
                    )
                else:
                    generation.update(output=extracted_text)
                
                # Update trace output
                self.langfuse.update_current_trace(
                    output={"success": True}
                )
                
                print(f"[INFO] Langfuse trace completed for {filename}")
                
                return completion
                
        except Exception as e:
            import traceback
            print(f"[ERROR] Langfuse tracing failed: {e}")
            print(f"[ERROR] Traceback: {traceback.format_exc()}")
            # Fallback to non-traced call
            return hf_client.chat.completions.create(model=model, messages=messages)
    
    def flush(self):
        """Flush Langfuse traces."""
        if self.langfuse:
            self.langfuse.flush()
