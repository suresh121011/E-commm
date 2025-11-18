import express from "express";
import { placeOrder } from "../Controllers/order.controller.js";
import { getAllOrders } from "../Controllers/order.controller.js";
import userMiddleware from '../middlewares/user.mid.js';

const router = express.Router();

// Place order with courseId
router.post("/place/:courseId",userMiddleware, placeOrder);
router.get("/",userMiddleware, getAllOrders);
export default router;
