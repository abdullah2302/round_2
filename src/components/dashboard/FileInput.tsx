"use client";
import { useState } from "react";

export default function FileInput({ name, label, accept, maxMB }: { name: string; label: string; accept: string; maxMB: number }) {
  const [error, setError] = useState("");
  return (
    <label className="block text-sm">
      {label} (max {maxMB} MB)
      <input name={name} type="file" accept={accept} required onChange={(e) => {
        const file = e.target.files?.[0];
        const problem = !file ? "" : !accept.split(",").includes(file.type) ? "Wrong file format."
          : file.size > maxMB * 1024 * 1024 ? `File is too large (${(file.size / 1048576).toFixed(1)} MB).` : "";
        setError(problem);
        if (problem) e.target.value = "";
      }} />
      {error && <span role="alert" className="font-semibold text-red-700">{error}</span>}
    </label>
  );
}
