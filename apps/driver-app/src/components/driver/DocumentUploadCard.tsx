"use client";
import { useRef, useState } from "react";
import { Upload, FileCheck, FileX, Clock, FileText, AlertCircle } from "lucide-react";
import { cn } from "@campus-ride/utils";
import { validateDocumentFile } from "@campus-ride/utils";

export function DocumentUploadCard({
  label,
  status,
  onUpload,
  isUploading,
}: {
  label: string;
  status?: "pending" | "approved" | "rejected" | "suspended";
  onUpload: (file: File) => void;
  isUploading?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = validateDocumentFile(file);
    if (!validation.valid) {
      setError(validation.error ?? "Invalid file");
      return;
    }

    setError(null);
    setFileName(file.name);
    onUpload(file);
  }

  const statusConfig = {
    approved: { icon: FileCheck, color: "text-success-600 bg-success-50", label: "Approved" },
    pending: { icon: Clock, color: "text-warning-600 bg-warning-50", label: "Pending Review" },
    rejected: { icon: FileX, color: "text-danger-600 bg-danger-50", label: "Rejected — Re-upload" },
    suspended: { icon: FileX, color: "text-danger-600 bg-danger-50", label: "Suspended" },
  };
  const conf = status ? statusConfig[status] : null;

  return (
    <div className="flex flex-col items-start justify-between rounded-xl border border-neutral-100 p-4 dark:border-neutral-800">
      <div className="flex items-center gap-3 w-full">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-neutral-100 text-neutral-500 dark:bg-neutral-800">
          <FileText className="h-5 w-5" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-neutral-900 dark:text-white truncate">{label}</p>
          {fileName && <p className="text-xs text-neutral-400 truncate">{fileName}</p>}
          {conf && (
            <span className={cn("mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold", conf.color)}>
              <conf.icon className="h-3 w-3" /> {conf.label}
            </span>
          )}
        </div>
      </div>

      {error && (
        <div className="mt-2 flex items-center gap-1.5 text-xs text-danger-600">
          <AlertCircle className="h-3 w-3 flex-shrink-0" />
          {error}
        </div>
      )}

      {(!status || status === "rejected") && (
        <>
          <input
            ref={inputRef}
            type="file"
            accept="image/*,.pdf"
            className="hidden"
            onChange={handleChange}
          />
          <button
            onClick={() => inputRef.current?.click()}
            disabled={isUploading}
            className="mt-3 flex items-center gap-1.5 rounded-lg border border-neutral-200 px-3 py-2 text-xs font-medium text-neutral-600 hover:bg-neutral-50 disabled:opacity-50 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-900"
          >
            <Upload className="h-3.5 w-3.5" /> {isUploading ? "Uploading..." : "Upload"}
          </button>
        </>
      )}
    </div>
  );
}
