import { Request, Response, NextFunction } from "express";
import { ParserService } from "../services/parser.service";

export class ParserController {
  /**
   * Handles resume upload and parsing.
   */
  public static async parseResume(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      if (!req.file) {
        res.status(400).json({
          success: false,
          message: "No file uploaded. Please upload a resume file.",
        });
        return;
      }

      const file = req.file;

      // Extract details and process
      const result = await ParserService.processResume(
        file.buffer,
        file.mimetype,
        file.originalname
      );

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error: any) {
      // Pass the error to the global error middleware
      next(error);
    }
  }
}
