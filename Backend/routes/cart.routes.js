import express from "express";
import userMiddleware  from "../middlewares/user.mid.js";
import {
  addToCart,
  getUserCart,
  removeFromCart,
} from "../Controllers/cart.controller.js";

const router = express.Router();

router.post("/add/:courseId", userMiddleware, addToCart);
router.get("/mycart", userMiddleware, getUserCart);
router.delete("/remove/:courseId", userMiddleware, removeFromCart);

export default router;
