import { User } from "../Models/user.model.js";
import bcrypt from "bcryptjs";
import * as z from "zod";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import { Course } from "../Models/course.models.js";
import { Purchase } from "../Models/purchase.models.js";

dotenv.config();

export const signup = async (req, res) => {
  const { firstName, lastName, email, password } = req.body;

  // Using zod for server side validation
  const UserSchema = z.object({
    firstName: z.string().min(3, { message: "First name must be at least 3 characters long" }),
    lastName: z.string().min(6, { message: "Last name must be at least 6 characters long" }),
    email: z.string().email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters long"),
  });

  // Validate input data
  const validation = UserSchema.safeParse({ firstName, lastName, email, password });
  if (!validation.success) {
    const errors = validation.error.flatten().fieldErrors;
    return res.status(400).json({ errors });
  }

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({ firstName, lastName, email, password: hashedPassword });
    await newUser.save();

    return res.status(201).json({ message: "signUP successful", user: newUser });
  } catch (error) {
    console.error("Error in signUp:", error);
    return res.status(500).json({ error: "Error in signUP" });
  }
};

export const login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    const isPasswordValid = user ? await bcrypt.compare(password, user.password) : false;

    if (!user || !isPasswordValid) {
      return res.status(403).json({ message: "Invalid email or password" });
    }
    // jwt token generation
    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_USER_PASSWORD,{expiresIn:'1d'}
    );
    res.cookie("jwt", token)
  res.status(200).json({ message: "Login successful", user, token });
  } catch (error) {
    console.error("Error in login:", error);
    return res.status(500).json({ error: "Error in login" });
  }
};
// here we write logout code 
export const logout = (req, res) => {
  try{
  res.clearCookie("jwt"); // clearCookie for logout
  res.status(200).json({ message: "Logout successful" });
  }catch(error){
    console.error("Error in logout:", error);
    return res.status(500).json({ error: "Error in logout" });
  }
}
export const purchaseAll = async (req, res) => {
  const userId = req.userId;

  try {
    // 1. Find purchases of this user
    const purchased = await Purchase.find({ userId });

    // 2. Extract course IDs
    const purchasedCoursedId = purchased.map(item => item.courseId);

    // 3. Fetch course details
    const courseData = await Course.find({
      _id: { $in: purchasedCoursedId }
    });

    // 4. Send proper JSON response
    return res.status(200).json({
      message: "All purchased courses",
      purchased,
      courseData
    });

  } catch (error) {
    console.error("Error in Purchase:", error);
    return res.status(500).json({ error: "Error in purchase" });
  }
};

