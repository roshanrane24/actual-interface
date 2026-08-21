import { Router, Request, Response } from "express";
import actualAPI from "../../actual/index.js";

const router = Router();

// GET /api/v1/budget - List all budgets
router.get("/", async (req: Request, res: Response) => {
  try {
    const budgets = await actualAPI.budgets.getBudgets();
    res.status(200).json({ data: budgets });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to fetch budgets" });
  }
});

// POST /api/v1/budget/load - Load a local budget by ID
router.post("/load", async (req: Request, res: Response) => {
  try {
    const { budgetId } = req.body;
    if (!budgetId) {
      res.status(400).json({ error: "budgetId is required" });
      return;
    }
    await actualAPI.budgets.loadBudget(budgetId);
    res.status(200).json({ message: `Budget ${budgetId} loaded successfully` });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to load budget" });
  }
});

// POST /api/v1/budget/download - Download a budget by syncId
router.post("/download", async (req: Request, res: Response) => {
  try {
    const { syncId, password } = req.body;
    if (!syncId) {
      res.status(400).json({ error: "syncId is required" });
      return;
    }
    await actualAPI.budgets.downloadBudget(syncId, { password });
    res
      .status(200)
      .json({ message: `Budget ${syncId} downloaded successfully` });
  } catch (error: any) {
    res
      .status(500)
      .json({ error: error.message || "Failed to download budget" });
  }
});

// POST /api/v1/budget/sync - Sync budget changes with the server
router.post("/sync", async (req: Request, res: Response) => {
  try {
    await actualAPI.budgets.sync();
    res.status(200).json({ message: "Budget synchronized successfully" });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to sync budget" });
  }
});

// POST /api/v1/budget/import - Import budget from file path or content
router.post("/import", async (req: Request, res: Response) => {
  try {
    const { filepath, content, type, filename } = req.body;
    const input = filepath || content;
    if (!input) {
      res
        .status(400)
        .json({ error: "filepath or content is required to import budget" });
      return;
    }
    const result = await actualAPI.budgets.importBudget(input, {
      type,
      filename,
    });
    res
      .status(200)
      .json({ data: result, message: "Budget imported successfully" });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to import budget" });
  }
});

// GET /api/v1/budget/export - Export currently loaded budget as zip
router.get("/export", async (req: Request, res: Response) => {
  try {
    const zipBuffer = await actualAPI.budgets.exportBudget();
    res.setHeader("Content-Type", "application/zip");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="budget-export.zip"',
    );
    res.status(200).send(Buffer.from(zipBuffer));
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to export budget" });
  }
});

// GET /api/v1/budget/preferences - Get synced preferences
router.get("/preferences", async (req: Request, res: Response) => {
  try {
    const preferences = await actualAPI.budgets.getPreferences();
    res.status(200).json({ data: preferences });
  } catch (error: any) {
    res
      .status(500)
      .json({ error: error.message || "Failed to fetch preferences" });
  }
});

// GET /api/v1/budget/server-version - Get server version
router.get("/server-version", async (req: Request, res: Response) => {
  try {
    const version = await actualAPI.budgets.getServerVersion();
    res.status(200).json({ data: version });
  } catch (error: any) {
    res
      .status(500)
      .json({ error: error.message || "Failed to fetch server version" });
  }
});

// GET /api/v1/budget/months - List budget months
router.get("/months", async (req: Request, res: Response) => {
  try {
    const months = await actualAPI.budgets.getBudgetMonths();
    res.status(200).json({ data: months });
  } catch (error: any) {
    res
      .status(500)
      .json({ error: error.message || "Failed to fetch budget months" });
  }
});

// GET /api/v1/budget/months/:month - Get budget data for a specific month (YYYY-MM)
router.get("/months/:month", async (req: Request, res: Response) => {
  try {
    const month = req.params.month as string;
    const monthData = await actualAPI.budgets.getBudgetMonth(month);
    res.status(200).json({ data: monthData });
  } catch (error: any) {
    res
      .status(500)
      .json({ error: error.message || "Failed to fetch budget month" });
  }
});

// POST /api/v1/budget/months/:month/categories/:categoryId/amount - Set budget amount
router.post(
  "/months/:month/categories/:categoryId/amount",
  async (req: Request, res: Response) => {
    try {
      const month = req.params.month as string;
      const categoryId = req.params.categoryId as string;
      const { amount, value } = req.body;
      const amountVal = amount !== undefined ? amount : value;

      if (amountVal === undefined || typeof amountVal !== "number") {
        res
          .status(400)
          .json({ error: "amount (number in integer cents) is required" });
        return;
      }

      await actualAPI.budgets.setBudgetAmount(month, categoryId, amountVal);
      res.status(200).json({ message: "Budget amount set successfully" });
    } catch (error: any) {
      res
        .status(500)
        .json({ error: error.message || "Failed to set budget amount" });
    }
  },
);

// POST /api/v1/budget/months/:month/categories/:categoryId/carryover - Set carryover
router.post(
  "/months/:month/categories/:categoryId/carryover",
  async (req: Request, res: Response) => {
    try {
      const month = req.params.month as string;
      const categoryId = req.params.categoryId as string;
      const { carryover, flag } = req.body;
      const flagVal = carryover !== undefined ? carryover : flag;

      if (flagVal === undefined || typeof flagVal !== "boolean") {
        res.status(400).json({ error: "carryover (boolean flag) is required" });
        return;
      }

      await actualAPI.budgets.setBudgetCarryover(month, categoryId, flagVal);
      res.status(200).json({ message: "Budget carryover set successfully" });
    } catch (error: any) {
      res
        .status(500)
        .json({ error: error.message || "Failed to set budget carryover" });
    }
  },
);

// POST /api/v1/budget/months/:month/hold - Hold budget for next month
router.post("/months/:month/hold", async (req: Request, res: Response) => {
  try {
    const month = req.params.month as string;
    const { amount } = req.body;
    if (amount === undefined || typeof amount !== "number") {
      res
        .status(400)
        .json({ error: "amount (number in integer cents) is required" });
      return;
    }
    const result = await actualAPI.budgets.holdBudgetForNextMonth(
      month,
      amount,
    );
    res.status(200).json({
      data: { success: result },
      message: "Budget held for next month",
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to hold budget" });
  }
});

// POST /api/v1/budget/months/:month/reset-hold - Reset held budget
router.post(
  "/months/:month/reset-hold",
  async (req: Request, res: Response) => {
    try {
      const month = req.params.month as string;
      await actualAPI.budgets.resetBudgetHold(month);
      res.status(200).json({ message: "Budget hold reset successfully" });
    } catch (error: any) {
      res
        .status(500)
        .json({ error: error.message || "Failed to reset budget hold" });
    }
  },
);

export default router;
