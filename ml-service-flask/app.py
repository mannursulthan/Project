from flask import Flask, request, jsonify
from flask_cors import CORS
from ultralytics import YOLO
import cv2
import numpy as np
import base64
import os

app = Flask(__name__)
CORS(app)

# ✅ Load YOLO model
model = YOLO("my_model.pt")   # your trained model


# ----------------------------
# ✅ Helper: Count Parking Slots
# ----------------------------
def count_slots(predictions):
    """
    Assuming:
    class 0 = empty slot
    class 1 = filled slot
    """
    boxes = predictions[0].boxes
    empty = 0
    filled = 0

    for box in boxes:
        cls = int(box.cls[0])
        if cls == 0:
            empty += 1
        elif cls == 1:
            filled += 1

    return empty, filled


# ----------------------------
# ✅ PREDICT IMAGE (Base64 OR File Upload)
# ----------------------------
@app.route('/predict', methods=['POST'])
def predict():

    print("\n✅ /predict called")
    print("Content-Type:", request.content_type)

    frame = None

    # ✅ CASE 1: FORM-DATA IMAGE UPLOAD
    if 'file' in request.files:
        print("➡️ Received file upload")
        file = request.files['file']
        file_bytes = file.read()
        frame = cv2.imdecode(np.frombuffer(file_bytes, np.uint8), cv2.IMREAD_COLOR)

    # ✅ CASE 2: BASE64 JSON IMAGE
    elif request.is_json and 'image' in request.json:
        print("➡️ Received Base64 image")
        image_data = base64.b64decode(request.json['image'])
        frame = cv2.imdecode(np.frombuffer(image_data, np.uint8), cv2.IMREAD_COLOR)

    else:
        return jsonify({"error": "No valid image input"}), 400

    if frame is None:
        return jsonify({"error": "Failed to decode image"}), 400

    # ✅ Run YOLO inference
    print("✅ Running YOLO inference...")
    preds = model(frame)

    empty, filled = count_slots(preds)

    confidence = 0.0
    if preds[0].boxes is not None and len(preds[0].boxes) > 0:
        confidence = float(preds[0].boxes.conf.mean())

    return jsonify({
        "empty_slots": empty,
        "filled_slots": filled,
        "confidence": confidence
    })


# ----------------------------
# ✅ PREDICT VIDEO
# ----------------------------
@app.route('/predict-video', methods=['POST'])
def predict_video():
    if 'video' not in request.files:
        return jsonify({"error": "No video uploaded"}), 400

    video_file = request.files['video']

    temp_path = os.path.join("temp_video.mp4")
    video_file.save(temp_path)

    cap = cv2.VideoCapture(temp_path)

    empty_counts = []
    filled_counts = []

    print("\n✅ Video uploaded — processing frames...")

    while cap.isOpened():
        ret, frame = cap.read()
        if not ret:
            break

        preds = model(frame)
        empty, filled = count_slots(preds)

        empty_counts.append(empty)
        filled_counts.append(filled)

    cap.release()
    os.remove(temp_path)

    avg_empty = int(np.mean(empty_counts)) if empty_counts else 0
    avg_filled = int(np.mean(filled_counts)) if filled_counts else 0

    return jsonify({
        "empty_slots": avg_empty,
        "filled_slots": avg_filled
    })


# ----------------------------
# ✅ START FLASK SERVER
# ----------------------------
if __name__ == '__main__':
    print("✅ Flask YOLO Parking API running on http://localhost:5000")
    app.run(port=5000, debug=True)
