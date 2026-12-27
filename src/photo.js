import axios from "axios";
import base_url from "./config";

export const PLACEHOLDER_PHOTO = "/user2.jpeg";

// Photos are cropped to a square and shrunk before upload, so each one
// is usually 20-60 KB. That keeps the free database from filling up.
const SIZE = 480; // px; sharp on a 2x screen at the card's size
const QUALITY = 0.82;
const MAX_INPUT_BYTES = 15 * 1024 * 1024;

/** Where to load a user's photo from. Uploaded photos are served by the API. */
export const photoSrc = (url) => {
  if (!url) return PLACEHOLDER_PHOTO;
  if (url.startsWith("/photo/")) return base_url + url;
  return url;
};

/** Show the placeholder if a photo fails to load (only once, no loop). */
export const showPlaceholderOnError = (e) => {
  e.currentTarget.onerror = null;
  e.currentTarget.src = PLACEHOLDER_PHOTO;
};

const loadImage = (file) =>
  new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("This image can't be opened. Please choose a JPG, PNG or WebP photo."));
    };
    img.src = url;
  });

const toBlob = (canvas, type, quality) =>
  new Promise((resolve) => canvas.toBlob(resolve, type, quality));

/** Center-crops the chosen file to a square and compresses it. Returns a Blob. */
export const compressPhoto = async (file) => {
  if (!file.type.startsWith("image/")) {
    throw new Error("Please choose an image file.");
  }
  if (file.size > MAX_INPUT_BYTES) {
    throw new Error("That file is over 15 MB. Please choose a smaller photo.");
  }

  const img = await loadImage(file);
  const side = Math.min(img.naturalWidth, img.naturalHeight);
  const sx = (img.naturalWidth - side) / 2;
  const sy = (img.naturalHeight - side) / 2;
  const out = Math.min(SIZE, side);

  const canvas = document.createElement("canvas");
  canvas.width = out;
  canvas.height = out;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff"; // transparent PNGs get a white background
  ctx.fillRect(0, 0, out, out);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, sx, sy, side, side, 0, 0, out, out);

  // WebP is smallest. Browsers that can't make WebP give back PNG, so use JPEG there.
  let blob = await toBlob(canvas, "image/webp", QUALITY);
  if (!blob || blob.type !== "image/webp") {
    blob = await toBlob(canvas, "image/jpeg", QUALITY);
  }
  if (!blob) throw new Error("Couldn't process this photo. Please try another one.");
  return blob;
};

/** Uploads a compressed photo for the logged-in user. Returns the updated user. */
export const uploadPhoto = async (blob) => {
  const res = await axios.put(base_url + "/profile/photo", blob, {
    headers: { "Content-Type": blob.type },
  });
  return res.data;
};

/** Removes the logged-in user's photo. Returns the updated user. */
export const deletePhoto = async () => {
  const res = await axios.delete(base_url + "/profile/photo");
  return res.data;
};
