# Monitoring Plant Health and Diseases for Sustainable Agriculture 🌾🌱
Revolutionizing sustainable agriculture, this project empowers farmers and researchers to identify plant diseases using AI techniques.

## About the Project
- **Trained** a CNN-based image classifier using wheat and multiple-plant disease datasets.
- **Created** a real-time disease identification dashboard, reducing diagnosis time and cutting crop loss.
- **Leveraged AI** to provide detailed disease insights and user feedback, refining diagnosis precision and enabling timely interventions.

## About the Dataset

### Combined Kaggle Datasets
Model training downloads and combines these two Kaggle datasets locally:
- Multiple Plant Diseases: <https://www.kaggle.com/datasets/samareshkumar/multipleplantdiseases>
- Wheat Plant Diseases: <https://www.kaggle.com/datasets/kushagra3204/wheat-plant-diseases>

The image files are not committed to this repository. Your Kaggle account must have access to both datasets; the first download can take time and use substantial disk space. Images are expected in class-named folders; training derives the model's class labels from those folders and uses an 80/20 training/validation split. If `backend/data/combined_kaggle` already contains class folders with images, the preparation script preserves and reuses them. To download both Kaggle datasets into a fresh combined folder, move the existing folder elsewhere first.

### Wheat Plant Diseases Dataset
#### <a target="_blank" href="https://www.kaggle.com/datasets/kushagra3204/wheat-plant-diseases">Dataset Link</a>
```
https://www.kaggle.com/datasets/kushagra3204/wheat-plant-diseases
```
This dataset is designed to empower researchers and developers in creating robust machine learning models for classifying various wheat plant diseases. It offers a collection of high-resolution images showcasing real-world wheat diseases without the use of artificial augmentation techniques.

#### Content
- **Number of Images:** 14,155
- **Image Quality:** High-resolution images
- **Disease Classes:**
    - Aphid [Pest]
    - Mite [Pest]
    - Stem Fly [Pest]
    - Rusts
        - Black Rust / Stem Rust
        - Brown Rust / Leaf Rust
        - Yellow Rust / Stripe Rust
    - Smut (Loose, Flag)
    - Common Root Rot
    - Helminthosporium Leaf Blight / Leaf Blight
    - Wheat Blast
    - Fusarium head blight / Scab
    - Septoria Leaf Blotch
    - Spot Blotch
    - Tan Spot
    - Powdery Mildew

#### Disease Cause and Monitoring Information
- **Wheat Disease Cause:** Wheat plants can contract diseases from various sources, including fungi, bacteria, viruses, and environmental conditions.
- **Disease Monitoring Using Images:** This guide provides valuable information on leveraging visual inspection of wheat plants and dataset images for disease identification.

#### Benefits
- **Large and Diverse:** With over 14,155 high-quality images, the dataset provides a substantial foundation for training and testing machine learning models.
- **Real-world Images:** The absence of artificial augmentation ensures the images represent natural variations of diseases, leading to improved model generalizability.
- **Comprehensive Disease Coverage:** The inclusion of a wide range of wheat disease types allows for the development of models that can identify a broad spectrum of threats.
- **Monitoring Guidance:** The additional information on disease causes and image-based monitoring empowers users to leverage the dataset for practical applications in real-world scenarios.

## Directory Structure
```
kushagra3204-Plant-Disease-Monitoring/
├── backend/
│   ├── app.py
│   ├── .gitignore
│   ├── .gitattributes
│   ├── evaluation/
│   │   └── analysis.py
│   ├── labels/
│   │   ├── labels_train.csv
│   │   └── labels_test.csv
│   ├── predict.py
│   ├── vercel.json
│   ├── preprocess/
│   │   ├── add_image_label_to_csv.py
│   │   ├── ArrangeImages.py
│   │   └── model_conversion_h5_2_tflite.py
│   ├── requirements.txt
│   ├── train.py
│   └── model/
│       └── model_new.tflite
├── frontend/
│   ├── .gitignore
│   ├── public/
│   │   ├── manifest.json
│   │   ├── index.html
│   │   └── robots.txt
│   ├── package.json
│   ├── package-lock.json
│   ├── README.md
│   └── src/
│       ├── setupTests.js
│       ├── index.css
│       ├── assets/
│       │   └── index.js
│       ├── components/
│       │   └── FileUploader.jsx
│       ├── App.js
│       ├── reportWebVitals.js
│       ├── App.css
│       ├── App.test.js
│       └── index.js
└── README.md
```

## Steps to Run the Code

### Prerequisites
- Python 3.8+ and Node.js installed.

### Backend
1. Navigate to the backend/ directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. (Optional) Download and prepare the combined datasets. Training does this automatically if the prepared data is missing:
   ```bash
   python prepare_datasets.py
   ```
   Add `--refresh` to download the latest Kaggle versions and rebuild the local combined data.
4. Train the model. The script resizes images to 128×128, uses a smaller CNN, and trains for up to 100 epochs. It saves a resume checkpoint after each completed epoch:
   ```bash
   python train.py
   ```
   On native Windows, TensorFlow 2.11 and later does not use CUDA GPUs. Training will run on the CPU unless you use a supported setup such as WSL2. Training saves the best checkpoint as `model/WDDModel.keras` and the final model as `model/WDDModel.h5`.
   To pause training, press `Ctrl+C` and wait for the command to return to the prompt. Run `python train.py` again to continue from the most recent completed epoch; an epoch interrupted before its checkpoint is saved will be repeated.
5. Convert the trained Keras model to TensorFlow Lite:
   ```bash
   python preprocess/model_conversion_h5_2_tflite.py
   ```
6. Start the backend server:
   ```bash
   python app.py
   ```

### Frontend
1. Navigate to the frontend/ directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the frontend server:
   ```bash
   npm start
   ```

Access the dashboard at http://localhost:3000.

## Future Scope
- **Expand the dataset** to include more diverse images and disease types.
- **Improve model accuracy** by experimenting with different architectures and hyperparameters.
- **Integrate additional machine learning techniques** for better disease prediction and classification.
- **Develop a mobile application** for real-time disease diagnosis in the field.

## Collaborators
We warmly invite researchers, developers, and enthusiasts from around the world to join us in making this project even more impactful. Your unique skills and ideas can help elevate this work to new heights, revolutionizing the field of plant disease detection and sustainable agriculture.

Whether you're contributing code, refining models, expanding datasets, or sharing feedback, your collaboration is invaluable in advancing this mission. Together, we can create a groundbreaking tool that empowers farmers, protects crops, and fosters a healthier planet.

Let’s work together to push the boundaries of innovation and take this remarkable project to extraordinary levels of excellence! Feel free to fork the repository, raise issues, or submit pull requests—we’re excited to collaborate with you!
## Keywords and Tags
**Keywords:** Plant Disease Monitoring, CNN, Wheat Disease Dataset, Sustainable Agriculture, Machine Learning, AI in Agriculture, Disease Diagnosis, Real-time Identification, Plant Health, AI in Farming, Deep Learning, Agriculture Technology

**Tags:** #PlantHealth #Agriculture #MachineLearning #CNN #WheatDisease #AI #SustainableAgriculture #DataScience #DeepLearning #SmartFarming #PlantDiseaseAI #WheatHealth #DeepLearningInAg #AIForGood #AgricultureTech #InnovationInFarming #CropProtection #FoodSecurity
