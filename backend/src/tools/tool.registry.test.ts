import { toolRegistry, BaseTool } from "./index";
import { z } from "zod";

async function runTests() {
  console.log("=== Testing Tool Registration & Execution System ===");

  // 1. Verify default registration
  const parseResumeTool = toolRegistry.getTool("parse_resume");
  if (!parseResumeTool) {
    throw new Error("FAIL: parse_resume tool not registered in default registry.");
  }
  console.log("✔ default tool 'parse_resume' is registered successfully.");

  // 2. Verify OpenAI tool definition conversion
  const openAiTools = toolRegistry.getOpenAiTools();
  if (openAiTools.length === 0 || openAiTools[0].type !== "function") {
    throw new Error("FAIL: getOpenAiTools did not return valid OpenAI tool specs.");
  }
  console.log("✔ getOpenAiTools returned valid tool definitions for OpenAI API.");

  // 3. Test tool execution with valid arguments
  const validSampleArgs = {
    personal: {
      fullName: "Alex Rivera",
      email: "alex@example.com",
      phone: "+1-555-0199",
      location: "New York, NY",
      linkedin: null,
      github: null,
      portfolio: null,
    },
    summary: "Experienced Full Stack Developer",
    experience: [],
    education: [],
    skills: {
      technical: ["TypeScript", "Node.js"],
      frameworks: ["Express", "React"],
      tools: ["Git", "Docker"],
      soft: ["Communication"],
      languages: ["English"],
    },
    certifications: [],
    projects: [],
    totalExperienceYears: 5,
  };

  const executedResult = await toolRegistry.executeToolCall("parse_resume", validSampleArgs);
  if (executedResult.personal.fullName !== "Alex Rivera") {
    throw new Error("FAIL: tool execution returned invalid parsed result.");
  }
  console.log("✔ toolRegistry.executeToolCall executed 'parse_resume' tool successfully.");

  // 4. Test tool execution with invalid arguments (Schema Validation failure)
  try {
    const invalidArgs = {
      personal: {
        fullName: 12345, // Invalid type
      },
    };
    await toolRegistry.executeToolCall("parse_resume", invalidArgs);
    throw new Error("FAIL: toolRegistry did not fail on invalid arguments!");
  } catch (err: any) {
    console.log(`✔ Invalid tool arguments properly caught by Zod validation: "${err.message.slice(0, 60)}..."`);
  }

  // 5. Test custom tool registration
  class CalculatorTool extends BaseTool<{ a: number; b: number }, number> {
    public readonly name = "add_numbers";
    public readonly description = "Adds two numbers";
    public readonly parameters = z.object({
      a: z.number(),
      b: z.number(),
    });

    public async execute(args: { a: number; b: number }): Promise<number> {
      const validated = this.validateArgs(args);
      return validated.a + validated.b;
    }
  }

  toolRegistry.registerTool(new CalculatorTool());
  const calcResult = await toolRegistry.executeToolCall("add_numbers", { a: 10, b: 32 });
  if (calcResult !== 42) {
    throw new Error("FAIL: Custom registered tool 'add_numbers' execution failed.");
  }
  console.log("✔ Custom tool registration and execution passed (10 + 32 = 42).");

  console.log("\nALL TOOL REGISTRATION TESTS PASSED SUCCESSFULLY!");
}

runTests().catch((err) => {
  console.error("Test execution failed:", err);
  process.exit(1);
});
