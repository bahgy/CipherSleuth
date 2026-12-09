# CipherSleuth

CipherSleuth is a web-based digital forensics and steganography investigation platform for inspecting images, uncovering hidden data, analyzing bit planes, and detecting anomalies.

## Quick Start

Run the application stack:

`docker compose up -d`

Open `http://localhost:5000` in your browser and upload an image to run forensic and steganography checks.

## Sample Stego Images & Testing

The `examples/` folder provides sample files so anyone can test **CipherSleuth** right away:

* `examples/test_hidden_lsb.png` — Compact PNG steganography sample designed for quick LSB (Least Significant Bit) inspection and testing hidden payload extraction.
* `examples/test_big_stego.png` — Larger PNG steganography sample suited for testing hidden content, bit-plane views, and statistical/structural analysis on bigger images.
* `examples/example1.png` — General PNG test image for verifying file upload, metadata inspection, and baseline forensic checks.
* `examples/example2.jpg` — JPEG sample image for testing lossy-format inspection workflows, headers, and image analysis tools.
* `examples/example3.png` — High-resolution PNG sample for testing deeper multi-channel and visual inspection.
* `examples/screenshot.png` — Interface preview image showing CipherSleuth's layout and investigation workspace.

### How to Test
1. Start the application and open `http://localhost:5000`.
2. Upload one of the sample files from `examples/` (start with `examples/test_hidden_lsb.png` or `examples/test_big_stego.png`).
3. Check the extracted data, channels, metadata, and analysis tabs in the UI.
