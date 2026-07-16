import dotenv from "dotenv";
import path from "path";
import { OpenAiService } from "./services/openai.service";

// Load env variables
dotenv.config({ path: path.join(__dirname, "../.env") });

const SAMPLE_RESUME = `
Jane Doe
Software Engineer
San Francisco, CA | jane.doe@example.com | (555) 019-2834
linkedin.com/in/janedoe | github.com/janedoe | janedoe.dev

SUMMARY
Result-oriented Software Engineer with 3+ years of experience building modern web applications.

EXPERIENCE
Acme Corp | San Francisco, CA
Full Stack Developer | Jan 2023 - Present
- Designed and built scalable React dashboards and TypeScript Node.js backend microservices.
- Improved database performance by 25% by implementing redis caching and index optimizations.

Beta Solutions | Austin, TX
Frontend Developer | Jun 2021 - Dec 2022
- Developed responsive web interfaces using React, Tailwind CSS, and NextJS.
- Collaborated with UX team to redesign checkout flow, reducing churn rate by 15%.

EDUCATION
University of California, Berkeley
B.S. in Computer Science | 2017 - 2021

SKILLS
Technical: TypeScript, JavaScript, Python, Go, Node.js, REST APIs, PostgreSQL
Frameworks: React, Next.js, Express, Tailwind CSS
Tools: Git, Docker, AWS, Redis, Jira
Soft Skills: Team Collaboration, Agile Methodology, Technical Writing
Languages: English (Native), Spanish (Conversational)

PROJECTS
TaskFlow | React, Node.js, MongoDB
- A collaborative project management board featuring real-time drag-and-drop lists.

CERTIFICATIONS
AWS Certified Solutions Architect - Associate
`;

async function testParser() {
  console.log("=== AI Resume Parser CLI Test ===");
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey || apiKey.trim() === "") {
    console.error("Error: OPENAI_API_KEY is not defined in backend/.env!");
    console.log("Please define it first, then run: npm run test:local");
    process.exit(1);
  }

  console.log("Initializing OpenAI extraction request...");
  try {
    const start = Date.now();
    const result = await OpenAiService.parseResume(SAMPLE_RESUME);
    const duration = ((Date.now() - start) / 1000).toFixed(2);
    
    console.log(`\nSuccessfully parsed in ${duration}s!\n`);
    console.log(JSON.stringify(result, null, 2));
  } catch (error: any) {
    console.error("\nParsing failed:", error.message);
  }
}

testParser();
