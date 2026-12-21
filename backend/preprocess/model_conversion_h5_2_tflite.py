"""Convert the trained Keras model (WDDModel.h5) to a TFLite model."""

import os
import json

import keras
import tensorflow as tf


BACKEND_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL_PATH = os.path.join(BACKEND_DIR, "model", "WDDModel.h5")
OUTPUT_PATH = os.path.join(BACKEND_DIR, "model", "model_new.tflite")
LABELS_PATH = os.path.join(BACKEND_DIR, "model", "class_names.json")

if not os.path.isfile(MODEL_PATH):
    raise FileNotFoundError(
        f"Trained model not found at {MODEL_PATH}. Run backend/train.py first."
    )

model = keras.models.load_model(MODEL_PATH)
with open(LABELS_PATH, encoding="utf-8") as labels_file:
    class_names = json.load(labels_file)
if model.output_shape[-1] != len(class_names):
    raise ValueError(
        f"Model has {model.output_shape[-1]} outputs, but {len(class_names)} "
        f"class labels are configured in {LABELS_PATH}."
    )
converter = tf.lite.TFLiteConverter.from_keras_model(model)
converter.optimizations = [tf.lite.Optimize.DEFAULT]
tflite_model = converter.convert()

with open(OUTPUT_PATH, "wb") as model_file:
    model_file.write(tflite_model)

print(f"Model conversion complete! Saved as '{OUTPUT_PATH}'.")
