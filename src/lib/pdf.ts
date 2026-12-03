import { extractText } from "unpdf";

export async function extractPdfText(buffer: Buffer): Promise<string> {
  const uint8 = new Uint8Array(buffer);
  const result = await extractText(uint8, { mergePages: true });
  const text = Array.isArray(result.text)
    ? result.text.join("\n")
    : String(result.text ?? "");

  return text
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export async function extractUploadText(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const lower = file.name.toLowerCase();

  if (lower.endsWith(".pdf") || file.type === "application/pdf") {
    return extractPdfText(buffer);
  }

  // Plain text / markdown / CSV / JSON project attachments
  return buffer.toString("utf-8").trim();
}
