import { Router, Request, Response } from "express";
import actualAPI from "../../actual/index.js";

const router = Router();

// GET /api/v1/tag - List all tags
router.get("/", async (req: Request, res: Response) => {
  try {
    const tags = await actualAPI.tags.getTags();
    res.status(200).json({ data: tags });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to fetch tags" });
  }
});

// POST /api/v1/tag - Create a new tag
router.post("/", async (req: Request, res: Response) => {
  try {
    const tag =
      typeof req.body.tag === "object" && req.body.tag !== null
        ? req.body.tag
        : req.body;
    if (!tag || typeof tag.tag !== "string" || !tag.tag.trim()) {
      res.status(400).json({ error: "Tag name (tag property) is required" });
      return;
    }
    const id = await actualAPI.tags.createTag({
      ...tag,
      tag: tag.tag.trim(),
    });
    res.status(201).json({ data: { id } });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to create tag" });
  }
});

// PATCH /api/v1/tag/:id - Update a tag
router.patch("/:id", async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const fields = req.body;
    await actualAPI.tags.updateTag(id, fields);
    res.status(200).json({ message: "Tag updated successfully" });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to update tag" });
  }
});

// DELETE /api/v1/tag/:id - Delete a tag
router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    await actualAPI.tags.deleteTag(id);
    res.status(200).json({ message: "Tag deleted successfully" });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to delete tag" });
  }
});

export default router;
