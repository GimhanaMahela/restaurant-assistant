import { Router, type Request, type Response } from "express";
import * as orderService from "../services/order.service.js";
import { validateQuery } from "../middleware/validate.js";
import { OrderQuerySchema } from "../validators/order.validator.js";

const router = Router();

router.get("/", validateQuery(OrderQuerySchema), (req: Request, res: Response) => {
  const sessionId = req.query.session_id as string;
  const order = orderService.getOrderWithItems(sessionId);
  res.json({ order });
});

router.get("/history", validateQuery(OrderQuerySchema), (req: Request, res: Response) => {
  const sessionId = req.query.session_id as string;
  const orders = orderService.getOrderHistory(sessionId);
  res.json({ orders });
});

router.get("/:id", validateQuery(OrderQuerySchema), (req: Request, res: Response) => {
  const sessionId = req.query.session_id as string;
  const order = orderService.getOrderWithItems(sessionId);
  if (order && order.id === parseInt(req.params.id as string, 10)) {
    res.json({ order });
  } else {
    res.status(404).json({ error: "Order not found" });
  }
});

export default router;
