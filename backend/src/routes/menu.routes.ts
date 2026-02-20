import { Router, type Request, type Response } from "express";
import { getAllMenuItems, getMenuItemsByCategory, getMenuCategories } from "../services/menu.service.js";
import { pdfToDocuments } from "../services/pdf.service.js";
import { ingestDocuments } from "../services/vectorstore.service.js";
import { upload } from "../middleware/upload.js";
import { validateQuery } from "../middleware/validate.js";
import { MenuQuerySchema } from "../validators/menu.validator.js";
import { logger } from "../utils/logger.js";

const router = Router();

router.get("/", validateQuery(MenuQuerySchema), (req: Request, res: Response) => {
  const category = req.query.category as string | undefined;

  if (category) {
    const items = getMenuItemsByCategory(category);
    res.json({ items, category });
  } else {
    const items = getAllMenuItems();
    const categories = getMenuCategories();
    res.json({ items, categories });
  }
});

router.get("/categories", (_req: Request, res: Response) => {
  const categories = getMenuCategories();
  res.json({ categories });
});

router.post("/upload", upload.single("file"), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: "No PDF file uploaded" });
      return;
    }

    const docs = await pdfToDocuments(req.file.buffer, {
      source: req.file.originalname,
    });

    await ingestDocuments(docs);

    res.json({
      message: "Menu PDF uploaded and indexed successfully",
      chunks: docs.length,
      filename: req.file.originalname,
    });
  } catch (error) {
    logger.error({ err: error }, "Upload error");
    res.status(500).json({
      error: "Failed to process PDF",
      message: (error as Error).message,
    });
  }
});

export default router;
