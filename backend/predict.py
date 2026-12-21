import os
import json

from keras.preprocessing.image import load_img, img_to_array
import numpy as np
import tensorflow as tf

MODEL_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "model")
MODEL_PATH = os.path.join(MODEL_DIR, "model_new.tflite")
LABELS_PATH = os.path.join(MODEL_DIR, "class_names.json")

def preprocess_img(img_path, target_size=(128, 128)):
    # Keep raw 0-255 pixel values: the model has its own Rescaling(1/255)
    # layer (see train.py), so dividing here would scale the image twice.
    img = load_img(img_path, target_size=target_size)
    x = img_to_array(img).astype('float32')
    x = np.expand_dims(x, axis=0)
    return x

def classify_image(img_path, with_confidence=False):
    with open(LABELS_PATH, encoding="utf-8") as labels_file:
        labels = json.load(labels_file)
    interpreter = tf.lite.Interpreter(model_path=MODEL_PATH)
    interpreter.allocate_tensors()
    input_details = interpreter.get_input_details()
    output_details = interpreter.get_output_details()
    # Resize to whatever the model was trained on (height, width).
    _, height, width, _ = input_details[0]['shape']
    x = preprocess_img(img_path, target_size=(int(height), int(width)))
    interpreter.set_tensor(input_details[0]['index'], x)
    interpreter.invoke()
    output_data = interpreter.get_tensor(output_details[0]['index'])
    if output_data.shape[-1] != len(labels):
        raise ValueError(
            f"Model has {output_data.shape[-1]} outputs, but {len(labels)} "
            f"labels are configured in {LABELS_PATH}. Retrain and convert the model."
        )
    predicted_index = int(np.argmax(output_data))
    if predicted_index >= len(labels):
        raise ValueError(
            f"Model predicted class index {predicted_index}, but only "
            f"{len(labels)} class labels are available in {LABELS_PATH}."
        )
    predicted_class = labels[predicted_index]
    if with_confidence:
        return predicted_class, float(output_data[0][predicted_index])
    return predicted_class