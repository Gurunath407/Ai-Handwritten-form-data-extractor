import requests
import json

# Test the OCR extraction API
image_path = r"C:/Users/User/.gemini/antigravity/brain/68e75237-1db9-49f3-b32f-90ef7ddb7484/handwritten_form_sample_1764259788978.png"

with open(image_path, 'rb') as f:
    files = {'file': f}
    response = requests.post('http://localhost:8000/extract', files=files)

print("Status Code:", response.status_code)
print("\nResponse:")
print(json.dumps(response.json(), indent=2))
