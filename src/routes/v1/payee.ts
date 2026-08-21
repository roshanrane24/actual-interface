import { Router, Request, Response } from "express";
import actualAPI from "../../actual/index.js";

const router = Router();

// GET /api/v1/payee - List all payees
router.get("/", async (req: Request, res: Response) => {
  try {
    const payees = await actualAPI.payees.getPayees();
    res.status(200).json({ data: payees });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to fetch payees" });
  }
});

// GET /api/v1/payee/common - List common payees
router.get("/common", async (req: Request, res: Response) => {
  try {
    const commonPayees = await actualAPI.payees.getCommonPayees();
    res.status(200).json({ data: commonPayees });
  } catch (error: any) {
    res
      .status(500)
      .json({ error: error.message || "Failed to fetch common payees" });
  }
});

// POST /api/v1/payee - Create a new payee
router.post("/", async (req: Request, res: Response) => {
  try {
    const payee = req.body.payee || req.body;
    if (!payee || !payee.name) {
      res.status(400).json({ error: "Payee name is required" });
      return;
    }
    const id = await actualAPI.payees.createPayee(payee);
    res.status(201).json({ data: { id } });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to create payee" });
  }
});

// PATCH /api/v1/payee/:id - Update a payee
router.patch("/:id", async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const fields = req.body;
    await actualAPI.payees.updatePayee(id, fields);
    res.status(200).json({ message: "Payee updated successfully" });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to update payee" });
  }
});

// DELETE /api/v1/payee/:id - Delete a payee
router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    await actualAPI.payees.deletePayee(id);
    res.status(200).json({ message: "Payee deleted successfully" });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to delete payee" });
  }
});

// POST /api/v1/payee/merge - Merge payees
router.post("/merge", async (req: Request, res: Response) => {
  try {
    const { targetId, mergeIds } = req.body;
    if (!targetId || !Array.isArray(mergeIds) || mergeIds.length === 0) {
      res
        .status(400)
        .json({ error: "targetId and non-empty mergeIds array are required" });
      return;
    }
    await actualAPI.payees.mergePayees(targetId, mergeIds);
    res.status(200).json({ message: "Payees merged successfully" });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to merge payees" });
  }
});

export default router;
