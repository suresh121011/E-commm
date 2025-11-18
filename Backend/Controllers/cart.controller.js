import { Cart } from "../Models/cart.model.js";
import { Course } from "../Models/course.models.js";

export const addToCart = async (req, res) => {
  try {
    const { userId } = req; // from middleware
    const { courseId } = req.params;

    // Check if course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    // Check if course already in cart
    const existingCart = await Cart.findOne({ userId, courseId });

    if (existingCart) {
      return res.status(400).json({ message: "Course already added to cart" });
    }

    // Add to cart
    const newCart = await Cart.create({
      userId,
      courseId,
    });

    return res.status(201).json({
      message: "Course added to cart",
      cart: newCart,
    });
  } catch (error) {
    console.log("Add to cart error:", error);
    return res.status(500).json({ error: "Something went wrong" });
  }
};

// Get user addToCart
export const getUserCart = async (req, res) => {
  try {
    const { userId } = req;

    const cartItems = await Cart.find({ userId }).populate("courseId");

    return res.status(200).json({
      total: cartItems.length,
      cart: cartItems,
    });
  } catch (error) {
    console.log("Get cart error:", error);
    return res.status(500).json({ error: "Something went wrong" });
  }
};

// Remove from cart
export const removeFromCart = async (req, res) => {
  try {
    const { userId } = req;
    const { courseId } = req.params;

    const cartItem = await Cart.findOneAndDelete({ userId, courseId });

    if (!cartItem) {
      return res.status(404).json({ message: "Course not found in cart" });
    }

    return res.status(200).json({ message: "Course removed from cart" });
  } catch (error) {
    console.log("Remove cart error:", error);
    return res.status(500).json({ error: "Something went wrong" });
  }
};
