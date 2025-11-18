import { Admin } from "../Models/admin.model.js";
import bcrypt from "bcryptjs";
import * as z from "zod";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";


dotenv.config();
export const adminSignup = async (req, res) => {
  try {
    const { firstName, lastName,email, password } = req.body;

    if (!firstName|| !lastName || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const existingAdmin = await Admin.findOne({ email });
    if (existingAdmin) {
      return res.status(400).json({ message: "Admin already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newAdmin = await Admin.create({
      firstName,
      lastName,
      email,
      password: hashedPassword
    });

    return res.status(201).json({
      message: "Admin created successfully",
      admin: newAdmin
    });

  } catch (error) {
    console.error("Admin Signup Error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

export const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const admin = await Admin.findOne({ email });
    if (!admin) {
      return res.status(400).json({ message: "Admin not found" });
    }

    const isPasswordMatch = await bcrypt.compare(password, admin.password);
    if (!isPasswordMatch) {
      return res.status(400).json({ message: "Incorrect password" });
    }

    if (!process.env.JWT_Admin_PASSWORD) {
      return res.status(500).json({ message: "Server error: AND Missing JWT_SECRET" });
    }

    
    const token = jwt.sign(
      { adminId: admin._id, role: "admin" },
      process.env.JWT_Admin_PASSWORD,
      { expiresIn: "1d" }
    );
    return res.status(200).json({
      message: "Admin login successful",
      token,
    });

  } catch (error) {
    console.error("Admin Login Error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const adminLogout=async(req,res)=>{
   try{
  res.clearCookie("jwt"); // clearCookie for logout
  res.status(200).json({ message: "Logout successful" });
  }catch(error){
    console.error("Error in logout:", error);
    return res.status(500).json({ error: "Error in logout" });
  }
};



