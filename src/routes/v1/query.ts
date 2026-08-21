import { Router, Request, Response } from "express";
import actualAPI from "../../actual/index.js";
import type { NamedEntityType } from "../../actual/interfaces/index.js";

const router = Router();

// POST /api/v1/query/aql - Run an AQL query
router.post("/aql", async (req: Request, res: Response) => {
  try {
    const query = req.body.query || req.body;
    if (!query) {
      res.status(400).json({ error: "Query object is required" });
      return;
    }
    const result = await actualAPI.query.aqlQuery(query);
    res.status(200).json({ data: result });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to execute query" });
  }
});

// GET /api/v1/query/id-by-name - Resolve internal ID by entity type and name
router.get("/id-by-name", async (req: Request, res: Response) => {
  try {
    const type = req.query.type as NamedEntityType;
    const name = req.query.name as string;

    if (!type || !name) {
      res.status(400).json({
        error:
          "type (one of 'accounts', 'schedules', 'categories', 'payees') and name are required query parameters",
      });
      return;
    }

    const id = await actualAPI.query.getIDByName(type, name);
    res.status(200).json({ data: { type, name, id } });
  } catch (error: any) {
    res
      .status(500)
      .json({ error: error.message || "Failed to resolve ID by name" });
  }
});

export default router;
