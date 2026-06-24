// ============================================================================
// CAMPUS RIDE — FILE VALIDATION TESTS
// ============================================================================

import { describe, it, expect } from "vitest";
import { validateDocumentFile, validateImageFile, sanitizeFilename, getFileExtension } from "@campus-ride/utils";

describe("validateDocumentFile", () => {
  it("accepts valid PDF", () => {
    const file = new File(["test"], "document.pdf", { type: "application/pdf" });
    const result = validateDocumentFile(file);
    expect(result.valid).toBe(true);
  });

  it("accepts valid JPEG", () => {
    const file = new File(["test"], "image.jpg", { type: "image/jpeg" });
    const result = validateDocumentFile(file);
    expect(result.valid).toBe(true);
  });

  it("accepts valid PNG", () => {
    const file = new File(["test"], "image.png", { type: "image/png" });
    const result = validateDocumentFile(file);
    expect(result.valid).toBe(true);
  });

  it("accepts valid WebP", () => {
    const file = new File(["test"], "image.webp", { type: "image/webp" });
    const result = validateDocumentFile(file);
    expect(result.valid).toBe(true);
  });

  it("rejects invalid file type", () => {
    const file = new File(["test"], "document.docx", { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
    const result = validateDocumentFile(file);
    expect(result.valid).toBe(false);
    expect(result.error).toContain("Invalid file type");
  });

  it("rejects files over 10MB", () => {
    const largeFile = new File([new ArrayBuffer(11 * 1024 * 1024)], "large.pdf", { type: "application/pdf" });
    const result = validateDocumentFile(largeFile);
    expect(result.valid).toBe(false);
    expect(result.error).toContain("too large");
  });

  it("rejects null file", () => {
    const result = validateDocumentFile(null as any);
    expect(result.valid).toBe(false);
    expect(result.error).toContain("No file provided");
  });
});

describe("validateImageFile", () => {
  it("accepts valid JPEG", () => {
    const file = new File(["test"], "image.jpg", { type: "image/jpeg" });
    const result = validateImageFile(file);
    expect(result.valid).toBe(true);
  });

  it("rejects PDF (not an image)", () => {
    const file = new File(["test"], "document.pdf", { type: "application/pdf" });
    const result = validateImageFile(file);
    expect(result.valid).toBe(false);
  });

  it("rejects files over 5MB", () => {
    const largeFile = new File([new ArrayBuffer(6 * 1024 * 1024)], "large.jpg", { type: "image/jpeg" });
    const result = validateImageFile(largeFile);
    expect(result.valid).toBe(false);
  });
});

describe("sanitizeFilename", () => {
  it("removes special characters", () => {
    expect(sanitizeFilename("file@name!.pdf")).toBe("file_name_.pdf");
  });

  it("collapses multiple underscores", () => {
    expect(sanitizeFilename("file___name.pdf")).toBe("file_name.pdf");
  });

  it("limits length to 255", () => {
    const longName = "a".repeat(300) + ".pdf";
    expect(sanitizeFilename(longName).length).toBeLessThanOrEqual(255);
  });

  it("preserves valid characters", () => {
    expect(sanitizeFilename("valid-file_name.pdf")).toBe("valid-file_name.pdf");
  });
});

describe("getFileExtension", () => {
  it("extracts extension correctly", () => {
    expect(getFileExtension("document.pdf")).toBe("pdf");
    expect(getFileExtension("image.JPG")).toBe("jpg");
    expect(getFileExtension("file.name.with.dots.png")).toBe("png");
  });

  it("handles files without extension", () => {
    expect(getFileExtension("README")).toBe("readme");
  });
});