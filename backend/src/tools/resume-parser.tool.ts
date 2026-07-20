import { BaseTool } from "./base.tool";
import { ResumeSchema, ResumeData } from "../schemas/resume.schema";

/**
 * Concrete Tool implementation for parsing and validating resume data.
 */
export class ResumeParserTool extends BaseTool<ResumeData, ResumeData> {
  public readonly name = "parse_resume";
  public readonly description = "Parses the resume text into structured schema format";
  public readonly parameters = ResumeSchema;

  /**
   * Executes the tool: validates and returns the structured resume data.
   */
  public async execute(args: ResumeData): Promise<ResumeData> {
    // Validate arguments against Zod schema
    const validatedData = this.validateArgs(args);
    
    // Additional domain-specific post-processing (if any) can occur here
    return validatedData;
  }
}
