"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { Film, Image as ImageIcon, Music, UploadCloud, X } from "lucide-react";

interface MediaDropzoneProps {
  accept: string;
  file: File | null;
  onFileSelect: (file: File | null) => void;
  label: string;
  folderHint: string;
  emptyPrompt?: string;
}

export function MediaDropzone({
  accept,
  file,
  onFileSelect,
  label,
  folderHint,
  emptyPrompt,
}: MediaDropzoneProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    if (!file && inputRef.current) {
      inputRef.current.value = "";
    }
  }, [file]);

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragging(false);
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) {
      onFileSelect(dropped);
    }
  };

  const sizeLabel = file
    ? file.size > 1024 * 1024
      ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
      : `${Math.max(1, Math.round(file.size / 1024))} KB`
    : "";

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-[11px] font-medium tracking-wider text-neutral-600 uppercase">
        <span>{label}</span>
        <span className="text-[10px] font-normal text-neutral-400 normal-case">
          Folder: {folderHint}
        </span>
      </div>

      <label
        htmlFor={inputId}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-5 text-center transition ${
          dragging
            ? "border-neutral-900 bg-neutral-100"
            : "border-neutral-300 bg-neutral-50 hover:border-neutral-500 hover:bg-neutral-100/70"
        }`}
      >
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={accept}
          className="sr-only"
          onChange={(e) => {
            const picked = e.target.files?.[0] ?? null;
            onFileSelect(picked);
            e.currentTarget.value = "";
          }}
        />

        {file ? (
          <div className="flex w-full items-center justify-between gap-3 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-left">
            <div className="flex min-w-0 items-center gap-2.5">
              {file.type.startsWith("video/") ? (
                <Film className="h-4 w-4 shrink-0 text-neutral-700" />
              ) : file.type.startsWith("audio/") ? (
                <Music className="h-4 w-4 shrink-0 text-neutral-700" />
              ) : (
                <ImageIcon className="h-4 w-4 shrink-0 text-neutral-700" />
              )}
              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-neutral-900">
                  {file.name}
                </p>
                <p className="text-[10px] text-neutral-500">{sizeLabel}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                if (inputRef.current) inputRef.current.value = "";
                onFileSelect(null);
              }}
              aria-label="Clear selected file"
              className="rounded p-1 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-800"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <>
            <UploadCloud className="h-6 w-6 text-neutral-500" />
            <p className="mt-2 text-xs font-medium text-neutral-800">
              {emptyPrompt || "Drag & drop image or video here, or click to browse"}
            </p>
            <p className="mt-0.5 text-[11px] text-neutral-500">
              Uploads to ImageKit ({folderHint}) & Firebase
            </p>
          </>
        )}
      </label>
    </div>
  );
}
