import { Router, Request, Response } from "express";
import actualAPI from "../../actual/index.js";

const router = Router();

// ==========================================
// Category Groups
// ==========================================

// GET /api/v1/category/groups - List category groups
router.get("/groups", async (req: Request, res: Response) => {
  try {
    const hidden = req.query.hidden === "true";
    const groups = await actualAPI.categories.getCategoryGroups({ hidden });
    res.status(200).json({ data: groups });
  } catch (error: any) {
    res
      .status(500)
      .json({ error: error.message || "Failed to fetch category groups" });
  }
});

// POST /api/v1/category/groups - Create a category group
router.post("/groups", async (req: Request, res: Response) => {
  try {
    const group = req.body.group || req.body;
    if (!group || !group.name) {
      res.status(400).json({ error: "Category group name is required" });
      return;
    }
    const id = await actualAPI.categories.createCategoryGroup(group);
    res.status(201).json({ data: { id } });
  } catch (error: any) {
    res
      .status(500)
      .json({ error: error.message || "Failed to create category group" });
  }
});

// PATCH /api/v1/category/groups/:id - Update a category group
router.patch("/groups/:id", async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const fields = req.body;
    await actualAPI.categories.updateCategoryGroup(id, fields);
    res.status(200).json({ message: "Category group updated successfully" });
  } catch (error: any) {
    res
      .status(500)
      .json({ error: error.message || "Failed to update category group" });
  }
});

// DELETE /api/v1/category/groups/:id - Delete a category group
router.delete("/groups/:id", async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const transferCategoryId = (req.body.transferCategoryId ||
      req.query.transferCategoryId) as string | undefined;
    await actualAPI.categories.deleteCategoryGroup(id, transferCategoryId);
    res.status(200).json({ message: "Category group deleted successfully" });
  } catch (error: any) {
    res
      .status(500)
      .json({ error: error.message || "Failed to delete category group" });
  }
});

// ==========================================
// Categories
// ==========================================

// GET /api/v1/category - List categories
router.get("/", async (req: Request, res: Response) => {
  try {
    const hidden = req.query.hidden === "true";
    const categories = await actualAPI.categories.getCategories({ hidden });
    res.status(200).json({ data: categories });
  } catch (error: any) {
    res
      .status(500)
      .json({ error: error.message || "Failed to fetch categories" });
  }
});

// POST /api/v1/category - Create a category
router.post("/", async (req: Request, res: Response) => {
  try {
    const category = req.body.category || req.body;
    if (!category || !category.name || !category.group_id) {
      res
        .status(400)
        .json({ error: "Category name and group_id are required" });
      return;
    }
    const id = await actualAPI.categories.createCategory(category);
    res.status(201).json({ data: { id } });
  } catch (error: any) {
    res
      .status(500)
      .json({ error: error.message || "Failed to create category" });
  }
});

// PATCH /api/v1/category/:id - Update a category
router.patch("/:id", async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const fields = req.body;
    await actualAPI.categories.updateCategory(id, fields);
    res.status(200).json({ message: "Category updated successfully" });
  } catch (error: any) {
    res
      .status(500)
      .json({ error: error.message || "Failed to update category" });
  }
});

// DELETE /api/v1/category/:id - Delete a category
router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const transferCategoryId = (req.body.transferCategoryId ||
      req.query.transferCategoryId) as string | undefined;
    await actualAPI.categories.deleteCategory(id, transferCategoryId);
    res.status(200).json({ message: "Category deleted successfully" });
  } catch (error: any) {
    res
      .status(500)
      .json({ error: error.message || "Failed to delete category" });
  }
});

export default router;
