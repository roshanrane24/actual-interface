import { Router, Request, Response } from "express";
import actualAPI from "../../actual/index.js";

const router = Router();

// POST /api/v1/bank-sync/run - Run bank synchronization
router.post("/run", async (req: Request, res: Response) => {
  try {
    const { accountId } = req.body;
    await actualAPI.bankSync.runBankSync(accountId ? { accountId } : undefined);
    res.status(200).json({ message: "Bank sync completed successfully" });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Bank sync failed" });
  }
});

export default router;
