import https from "https";
import OpenAI from "openai";
import { ResumeData } from "../schemas/resume.schema";
import { SYSTEM_PROMPT } from "../prompts/resume.prompt";
import { toolRegistry } from "../tools";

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
   * Parses the raw resume text into structured JSON matching the ResumeSchema using Tool Registration.
   * Retries once on schema validation or network failures.
   */
  public static async parseResume(resumeText: string): Promise<ResumeData> {
    let attempts = 0;
    const maxAttempts = 2;
    let lastError: any = null;

    // Obtain registered tools from ToolRegistry
    const registeredTools = toolRegistry.getOpenAiTools();
    const targetToolName = "parse_resume";

    while (attempts < maxAttempts) {
      attempts++;
      try {
        const openai = this.getClient();
        
        // Use OpenAI Chat Completions with registered tools from ToolRegistry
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
          tools: registeredTools,
          tool_choice: { type: "function", function: { name: targetToolName } },
        });

        const toolCall = completion.choices[0].message.tool_calls?.[0];
        if (!toolCall) {
          throw new Error("OpenAI returned an empty response or no tool call was executed.");
        }

        const toolName = toolCall.function.name;
        const parsedArguments = toolCall.function.parsed_arguments;

        // Execute the tool call via ToolRegistry
        const result = await toolRegistry.executeToolCall<ResumeData>(
          toolName,
          parsedArguments
        );

        return result;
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
