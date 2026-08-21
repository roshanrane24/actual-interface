import { Router, Request, Response } from "express";
import actualAPI from "../../actual/index.js";

const router = Router();

// GET /api/v1/schedule - List all schedules
router.get("/", async (req: Request, res: Response) => {
  try {
    const schedules = await actualAPI.schedules.getSchedules();
    res.status(200).json({ data: schedules });
  } catch (error: any) {
    res
      .status(500)
      .json({ error: error.message || "Failed to fetch schedules" });
  }
});

// POST /api/v1/schedule - Create a new schedule
router.post("/", async (req: Request, res: Response) => {
  try {
    const schedule = req.body.schedule || req.body;
    if (!schedule || !schedule.date || !schedule.amountOp) {
      res
        .status(400)
        .json({ error: "Schedule requires date and amountOp properties" });
      return;
    }
    const id = await actualAPI.schedules.createSchedule(schedule);
    res.status(201).json({ data: { id } });
  } catch (error: any) {
    res
      .status(500)
      .json({ error: error.message || "Failed to create schedule" });
  }
});

// PATCH /api/v1/schedule/:id - Update a schedule
router.patch("/:id", async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const { resetNextDate, ...fields } = req.body;
    const result = await actualAPI.schedules.updateSchedule(
      id,
      fields,
      resetNextDate,
    );
    res
      .status(200)
      .json({ data: { id: result }, message: "Schedule updated successfully" });
  } catch (error: any) {
    res
      .status(500)
      .json({ error: error.message || "Failed to update schedule" });
  }
});

// DELETE /api/v1/schedule/:id - Delete a schedule
router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    await actualAPI.schedules.deleteSchedule(id);
    res.status(200).json({ message: "Schedule deleted successfully" });
  } catch (error: any) {
    res
      .status(500)
      .json({ error: error.message || "Failed to delete schedule" });
  }
});

export default router;
