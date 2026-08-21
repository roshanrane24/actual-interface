import { Router } from "express";
import testRoutes from "./test.js";
import accountRoutes from "./account.js";
import payeeRoutes from "./payee.js";
import tagRoutes from "./tag.js";
import transactionRoutes from "./transaction.js";
import categoryRoutes from "./category.js";
import budgetRoutes from "./budget.js";
import scheduleRoutes from "./schedule.js";
import ruleRoutes from "./rule.js";
import noteRoutes from "./note.js";
import bankSyncRoutes from "./bank-sync.js";
import queryRoutes from "./query.js";

const router = Router();

router.use("/test", testRoutes);
router.use("/account", accountRoutes);
router.use("/payee", payeeRoutes);
router.use("/tag", tagRoutes);
router.use("/transaction", transactionRoutes);
router.use("/category", categoryRoutes);
router.use("/budget", budgetRoutes);
router.use("/schedule", scheduleRoutes);
router.use("/rule", ruleRoutes);
router.use("/note", noteRoutes);
router.use("/bank-sync", bankSyncRoutes);
router.use("/query", queryRoutes);

export default router;
