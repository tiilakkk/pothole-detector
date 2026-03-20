"""
Pothole Detection AI Service
Uses OpenCV edge detection + contour analysis to assess severity
"""
import base64
import io
import os
import cv2
import numpy as np
from PIL import Image
from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)


def decode_image(base64_string: str) -> np.ndarray:
    """Decode a base64 image string to an OpenCV numpy array."""
    # Strip data URI prefix if present
    if ',' in base64_string:
        base64_string = base64_string.split(',')[1]

    image_bytes = base64.b64decode(base64_string)
    pil_image = Image.open(io.BytesIO(image_bytes)).convert('RGB')
    # PIL RGB -> OpenCV BGR
    cv_image = cv2.cvtColor(np.array(pil_image), cv2.COLOR_RGB2BGR)
    return cv_image


def detect_potholes(image: np.ndarray):
    """
    Detect potholes using morphological analysis and Canny edge detection.

    Steps:
      1. Convert to grayscale
      2. Apply CLAHE contrast enhancement
      3. Gaussian blur to reduce noise
      4. Canny edge detection
      5. Find contours
      6. Filter contours by area to remove noise
      7. Classify severity by total contour area
    """
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)

    # Adaptive histogram equalization for better contrast
    clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
    gray = clahe.apply(gray)

    # Denoise
    blurred = cv2.GaussianBlur(gray, (7, 7), 0)

    # Edge detection with auto-thresholding (Otsu-like)
    median_val = float(np.median(blurred))
    sigma = 0.33
    lower = int(max(0, (1.0 - sigma) * median_val))
    upper = int(min(255, (1.0 + sigma) * median_val))
    edges = cv2.Canny(blurred, lower, upper)

    # Dilate edges to close small gaps
    kernel = np.ones((3, 3), np.uint8)
    edges = cv2.dilate(edges, kernel, iterations=1)

    # Find contours
    contours, _ = cv2.findContours(edges, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)

    # Filter: only keep meaningful contours (area > 200 px²)
    significant = [c for c in contours if cv2.contourArea(c) > 200]

    total_area = sum(cv2.contourArea(c) for c in significant)
    contour_count = len(significant)

    # Image total area for ratio
    h, w = image.shape[:2]
    image_area = h * w
    area_ratio = total_area / image_area if image_area > 0 else 0

    # Detection threshold: at least some significant contour activity
    detected = contour_count >= 3 and area_ratio > 0.01

    # Severity classification
    if total_area > 8000 or area_ratio > 0.12:
        severity = 'High'
        confidence = min(0.95, 0.70 + area_ratio)
    elif total_area > 2500 or area_ratio > 0.05:
        severity = 'Medium'
        confidence = min(0.90, 0.55 + area_ratio * 2)
    else:
        severity = 'Low'
        confidence = min(0.85, 0.40 + area_ratio * 3)

    # Round confidence
    confidence = round(confidence, 3)

    return {
        'detected': detected,
        'severity': severity,
        'confidence': confidence,
        'contour_count': contour_count,
        'total_area': round(total_area, 2),
        'area_ratio': round(area_ratio, 4),
    }


@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok', 'service': 'pothole-ai'}), 200


@app.route('/detect', methods=['POST'])
def detect():
    try:
        data = request.get_json(force=True)
        if not data or 'image' not in data:
            return jsonify({'error': 'No image provided'}), 400

        image = decode_image(data['image'])
        result = detect_potholes(image)
        return jsonify(result), 200

    except Exception as e:
        return jsonify({'error': str(e), 'detected': False, 'severity': 'Medium', 'confidence': 0.5}), 500


if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5001))
    print(f'🐍 Pothole AI Service running on http://localhost:{port}')
    app.run(host='0.0.0.0', port=port, debug=False)
