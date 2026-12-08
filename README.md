
# CNN Steganalysis

A deep learning project for image steganalysis using a Convolutional Neural Network (CNN) and PyTorch.

## Overview

This project uses a trained CNN model to analyze digital images and classify them into two categories:

- **Cover:** An image classified as having no detected LSB steganography.
- **Stego:** An image classified as potentially containing LSB steganography.

The analyzer uses image pixel data to extract Least Significant Bits (LSBs), then feeds the extracted data into the CNN model.

## How It Works

1. Load the input image.
2. Convert the image to grayscale.
3. Resize the image to 64 × 64 pixels.
4. Extract the Least Significant Bit (LSB) from each pixel.
5. Pass the resulting data to the trained CNN.
6. Return the predicted class and confidence score.

## CNN Architecture

The model is implemented using PyTorch and consists of:

- Three convolutional layers.
- ReLU activation functions.
- Max-pooling layers.
- Fully connected classification layers.
- Two output classes: Cover and Stego.

## Project Files

```text
aperisolve/
├── analyzers/
│   ├── cnn_steganalysis.py
│   └── cnn_steganalysis.py.bak
└── cnn_models/
    ├── __init__.py
    ├── residual_model.py
    └── residual_lsb_hard_100pct.pth

tests/
test_big_stego.png
test_hidden_lsb.png
```

The repository also contains the application files and supporting resources required by the integrated analyzer.

## Technologies

- Python
- PyTorch
- CNN (Convolutional Neural Network)
- NumPy
- Pillow
- Image Steganalysis
- LSB Analysis

## Model Information

The trained model checkpoint is located at:

`aperisolve/cnn_models/residual_lsb_hard_100pct.pth`

The analyzer currently performs inference on the CPU.

## Important Notes

The model was trained and evaluated using a synthetic LSB dataset. Its evaluation results on that dataset do not guarantee reliable performance on arbitrary real-world images.

The confidence score represents the model's prediction confidence, not proof that hidden data exists.

This analyzer performs classification only; it does not extract hidden messages.

## License

See the included LICENSE file for license terms.
