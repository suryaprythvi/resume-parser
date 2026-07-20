import { z } from "zod";
import { zodFunction } from "openai/helpers/zod";

/**
 * Abstract Base Class for all registered tools in the system.
 */
export abstract class BaseTool<TParams = any, TResult = any> {
  public abstract readonly name: string;
  public abstract readonly description: string;
  public abstract readonly parameters: z.ZodType<TParams>;

  /**
   * Converts the tool definition into OpenAI's tool format (zodFunction).
   */
  public toOpenAiTool() {
    return zodFunction({
      name: this.name,
      description: this.description,
      parameters: this.parameters as any,
    });
  }

  /**
   * Validates raw arguments against the parameter Zod schema.
   */
  public validateArgs(rawArgs: unknown): TParams {
    const result = this.parameters.safeParse(rawArgs);
    if (!result.success) {
      throw new Error(
        `Invalid arguments provided for tool "${this.name}": ${result.error.message}`
      );
    }
    return result.data;
  }

  /**
   * Executes the tool with pre-validated arguments.
   */
  public abstract execute(args: TParams): Promise<TResult>;
}
