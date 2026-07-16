import pdfParse from "pdf-parse";
import mammoth from "mammoth";
import WordExtractor from "word-extractor";

export class ExtractorService {
  /**
   * Extracts raw text from a file buffer based on its MIME type or file extension.
   * @param buffer The file buffer
   * @param mimeType The file MIME type (e.g. application/pdf)
   * @param originalName The original file name (used as extension fallback)
   */
  public static async extractText(
    buffer: Buffer,
    mimeType: string,
    originalName: string
  ): Promise<string> {
    const extension = originalName.split(".").pop()?.toLowerCase();

    // 1. PDF files
    if (mimeType === "application/pdf" || extension === "pdf") {
      return this.extractFromPdf(buffer);
    }

    // 2. DOCX files
    if (
      mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
      extension === "docx"
    ) {
      return this.extractFromDocx(buffer);
    }

    // 3. DOC files (legacy format)
    if (mimeType === "application/msword" || extension === "doc") {
      return this.extractFromDoc(buffer);
    }

    // 4. TXT files
    if (mimeType === "text/plain" || extension === "txt") {
      return this.extractFromTxt(buffer);
    }

    throw new Error(
      `Unsupported file type: MIME type '${mimeType}', Extension '${extension}'`
    );
  }

  private static async extractFromPdf(buffer: Buffer): Promise<string> {
    try {
      const data = await pdfParse(buffer);
      const text = data.text?.trim();
      if (!text) {
        throw new Error("PDF contains no readable text");
      }
      return text;
    } catch (error: any) {
      throw new Error(`Failed to extract text from PDF: ${error.message}`);
    }
  }

  private static async extractFromDocx(buffer: Buffer): Promise<string> {
    try {
      const result = await mammoth.extractRawText({ buffer });
      const text = result.value?.trim();
      if (!text) {
        throw new Error("DOCX contains no readable text");
      }
      return text;
    } catch (error: any) {
      throw new Error(`Failed to extract text from DOCX: ${error.message}`);
    }
  }

  private static async extractFromDoc(buffer: Buffer): Promise<string> {
    try {
      const extractor = new WordExtractor();
      const doc = await extractor.extract(buffer);
      const text = doc.getBody()?.trim();
      if (!text) {
        throw new Error("DOC contains no readable text");
      }
      return text;
    } catch (error: any) {
      throw new Error(`Failed to extract text from DOC: ${error.message}`);
    }
  }

  private static async extractFromTxt(buffer: Buffer): Promise<string> {
    try {
      const text = buffer.toString("utf-8")?.trim();
      if (!text) {
        throw new Error("TXT contains no readable text");
      }
      return text;
    } catch (error: any) {
      throw new Error(`Failed to extract text from TXT: ${error.message}`);
    }
  }
}
