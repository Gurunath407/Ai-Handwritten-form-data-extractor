"""Image preprocessing utilities."""
import base64
import io
from PIL import Image, ImageEnhance, ImageFilter
from config import settings


def preprocess_image(image_path: str) -> Image.Image:
    """
    Preprocess image for better OCR results.
    
    Args:
        image_path: Path to the image file
        
    Returns:
        Preprocessed PIL Image
    """
    img = Image.open(image_path)
    
    # Convert to RGB if needed
    if img.mode != 'RGB':
        img = img.convert('RGB')
    
    # Enhance contrast
    enhancer = ImageEnhance.Contrast(img)
    img = enhancer.enhance(1.5)
    
    # Enhance sharpness
    enhancer = ImageEnhance.Sharpness(img)
    img = enhancer.enhance(1.3)
    
    # Apply median filter to reduce noise
    img = img.filter(ImageFilter.MedianFilter(size=3))
    
    # Resize if too small
    width, height = img.size
    min_size = 512
    if max(width, height) < min_size:
        scale = min_size / max(width, height)
        new_width = int(width * scale)
        new_height = int(height * scale)
        img = img.resize((new_width, new_height), Image.Resampling.LANCZOS)
    
    return img


def encode_image(image_path: str) -> str:
    """
    Encode image to base64 string, with optional preprocessing.
    
    Args:
        image_path: Path to the image file
        
    Returns:
        Base64 encoded image string
    """
    if settings.enable_preprocessing:
        try:
            img = preprocess_image(image_path)
            buffer = io.BytesIO()
            img.save(buffer, format='JPEG', quality=95)
            image_bytes = buffer.getvalue()
        except Exception as e:
            print(f"[WARNING] Image preprocessing failed, using original: {e}")
            with open(image_path, "rb") as image_file:
                image_bytes = image_file.read()
    else:
        with open(image_path, "rb") as image_file:
            image_bytes = image_file.read()
    
    return base64.b64encode(image_bytes).decode('utf-8')
