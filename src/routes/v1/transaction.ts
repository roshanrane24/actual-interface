import { Router, Request, Response } from "express";
import actualAPI from "../../actual/index.js";

const router = Router();

// GET /api/v1/transaction - Get transactions for account in date range
router.get("/", async (req: Request, res: Response) => {
  try {
    const accountId = (req.query.accountId || req.query.account) as string;
    const startDate = (req.query.startDate || req.query.since) as string;
    const endDate = (req.query.endDate || req.query.until) as string;

    if (!accountId || !startDate || !endDate) {
      res.status(400).json({
        error:
          "accountId, startDate (YYYY-MM-DD), and endDate (YYYY-MM-DD) query parameters are required",
      });
      return;
    }

    const transactions = await actualAPI.transactions.getTransactions(
      accountId,
      startDate,
      endDate,
    );
    res.status(200).json({ data: transactions });
  } catch (error: any) {
    res
      .status(500)
      .json({ error: error.message || "Failed to fetch transactions" });
  }
});

// POST /api/v1/transaction/add - Add transactions
router.post("/add", async (req: Request, res: Response) => {
  try {
    const { accountId, transactions, options } = req.body;
    if (!accountId || !Array.isArray(transactions)) {
      res.status(400).json({
        error: "accountId and transactions array are required",
      });
      return;
    }

    const result = await actualAPI.transactions.addTransactions(
      accountId,
      transactions,
      options,
    );
    res.status(201).json({ data: result });
  } catch (error: any) {
    res
      .status(500)
      .json({ error: error.message || "Failed to add transactions" });
  }
});

// POST /api/v1/transaction/import - Import transactions with reconciliation
router.post("/import", async (req: Request, res: Response) => {
  try {
    const { accountId, transactions, options } = req.body;
    if (!accountId || !Array.isArray(transactions)) {
      res.status(400).json({
        error: "accountId and transactions array are required",
      });
      return;
    }

    const result = await actualAPI.transactions.importTransactions(
      accountId,
      transactions,
      options,
    );
    res.status(200).json({ data: result });
  } catch (error: any) {
    res
      .status(500)
      .json({ error: error.message || "Failed to import transactions" });
  }
});

// PATCH /api/v1/transaction/:id - Update transaction
router.patch("/:id", async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const fields = req.body;
    const result = await actualAPI.transactions.updateTransaction(id, fields);
    res
      .status(200)
      .json({ data: result, message: "Transaction updated successfully" });
  } catch (error: any) {
    res
      .status(500)
      .json({ error: error.message || "Failed to update transaction" });
  }
});

// DELETE /api/v1/transaction/:id - Delete transaction
router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const result = await actualAPI.transactions.deleteTransaction(id);
    res
      .status(200)
      .json({ data: result, message: "Transaction deleted successfully" });
  } catch (error: any) {
    res
      .status(500)
      .json({ error: error.message || "Failed to delete transaction" });
  }
});

export default router;
