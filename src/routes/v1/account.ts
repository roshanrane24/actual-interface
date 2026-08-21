import { Router, Request, Response } from "express";
import actualAPI from "../../actual/index.js";

const router = Router();

// GET /api/v1/account - List all accounts
router.get("/", async (req: Request, res: Response) => {
  try {
    const accounts = await actualAPI.accounts.getAccounts();
    res.status(200).json({ data: accounts });
  } catch (error: any) {
    res
      .status(500)
      .json({ error: error.message || "Failed to fetch accounts" });
  }
});

// POST /api/v1/account - Create a new account
router.post("/", async (req: Request, res: Response) => {
  try {
    const { account, initialBalance } = req.body;
    if (!account || !account.name) {
      res.status(400).json({ error: "Account object with name is required" });
      return;
    }
    const id = await actualAPI.accounts.createAccount(account, initialBalance);
    res.status(201).json({ data: { id } });
  } catch (error: any) {
    res
      .status(500)
      .json({ error: error.message || "Failed to create account" });
  }
});

// GET /api/v1/account/:id/balance - Get account balance
router.get("/:id/balance", async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const cutoff = req.query.cutoff
      ? new Date(req.query.cutoff as string)
      : undefined;
    const balance = await actualAPI.accounts.getAccountBalance(id, cutoff);
    res.status(200).json({ data: { id, balance } });
  } catch (error: any) {
    res
      .status(500)
      .json({ error: error.message || "Failed to fetch account balance" });
  }
});

// PATCH /api/v1/account/:id - Update account
router.patch("/:id", async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const fields = req.body;
    await actualAPI.accounts.updateAccount(id, fields);
    res.status(200).json({ message: "Account updated successfully" });
  } catch (error: any) {
    res
      .status(500)
      .json({ error: error.message || "Failed to update account" });
  }
});

// POST /api/v1/account/:id/close - Close account
router.post("/:id/close", async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const { transferAccountId, transferCategoryId } = req.body;
    await actualAPI.accounts.closeAccount(
      id,
      transferAccountId,
      transferCategoryId,
    );
    res.status(200).json({ message: "Account closed successfully" });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to close account" });
  }
});

// POST /api/v1/account/:id/reopen - Reopen account
router.post("/:id/reopen", async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    await actualAPI.accounts.reopenAccount(id);
    res.status(200).json({ message: "Account reopened successfully" });
  } catch (error: any) {
    res
      .status(500)
      .json({ error: error.message || "Failed to reopen account" });
  }
});

// DELETE /api/v1/account/:id - Delete account
router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    await actualAPI.accounts.deleteAccount(id);
    res.status(200).json({ message: "Account deleted successfully" });
  } catch (error: any) {
    res
      .status(500)
      .json({ error: error.message || "Failed to delete account" });
  }
});

export default router;
