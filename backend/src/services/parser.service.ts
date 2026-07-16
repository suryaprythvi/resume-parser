import { ExtractorService } from "./extractor.service";
import { OpenAiService } from "./openai.service";
import { ResumeData } from "../schemas/resume.schema";

export class ParserService {
  /**
   * Processes the uploaded file: extracts text, cleans it, parses it via OpenAI.
   */
  public static async processResume(
    fileBuffer: Buffer,
    mimeType: string,
    originalName: string
  ): Promise<ResumeData> {
    // 1. Extract Text
    const rawText = await ExtractorService.extractText(
      fileBuffer,
      mimeType,
      originalName
    );

    // 2. Clean Text (remove excessive whitespace, empty lines, standard normalizations)
    const cleanedText = this.cleanText(rawText);

    if (cleanedText.length === 0) {
      throw new Error("No readable text could be extracted from the file.");
    }

    // 3. Parse via OpenAI
    const parsedData = await OpenAiService.parseResume(cleanedText);

    return parsedData;
  }

  /**
   * Cleans raw extracted text by normalizing whitespace.
   */
  private static cleanText(text: string): string {
    return text
      .replace(/\r\n/g, "\n")
      .replace(/\r/g, "\n")
      .replace(/[ \t]+/g, " ") // replace multiple spaces/tabs with single space
      .replace(/\n\s*\n/g, "\n\n") // replace multiple blank lines with double newlines
      .trim();
  }
}
