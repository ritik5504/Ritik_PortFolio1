"""Prepare a high-contrast portrait on black for the particle intro.

Usage:
    pip install opencv-python numpy
    python scripts/prepare_portrait.py input.jpg public/portrait.jpg
"""
import sys
import cv2
import numpy as np


def prepare_portrait(src_path: str, dst_path: str) -> None:
    img = cv2.imread(src_path)
    if img is None:
        raise FileNotFoundError(f"Could not read {src_path}")

    # 1. Crop to 220:280 aspect ratio centered around the upper-middle
    h, w = img.shape[:2]
    target_aspect = 220 / 280
    if w / h > target_aspect:
        new_w = int(h * target_aspect)
        x0 = (w - new_w) // 2
        img = img[:, x0 : x0 + new_w]
    else:
        new_h = int(w / target_aspect)
        y0 = max(0, (h - new_h) // 4)
        img = img[y0 : y0 + new_h, :]

    # 2. Background removal via LAB distance from median of top 60 rows
    lab = cv2.cvtColor(img, cv2.COLOR_BGR2LAB).astype(np.float32)
    top_rows = min(60, lab.shape[0])
    bg = np.median(lab[:top_rows, :, :].reshape(-1, 3), axis=0)
    dist = np.linalg.norm(lab - bg, axis=2)
    mask = (dist > 16.0).astype(np.uint8) * 255

    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))
    mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, kernel)

    num_labels, labels, stats, _ = cv2.connectedComponentsWithStats(mask)
    if num_labels > 1:
        largest = 1 + np.argmax(stats[1:, cv2.CC_STAT_AREA])
        mask = np.where(labels == largest, 255, 0).astype(np.uint8)

    mask = cv2.GaussianBlur(mask, (0, 0), sigmaX=1.5)
    mask_f = mask.astype(np.float32) / 255.0

    # 3. Local contrast: grayscale + CLAHE + unsharp mask
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    clahe = cv2.createCLAHE(clipLimit=3.0, tileGridSize=(6, 6)).apply(gray).astype(np.float32) / 255.0
    blur = cv2.GaussianBlur(clahe, (0, 0), sigmaX=12)
    enhanced = np.clip(clahe + 1.5 * (clahe - blur), 0.0, 1.0)

    # 4. Lift shadows so hair and beard produce particles
    lum = 0.3 + 0.7 * enhanced

    # 5. Fade bottom 22% to black
    hh = lum.shape[0]
    fade_start = int(hh * 0.78)
    fade = np.ones((hh, 1), dtype=np.float32)
    fade[fade_start:, 0] = np.linspace(1.0, 0.0, hh - fade_start)

    out = np.clip(lum * fade * mask_f * 255.0, 0, 255).astype(np.uint8)
    out = cv2.resize(out, (440, 560), interpolation=cv2.INTER_AREA)
    cv2.imwrite(dst_path, out, [cv2.IMWRITE_JPEG_QUALITY, 80])
    print(f"Saved processed portrait to {dst_path}")


if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("Usage: python scripts/prepare_portrait.py <input> <output>")
        sys.exit(1)
    prepare_portrait(sys.argv[1], sys.argv[2])
