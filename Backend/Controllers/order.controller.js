import { Order } from "../Models/order.model.js";
import { Course } from "../Models/course.models.js";

export const placeOrder = async (req, res) => {
  try {
    const { userId } = req;
    const { courseId } = req.params;
    const { paymentMethod } = req.body;
    // Check course
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }
    // Check if already purchased
    const existingOrder = await Order.findOne({ userId, courseId });
    if (existingOrder) {
      return res.status(400).json({ message: "Course already purchased" });
    }

    // Create order
    const newOrder = await Order.create({
      userId,
      courseId,
      amount: course.price,
      paymentMethod: paymentMethod || "Card",
      status: "Paid",
    });

    return res.status(201).json({
      message: "Order placed successfully",
      order: newOrder,
    });
  } catch (error) {
    console.log("Order error:", error);
    return res.status(500).json({ error: "Something went wrong" });
  }
};


// getAllOrder which is done by a user 
export const getAllOrders = async (req, res) => {
  try {
    // Populate userId and courseId for more info
    const orders = await Order.find()
      .populate("userId", "name email") // only select name and email from User
      .populate("courseId", "title price"); // only select title and price from Course

    res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch orders",
    });
  }
};
