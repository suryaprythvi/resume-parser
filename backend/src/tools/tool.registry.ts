import { BaseTool } from "./base.tool";

/**
 * Registry class for managing tool registration, tool lookup, and tool execution.
 */
export class ToolRegistry {
  private tools: Map<string, BaseTool> = new Map();

  /**
   * Registers a tool instance in the registry.
   */
  public registerTool(tool: BaseTool): void {
    if (this.tools.has(tool.name)) {
      console.warn(`Tool with name "${tool.name}" is already registered. Overwriting registration.`);
    }
    this.tools.set(tool.name, tool);
  }

  /**
   * Retrieves a registered tool by name.
   */
  public getTool(name: string): BaseTool | undefined {
    return this.tools.get(name);
  }

  /**
   * Returns all registered tools.
   */
  public getAllTools(): BaseTool[] {
    return Array.from(this.tools.values());
  }

  /**
   * Returns all registered tools formatted for OpenAI API `tools` option.
   */
  public getOpenAiTools() {
    return this.getAllTools().map((tool) => tool.toOpenAiTool());
  }

  /**
   * Executes a tool by name with raw arguments (e.g. from LLM tool_call).
   * Validates arguments via the registered tool's schema before execution.
   */
  public async executeToolCall<T = any>(
    name: string,
    rawArgs: unknown
  ): Promise<T> {
    const tool = this.getTool(name);
    if (!tool) {
      throw new Error(`Tool "${name}" is not registered in the ToolRegistry.`);
    }

    const validatedArgs = tool.validateArgs(rawArgs);
    return (await tool.execute(validatedArgs)) as T;
  }
}
