"""Train (or resume training) the plant disease classification model."""

import json
import re
from pathlib import Path

import keras
import tensorflow as tf
from keras import Sequential
from keras.callbacks import ModelCheckpoint
from keras.layers import (
    Conv2D,
    Dense,
    Dropout,
    GlobalAveragePooling2D,
    MaxPooling2D,
    RandomFlip,
    Rescaling,
)

from prepare_datasets import prepare_datasets


BACKEND_DIR = Path(__file__).resolve().parent
DATA_DIR = BACKEND_DIR / "data" / "combined_kaggle"
MODEL_DIR = BACKEND_DIR / "model"
IMAGE_SIZE = (128, 128)
BATCH_SIZE = 32
MAX_EPOCHS = 100
SEED = 42
RESUME_CHECKPOINT_PATTERN = re.compile(r"WDDModel_resume_epoch_(\d+)\.keras$")


class ResumeCheckpoint(keras.callbacks.Callback):  # pylint: disable=too-few-public-methods
    """Save a numbered checkpoint after every epoch so training can resume."""

    def on_epoch_end(self, epoch, logs=None):
        del logs  # Required by the Keras callback signature, but not used.
        path = MODEL_DIR / f"WDDModel_resume_epoch_{epoch + 1:03d}.keras"
        self.model.save(path)
        print(f"Saved resume checkpoint: {path}")


def load_datasets():
    """Load the training and validation datasets and their class names."""
    if not DATA_DIR.is_dir() or not any(DATA_DIR.glob("*/*")):
        prepare_datasets()

    common_args = {
        "image_size": IMAGE_SIZE,
        "batch_size": BATCH_SIZE,
        "label_mode": "categorical",
        "validation_split": 0.2,
        "seed": SEED,
    }
    train_dataset = keras.utils.image_dataset_from_directory(
        str(DATA_DIR), subset="training", **common_args
    )
    valid_dataset = keras.utils.image_dataset_from_directory(
        str(DATA_DIR), subset="validation", shuffle=False, **common_args
    )

    if train_dataset.class_names != valid_dataset.class_names:
        raise ValueError("Training and validation class labels do not match.")

    class_names = train_dataset.class_names
    if len(class_names) < 2:
        raise ValueError(
            f"Training requires at least two classes; found {len(class_names)}."
        )

    autotune = tf.data.AUTOTUNE
    return (
        train_dataset.prefetch(autotune),
        valid_dataset.prefetch(autotune),
        class_names,
    )


def find_latest_checkpoint():
    """Return (epoch, path) of the newest resume checkpoint, or None."""
    checkpoints = []
    for path in MODEL_DIR.glob("WDDModel_resume_epoch_*.keras"):
        match = RESUME_CHECKPOINT_PATTERN.fullmatch(path.name)
        if match:
            checkpoints.append((int(match.group(1)), path))
    return max(checkpoints, key=lambda item: item[0]) if checkpoints else None


def load_checkpoint_model(starting_epoch, checkpoint_path, class_names):
    """Load a resume checkpoint and verify it matches the current dataset."""
    if starting_epoch >= MAX_EPOCHS:
        raise ValueError(
            f"Latest checkpoint is at epoch {starting_epoch}, which meets or "
            f"exceeds MAX_EPOCHS={MAX_EPOCHS}. Increase MAX_EPOCHS or remove "
            "the resume checkpoints to start fresh."
        )
    model = keras.models.load_model(checkpoint_path)
    if model.output_shape[-1] != len(class_names):
        raise ValueError(
            f"Checkpoint has {model.output_shape[-1]} outputs, but the current "
            f"dataset has {len(class_names)} classes. Keep the same dataset or "
            "remove the resume checkpoints to start fresh."
        )
    labels_path = MODEL_DIR / "class_names.json"
    if labels_path.is_file():
        with labels_path.open(encoding="utf-8") as class_file:
            previous_class_names = json.load(class_file)
        if previous_class_names != class_names:
            raise ValueError(
                "The dataset class names or ordering differs from the saved "
                "checkpoint. Restore the original dataset or remove the resume "
                "checkpoints to start fresh."
            )
    print(f"Resuming from completed epoch {starting_epoch}: {checkpoint_path}")
    return model


def build_model(class_count):
    """Build and compile a fresh CNN classifier."""
    model = Sequential(
        [
            keras.Input(shape=(*IMAGE_SIZE, 3)),
            Rescaling(1.0 / 255),
            RandomFlip("horizontal"),
            Conv2D(16, 3, activation="relu"),
            MaxPooling2D(),
            Conv2D(32, 3, activation="relu"),
            MaxPooling2D(),
            Conv2D(64, 3, activation="relu"),
            GlobalAveragePooling2D(),
            Dropout(0.2),
            Dense(class_count, activation="softmax"),
        ]
    )
    model.compile(
        optimizer="adam",
        loss="categorical_crossentropy",
        metrics=["accuracy"],
    )
    return model


def main():
    """Train the model, resuming from the latest checkpoint when available."""
    train_dataset, valid_dataset, class_names = load_datasets()
    class_count = len(class_names)

    MODEL_DIR.mkdir(parents=True, exist_ok=True)
    latest = find_latest_checkpoint()
    if latest:
        starting_epoch, checkpoint_path = latest
        model = load_checkpoint_model(starting_epoch, checkpoint_path, class_names)
    else:
        starting_epoch = 0
        model = build_model(class_count)

    with (MODEL_DIR / "class_names.json").open("w", encoding="utf-8") as class_file:
        json.dump(class_names, class_file, indent=2)
        class_file.write("\n")

    model.summary()

    model.fit(
        train_dataset,
        epochs=MAX_EPOCHS,
        initial_epoch=starting_epoch,
        validation_data=valid_dataset,
        callbacks=[
            ResumeCheckpoint(),
            ModelCheckpoint(
                MODEL_DIR / "WDDModel.keras",
                monitor="val_accuracy",
                save_best_only=True,
            ),
        ],
    )

    model.save(MODEL_DIR / "WDDModel.h5")
    print(f"Saved model and {class_count} class labels to {MODEL_DIR}")


if __name__ == "__main__":
    main()
