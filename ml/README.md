# EcoVision AI — ML Models

## Models Required

### 1. YOLOv8 Waste Detection (`models/yolov8_waste.pt`)
- **Architecture**: YOLOv8n/s/m
- **Task**: Object detection for waste items
- **Classes**: plastic_bottle, plastic_bag, food_waste, e_waste, hazardous_container, mixed_garbage
- **Training**: Fine-tuned on TACO dataset + custom Indian waste dataset
- **Input**: 640x640 RGB images
- **Output**: Bounding boxes + class labels + confidence scores

### 2. TensorFlow Waste Classifier (`models/waste_classifier.h5`)
- **Architecture**: MobileNetV3 (transfer learning)
- **Task**: Multi-class waste classification
- **Classes**: plastic, organic, hazardous, ewaste, mixed
- **Training**: 50,000+ images, 5 classes
- **Input**: 224x224 RGB images
- **Output**: Class probabilities

### 3. Overflow Predictor (`models/overflow_predictor.pkl`)
- **Architecture**: LSTM / Prophet time-series
- **Task**: Predict bin overflow time
- **Features**: fill_level history, time_of_day, day_of_week, weather
- **Output**: Hours until overflow + probability

## Training Instructions

```bash
# Install dependencies
pip install ultralytics tensorflow scikit-learn

# Train YOLOv8
python train_yolo.py --data waste_dataset.yaml --model yolov8n.pt --epochs 100

# Train TF Classifier
python train_classifier.py --data ./data/waste_images --epochs 50

# Train Overflow Predictor
python train_overflow.py --data ./data/bin_history.csv
```

## Dataset Sources
- TACO Dataset: http://tacodataset.org/
- OpenImages Waste: https://storage.googleapis.com/openimages/web/index.html
- Custom Indian Waste Dataset: Collected via EcoVision platform

## Model Performance
| Model | Accuracy | mAP@50 | Inference Time |
|-------|----------|--------|----------------|
| YOLOv8n | — | 78.3% | 12ms |
| TF Classifier | 91.2% | — | 8ms |
| Overflow Predictor | MAE: 1.2h | — | <1ms |
