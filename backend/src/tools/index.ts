import { ToolRegistry } from "./tool.registry";
import { ResumeParserTool } from "./resume-parser.tool";

export * from "./base.tool";
export * from "./resume-parser.tool";
export * from "./tool.registry";

// Global tool registry instance
export const toolRegistry = new ToolRegistry();

// Register default tools
toolRegistry.registerTool(new ResumeParserTool());
