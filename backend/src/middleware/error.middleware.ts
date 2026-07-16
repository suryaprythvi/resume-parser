import { Request, Response, NextFunction } from "express";

export function errorHandler(
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  console.error("Error occurred during request processing:", err);

  let status = 500;
  let message = err.message || "An unexpected error occurred";

  // Classify errors to match the spec:
  // Unsupported file -> 400
  // File too large -> 400 (Multer limit error)
  // No readable text -> 422
  // OpenAI timeout -> 504
  // Schema validation failed -> 500

  const errText = String(message).toLowerCase();

  if (err.code === "LIMIT_FILE_SIZE" || errText.includes("limit") || errText.includes("too large")) {
    status = 400;
    message = "File too large (Max 20MB limit)";
  } else if (errText.includes("unsupported file type")) {
    status = 400;
    message = err.message;
  } else if (errText.includes("no readable text") || errText.includes("contains no readable text")) {
    status = 422;
    message = err.message;
  } else if (errText.includes("timeout") || errText.includes("rate limit") || errText.includes("rate_limit")) {
    status = 504;
    message = "OpenAI request timed out or API limit reached. Please try again.";
  } else if (errText.includes("zod validation") || errText.includes("validation failed") || errText.includes("schema validation")) {
    status = 500;
    message = "Schema validation failed";
  }

  res.status(status).json({
    success: false,
    message,
  });
}
