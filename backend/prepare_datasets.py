import hashlib
import os
import re
import shutil
from pathlib import Path

import kagglehub


DATASET_SOURCES = {
    "multipleplantdiseases": "samareshkumar/multipleplantdiseases",
    "wheatplantdiseases": "kushagra3204/wheat-plant-diseases",
}
IMAGE_EXTENSIONS = {".bmp", ".jpeg", ".jpg", ".png", ".webp"}
OUTPUT_DIR = Path(__file__).resolve().parent / "data" / "combined_kaggle"
MARKER_FILE = ".generated-by-prepare-datasets"
GENERIC_DIRECTORY_NAMES = {
    "image",
    "images",
    "img",
    "imgs",
    "train",
    "training",
    "test",
    "testing",
    "valid",
    "validation",
    "val",
}


def _class_image_directories(dataset_path):
    for directory, subdirectories, filenames in os.walk(dataset_path):
        subdirectories[:] = [
            name for name in subdirectories if not name.startswith(".")
        ]
        images = [
            name
            for name in filenames
            if Path(name).suffix.lower() in IMAGE_EXTENSIONS
        ]
        if not images:
            continue

        class_directory = Path(directory)
        class_name = class_directory.name
        if class_name.lower() in GENERIC_DIRECTORY_NAMES:
            class_name = class_directory.parent.name
            if class_directory.parent == Path(dataset_path):
                raise ValueError(
                    f"Could not infer image class names in {directory}. "
                    "The Kaggle dataset must organize images in class-named folders."
                )
        yield class_name, class_directory, images


def _safe_filename(value):
    return re.sub(r"[^A-Za-z0-9._-]+", "_", value).strip("._") or "image"


def _existing_class_image_counts(dataset_path):
    counts = {}
    for class_directory in dataset_path.iterdir():
        if not class_directory.is_dir() or class_directory.name.startswith("."):
            continue
        image_count = sum(
            1
            for image_path in class_directory.rglob("*")
            if image_path.is_file()
            and image_path.suffix.lower() in IMAGE_EXTENSIONS
        )
        if image_count:
            counts[class_directory.name] = image_count
    return counts


def prepare_datasets(refresh=False):
    if OUTPUT_DIR.exists():
        marker = OUTPUT_DIR / MARKER_FILE
        if not marker.is_file():
            class_counts = _existing_class_image_counts(OUTPUT_DIR)
            if len(class_counts) >= 2 and not refresh:
                print(
                    f"Using existing dataset at {OUTPUT_DIR}; "
                    f"found {len(class_counts)} classes and "
                    f"{sum(class_counts.values())} images."
                )
                print(
                    "Existing files were left unchanged. To download both "
                    "Kaggle datasets into a fresh combined folder, move this "
                    "folder elsewhere and run this command again."
                )
                return OUTPUT_DIR
            raise FileExistsError(
                f"{OUTPUT_DIR} already exists and was not created by this script. "
                "It was not changed. Move it elsewhere before downloading a fresh "
                "combined dataset."
            )
        if not refresh and any(OUTPUT_DIR.glob("*/*")):
            return OUTPUT_DIR
        shutil.rmtree(OUTPUT_DIR)

    OUTPUT_DIR.mkdir(parents=True)
    try:
        class_counts = {}
        class_names_by_folder = {}
        for source_name, dataset_id in DATASET_SOURCES.items():
            source_path = Path(kagglehub.dataset_download(dataset_id))
            discovered = list(_class_image_directories(source_path))
            if not discovered:
                raise ValueError(
                    f"No class-organized images were found in Kaggle dataset "
                    f"{dataset_id} at {source_path}."
                )

            for class_name, class_directory, images in discovered:
                folder_name = _safe_filename(class_name)
                previous_class_name = class_names_by_folder.get(folder_name)
                if previous_class_name is not None and previous_class_name != class_name:
                    raise ValueError(
                        f"Class folders '{previous_class_name}' and '{class_name}' "
                        f"both normalize to '{folder_name}'. Rename one class to "
                        "avoid merging unrelated labels."
                    )
                class_names_by_folder[folder_name] = class_name
                destination = OUTPUT_DIR / folder_name
                destination.mkdir(exist_ok=True)
                for image_name in images:
                    relative_path = (class_directory / image_name).relative_to(
                        source_path
                    )
                    unique_id = hashlib.sha256(
                        f"{source_name}/{relative_path.as_posix()}".encode("utf-8")
                    ).hexdigest()[:16]
                    unique_name = (
                        f"{source_name}_{unique_id}{Path(image_name).suffix.lower()}"
                    )
                    shutil.copy2(
                        class_directory / image_name, destination / unique_name
                    )
                    class_counts[class_name] = class_counts.get(class_name, 0) + 1

        if len(class_counts) < 2:
            raise ValueError(
                f"Expected at least two image classes, found {len(class_counts)}."
            )

        (OUTPUT_DIR / MARKER_FILE).write_text(
            "Generated by backend/prepare_datasets.py\n", encoding="utf-8"
        )
        print(f"Combined dataset prepared at: {OUTPUT_DIR}")
        print(f"Classes found: {len(class_counts)}")
        for class_name, count in sorted(class_counts.items()):
            print(f"  {class_name}: {count} images")
        return OUTPUT_DIR
    except Exception:
        shutil.rmtree(OUTPUT_DIR)
        raise


if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser(
        description="Download and combine the Kaggle plant disease datasets."
    )
    parser.add_argument(
        "--refresh",
        action="store_true",
        help="Download the latest Kaggle versions and rebuild the local combined dataset.",
    )
    arguments = parser.parse_args()
    prepare_datasets(refresh=arguments.refresh)
