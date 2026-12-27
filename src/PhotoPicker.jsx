import React, { useEffect, useRef, useState } from "react";
import { compressPhoto } from "./photo";
import Avatar from "./Avatar";

/**
 * Lets the user choose a profile photo, shows a preview, and hands back
 * the compressed image.
 *
 * - currentSrc: the photo to show when nothing new is chosen
 * - onPick(blob): called with the compressed photo
 * - onRemove(): optional; shows a Remove button when there is a photo
 * - busy: disables the buttons while something is saving
 */
const PhotoPicker = ({ user, currentSrc, onPick, onRemove, busy = false }) => {
  const inputRef = useRef(null);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState("");
  const [working, setWorking] = useState(false);

  // Free the preview's memory when it changes or the picker goes away.
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow choosing the same file again
    if (!file) return;
    setError("");
    setWorking(true);
    try {
      const blob = await compressPhoto(file);
      setPreview(URL.createObjectURL(blob));
      await onPick(blob);
    } catch (err) {
      setPreview(null);
      setError(err.message);
    } finally {
      setWorking(false);
    }
  };

  const handleRemove = async () => {
    setError("");
    setPreview(null);
    if (onRemove) await onRemove();
  };

  const shown = preview || currentSrc || null;
  const hasPhoto = Boolean(preview || currentSrc);
  const disabled = busy || working;

  return (
    <div className="flex items-center gap-4 my-2">
      <Avatar
        user={{ ...user, photourl: undefined }}
        src={shown}
        className="w-20 h-20 rounded-full ring-2 ring-base-300"
        textClass="text-2xl"
      />
      <div className="flex flex-col gap-1">
        <div className="flex gap-2">
          <button
            type="button"
            className="btn btn-sm"
            disabled={disabled}
            onClick={() => inputRef.current?.click()}
          >
            {working ? "Processing…" : hasPhoto ? "Change photo" : "Add photo"}
          </button>
          {hasPhoto && onRemove && (
            <button type="button" className="btn btn-sm btn-ghost" disabled={disabled} onClick={handleRemove}>
              Remove
            </button>
          )}
        </div>
        <span className="text-xs opacity-70">JPG, PNG or WebP. Cropped to a square.</span>
        {error && (
          <span className="text-error text-xs" role="alert">
            {error}
          </span>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/*"
        className="hidden"
        aria-label="Choose a profile photo"
        onChange={handleFile}
      />
    </div>
  );
};

export default PhotoPicker;
