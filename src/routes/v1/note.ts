import { Router, Request, Response } from "express";
import actualAPI from "../../actual/index.js";

const router = Router();

// GET /api/v1/note/:id - Get note by entity ID
router.get("/:id", async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const note = await actualAPI.notes.getNote(id);
    res.status(200).json({ data: note });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to fetch note" });
  }
});

// PUT /api/v1/note/:id - Set or update note for an entity
router.put("/:id", async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const { note } = req.body;
    if (note === undefined || typeof note !== "string") {
      res
        .status(400)
        .json({ error: "note string is required in request body" });
      return;
    }
    await actualAPI.notes.updateNote(id, note);
    res.status(200).json({ message: "Note updated successfully" });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to update note" });
  }
});

export default router;
