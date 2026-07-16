import https from "https";
import OpenAI from "openai";
import { zodResponseFormat } from "openai/helpers/zod";
import { ResumeSchema, ResumeData } from "../schemas/resume.schema";
import { SYSTEM_PROMPT } from "../prompts/resume.prompt";

export class OpenAiService {
  private static getClient(): OpenAI {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error("OPENAI_API_KEY is not defined in the environment variables");
    }

    const options: any = { apiKey };

    // Support bypassing SSL verification for users behind secure corporate proxies
    if (process.env.BYPASS_SSL_VERIFICATION === "true") {
      options.httpAgent = new https.Agent({ rejectUnauthorized: false });
    }

    return new OpenAI(options);
  }

  /**
   * Parses the raw resume text into structured JSON matching the ResumeSchema.
   * Retries once on schema validation or network failures.
   */
  public static async parseResume(resumeText: string): Promise<ResumeData> {
    let attempts = 0;
    const maxAttempts = 2;
    let lastError: any = null;

    while (attempts < maxAttempts) {
      attempts++;
      try {
        const openai = this.getClient();
        
        // Use OpenAI Structured Outputs feature
        const completion = await openai.beta.chat.completions.parse({
          model: "gpt-4o-mini",
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            {
              role: "user",
              content: `Please parse this resume text into structured JSON. If any information is missing or unclear, set the field value to null or an empty list where appropriate. DO NOT invent information.

Resume Text:
"""
${resumeText}
"""`,
            },
          ],
          response_format: zodResponseFormat(ResumeSchema, "resume"),
        });

        const parsed = completion.choices[0].message.parsed;
        
        if (!parsed) {
          throw new Error("OpenAI returned an empty response or parsing failed.");
        }

        // Validate the structure manually just in case, using our Zod schema
        const validationResult = ResumeSchema.safeParse(parsed);
        if (!validationResult.success) {
          throw new Error(`Zod validation failed: ${validationResult.error.message}`);
        }

        return validationResult.data;
      } catch (error: any) {
        lastError = error;
        console.warn(`OpenAI parse attempt ${attempts} failed: ${error.message}`);
        if (attempts >= maxAttempts) {
          break;
        }
        // Small wait before retry
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
    }

    throw new Error(
      `OpenAI parsing failed after ${maxAttempts} attempts. Reason: ${lastError?.message || "Unknown error"}`
    );
  }
}
