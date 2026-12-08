"""CNN-based LSB steganalysis analyzer with RGB LSB inspection."""

from pathlib import Path
from typing import Any

import numpy as np
import torch
from PIL import Image, ImageOps, UnidentifiedImageError

from .base_analyzer import SubprocessAnalyzer
from ..cnn_models.residual_model import ResidualSteganalysisCNN

DEVICE = torch.device("cpu")
IMAGE_SIZE = (64, 64)
MAX_IMAGE_PIXELS = 64_000_000
MODEL_PATH = Path(__file__).resolve().parents[1] / "cnn_models" / "residual_lsb_hard_100pct.pth"

MODEL_WARNING = (
    "Important: This CNN was trained and evaluated on a synthetic LSB "
    "dataset only. Its confidence score is not a guarantee of real-world "
    "steganography. Results on arbitrary images may be unreliable."
)


def _bits_to_bytes(bits: np.ndarray, max_bytes: int = 512) -> bytes:
    usable = (len(bits) // 8) * 8
    max_bits = min(usable, max_bytes * 8)
    if max_bits < 8:
        return b""
    grouped = bits[:max_bits].reshape(-1, 8)
    weights = np.array([128, 64, 32, 16, 8, 4, 2, 1], dtype=np.uint8)
    return (grouped.astype(np.uint8) * weights).sum(axis=1).astype(np.uint8).tobytes()


def _extract_rgb_lsb_summary(rgb_array: np.ndarray) -> dict[str, str]:
    lsb_r = float(np.mean(rgb_array[..., 0] & 1) * 100.0)
    lsb_g = float(np.mean(rgb_array[..., 1] & 1) * 100.0)
    lsb_b = float(np.mean(rgb_array[..., 2] & 1) * 100.0)

    raw_bytes = _bits_to_bytes((rgb_array & 1).reshape(-1), max_bytes=512)

    leading: list[str] = []
    for byte in raw_bytes[:128]:
        if byte == 0:
            break
        if 32 <= byte <= 126 or byte in (9, 10, 13):
            leading.append(chr(byte))
        else:
            leading = []
            break

    if len(leading) >= 3:
        status = "Readable ASCII text found at start of RGB LSB stream"
        data = "".join(leading)
    else:
        runs: list[str] = []
        cur: list[str] = []
        for byte in raw_bytes:
            if 32 <= byte <= 126 or byte in (9, 10, 13):
                cur.append(chr(byte))
            else:
                if len(cur) >= 4:
                    runs.append("".join(cur))
                cur = []
        if len(cur) >= 4:
            runs.append("".join(cur))

        if runs:
            status = "Printable runs found in RGB LSB stream (may be partial, encoded, or compressed)"
            data = " | ".join(runs[:5])
        else:
            status = "No direct ASCII text found; showing first 32 extracted bytes (Hex)"
            data = " ".join(f"{b:02x}" for b in raw_bytes[:32]) or "none"

    return {
        "RGB LSB 1s ratio": f"R: {lsb_r:.2f}% | G: {lsb_g:.2f}% | B: {lsb_b:.2f}%",
        "RGB LSB extraction status": status,
        "RGB LSB extracted data": data,
    }


class CNNSteganalysisAnalyzer(SubprocessAnalyzer):
    """Detect possible LSB steganography using a trained CNN and RGB LSB check."""

    name = "cnn_steganalysis"
    display_order = 21
    accepts = frozenset({"image"})

    def get_results(self, password: str | None = None) -> dict[str, Any]:
        _ = password
        if not MODEL_PATH.is_file():
            return {"status": "error", "error": f"CNN checkpoint not found: {MODEL_PATH.name}"}

        try:
            with Image.open(self.input_img) as source:
                if source.width * source.height > MAX_IMAGE_PIXELS:
                    return {"status": "error", "error": "Image is too large for CNN analysis."}
                transposed = ImageOps.exif_transpose(source)
                orig_size = f"{transposed.width} x {transposed.height} pixels"
                orig_mode = transposed.mode
                rgb_image = transposed.convert("RGB")
                rgb_array = np.asarray(rgb_image, dtype=np.uint8).copy()
                gray_image = rgb_image.convert("L").resize(IMAGE_SIZE, Image.Resampling.BILINEAR)
                gray_array = np.asarray(gray_image, dtype=np.uint8).copy()
        except UnidentifiedImageError:
            return {"status": "error", "error": "The submitted file is not a valid image."}
        except (OSError, Image.DecompressionBombError) as exc:
            return {"status": "error", "error": f"Could not load image: {exc}"}

        rgb_summary = _extract_rgb_lsb_summary(rgb_array)
        lsb_array = np.bitwise_and(gray_array, 1).astype(np.float32)
        input_tensor = torch.from_numpy(lsb_array).unsqueeze(0).unsqueeze(0)

        try:
            model = ResidualSteganalysisCNN(in_channels=1)
            model.load_state_dict(torch.load(MODEL_PATH, map_location=DEVICE, weights_only=True))
            model.to(DEVICE)
            model.eval()

            with torch.inference_mode():
                logits = model(input_tensor.to(DEVICE))
                probs = torch.softmax(logits, dim=1)[0]

            pred = int(torch.argmax(probs).item())
            conf = float(probs[pred].item() * 100)
            label = "Stego" if pred == 1 else "Cover"

            return {
                "status": "ok",
                "output": {
                    "Prediction": label,
                    "Model confidence": f"{conf:.2f}%",
                    "Original image": f"{orig_size} ({orig_mode})",
                    **rgb_summary,
                    "Steganography type": "LSB",
                    "CNN input size": "64 x 64 pixels (Grayscale LSB)",
                    "Processing device": "CPU",
                },
                "note": MODEL_WARNING,
            }
        except (RuntimeError, OSError, ValueError) as exc:
            return {"status": "error", "error": f"CNN inference failed: {exc}"}
