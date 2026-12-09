# CipherSleuth

CipherSleuth is a web-based digital forensics and steganography investigation platform for inspecting images, uncovering hidden data, analyzing bit planes, and detecting anomalies.

## Quick Start

Run the application stack:

`docker compose up -d`

Open `http://localhost:5000` in your browser and upload an image to run forensic and steganography checks.

## Sample Stego Images & Testing

The `examples/` folder provides sample files so anyone can test **CipherSleuth** right away:

* `examples/test_hidden_lsb.png` — Contains a hidden LSB text message starting with `Hello AperiSolve Test`. Ideal for quick LSB payload extraction tests.
* `examples/test_big_stego.png` — Contains a longer hidden LSB payload starting with `AperiSolve CNN & RGB LSB steganography test payload: Checking long hidden ASCII`. Ideal for testing longer hidden text and multi-bit/channel inspection.
* `examples/example1.png` — Standard PNG sample with no clear hidden text payload; useful for baseline visual and channel checks.
* `examples/example2.jpg` — JPEG sample containing Adobe XMP metadata (`http://ns.adobe.com/xap/1.0/`); useful for metadata and JPEG analysis testing.
* `examples/example3.png` — Large (`~1.62 MB`) file that does not parse as a standard PNG image in Pillow; useful for testing anomaly handling, file structure inspection, and edge cases.

### How to Test
1. Start the application and open `http://localhost:5000`.
2. Upload `examples/test_hidden_lsb.png` or `examples/test_big_stego.png` to verify hidden LSB text extraction.
3. Try `examples/example2.jpg` for metadata inspection and `examples/example3.png` for edge-case/structure analysis.
