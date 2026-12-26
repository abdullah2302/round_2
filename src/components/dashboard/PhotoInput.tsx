"use client";
import { useEffect, useState, type ChangeEvent } from "react";

const TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_MB = 2;

export default function PhotoInput() {
  const [error, setError] = useState("");
  const [preview, setPreview] = useState("");

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  function check(e: ChangeEvent<HTMLInputElement>) {
    const input = e.target;
    const file = input.files?.[0];
    let problem = "";
    if (file && !TYPES.includes(file.type)) problem = "Wrong format. Choose a JPG, PNG or WEBP image.";
    else if (file && file.size > MAX_MB * 1024 * 1024)
      problem = `Picture is too large (${(file.size / 1024 / 1024).toFixed(1)} MB). Maximum is ${MAX_MB} MB.`;
    setError(problem);
    setPreview(file && !problem ? URL.createObjectURL(file) : "");
    if (problem) input.value = ""; // rejected file is never submitted
  }

  return (
    <div>
      <input name="photo" type="file" accept={TYPES.join(",")} aria-label="Student photo" required onChange={check} />
      <p className="mt-1 text-sm text-ink/60">JPG, PNG or WEBP, max {MAX_MB} MB</p>
      {error && <p role="alert" className="mt-1 text-sm font-semibold text-red-700">{error}</p>}
      {preview && <img src={preview} alt="Selected photo preview" className="mt-2 h-24 w-24 rounded-xl object-cover" />}
    </div>
  );
}
