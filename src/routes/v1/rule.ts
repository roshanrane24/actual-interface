import { Router, Request, Response } from "express";
import actualAPI from "../../actual/index.js";

const router = Router();

// GET /api/v1/rule - List all rules
router.get("/", async (req: Request, res: Response) => {
  try {
    const rules = await actualAPI.rules.getRules();
    res.status(200).json({ data: rules });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to fetch rules" });
  }
});

// GET /api/v1/rule/payee/:payeeId - List rules for a specific payee
router.get("/payee/:payeeId", async (req: Request, res: Response) => {
  try {
    const payeeId = req.params.payeeId as string;
    const rules = await actualAPI.rules.getPayeeRules(payeeId);
    res.status(200).json({ data: rules });
  } catch (error: any) {
    res
      .status(500)
      .json({ error: error.message || "Failed to fetch payee rules" });
  }
});

// POST /api/v1/rule - Create a new rule
router.post("/", async (req: Request, res: Response) => {
  try {
    const rule = req.body.rule || req.body;
    if (!rule || !rule.stage || !rule.conditions || !rule.actions) {
      res
        .status(400)
        .json({ error: "Rule requires stage, conditions, and actions" });
      return;
    }
    const result = await actualAPI.rules.createRule(rule);
    res.status(201).json({ data: result });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to create rule" });
  }
});

// PATCH /api/v1/rule/:id - Update a rule
router.patch("/:id", async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const rule = { ...req.body, id };
    const result = await actualAPI.rules.updateRule(rule);
    res
      .status(200)
      .json({ data: result, message: "Rule updated successfully" });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to update rule" });
  }
});

// DELETE /api/v1/rule/:id - Delete a rule
router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const success = await actualAPI.rules.deleteRule(id);
    res
      .status(200)
      .json({ data: { success }, message: "Rule deleted successfully" });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to delete rule" });
  }
});

export default router;
