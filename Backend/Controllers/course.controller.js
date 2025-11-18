// here  we write business logic for course
import mongoose, { isValidObjectId } from "mongoose";
import { Course } from "../Models/course.models.js";
import { Purchase } from "../Models/purchase.models.js";
import Stripe from "stripe";

export const createCourse = async (req, res) => {
  const adminId = req.adminId;
  const title = req.body.title;
  const description = req.body.description;
  const price = req.body.price;
  const image = req.body.image;
  const category=req.body.category;

  try {
    if (!title || !description || !price || !image || !category) {
      return res.status(400).json({ message: "All fields are required" });
    }
    const courseData = new Course({
      title,
      description,
      price,
      image,
      category,
      creatorId: adminId,
    });
    const course = await Course.create(courseData);
    res.json(course);
    return res
      .status(201)
      .json({ message: "Course created successfully", course });
  } catch (error) {
    res
      .status(500)
      .json({ error: "Error creating course", message: error.message });
    console.log("error in creating course", error);
  }
};

// update course controller
export const updateCourse = async (req, res) => {
  // Implementation for updating a course
  const adminId = req.adminId;
  const { courseId } = req.params;
  const { title, description, price, image } = req.body;

  try {
    const course = await Course.findByIdAndUpdate(
      courseId,
      adminId && {
        title,
        description,
        price,
        image,
      },
      {
        new: true,
      }
    );
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    res.status(200).json({ message: "Course updated successfully", course });
  } catch (error) {
    res.status(500).json({ error: "Error in updating course" });
  }
};

// delete course controller
export const DeleteCourse = async (req, res) => {
  const adminId = req.adminId;
  // Implementation for deleting a course
  const { courseId } = req.params;
  console.log(courseId);

  if (!isValidObjectId(courseId)) {
    return res.status(400).json("invalid object id");
  }
  try {
    await Course.findByIdAndDelete(courseId, adminId && {});
    return res.json({ message: "Course deleted successfully" });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ error: "Error in deleting course" });
  }
};

export const getCourses = async (req, res) => {
  try {
    const courses = await Course.find({});
    return res.json({ courses });
  } catch (error) {
    res.status(500).json({ error: "Error in getting courses" });
    console.log("error to get courses", error);
  }
};

export const getSingleCourse = async (req, res) => {
  // get courses by Id
  const { courseId } = req.params;
  console.log(courseId);
  try {
    const courses = await Course.findById(courseId);
    if (!courses) {
      return res.status(404).json({ error: " Courses not found" });
    } else {
      res.status(200).json({ courses });
    }
  } catch (error) {
    res.status(500).json({ error: "error in course getting" });
    console.log("error in getting course ");
  }
};

// here i write the payment gateway logic 

import config from "../.config.js";
// Buying course controller
export const buyCourses = async (req, res) => {
  try {
    const { userId } = req;
    const { courseId } = req.params;
    // Check course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }
    // Check if already purchased
    const alreadyPurchased = await Purchase.findOne({
      userId: userId,
      courseId: courseId.trim(),
    });

    if (alreadyPurchased) {
      return res.status(400).json({ message: "Already purchased this course" });
    }

    const stripe = new Stripe(config.STRIPE_SECRET_KEY);

    console.log("Stripe Secret Key:", config.STRIPE_SECRET_KEY);

    const amount = course.price * 100; // amount in pence
    const paymentIntent = await stripe.paymentIntents.create({
      amount: amount, 
      currency: "usd",
      excluded_payment_method_types: ['card'],
    });
    // Create purchase record
    const purchase = await Purchase.create({
      userId,
      courseId,
    });
    res.status(201).json({
      message: "Course Purchased Successfully ",
      purchase,course,clientSecret: paymentIntent.client_secret
    });
  } catch (error) {
    console.error("Buy course error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
export const getAllCourses = async (req, res) => {
  try {
    const { minPrice, maxPrice, sort } = req.query;

    let filter = {};
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    let sortOption = {};
    if (sort === "price_asc") {
      sortOption.price = 1;
    } else if (sort === "price_desc") {
      sortOption.price = -1;
    }
    const courses = await Course.find(filter).sort(sortOption);

    return res.status(200).json({
      success: true,
      total: courses.length,
      courses,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
// GET COURSES BY CATEGORY
export const getCoursesByCategory = async (req, res) => {
  try {
    const category = req.params.category.trim();

    const validCategories = [
      "Web Development",
      "Frontend",
      "Backend",
      "Full Stack",
      "Data Science",
      "Machine Learning",
      "Programming",
      "Cloud Computing",
      "DevOps",
      "Cyber Security",
      "Others",
    ];
    // Here we check the Case sensitivity
    if (
      !validCategories.some((c) => c.toLowerCase() === category.toLowerCase())
    ) {
      return res.status(400).json({
        message: "Invalid category Category is Not Listed ",
        validCategories,
      });
    }

    const courses = await Course.find({ category });

    res.json({
      message: "All course fetched successfully",
      category,
      total: courses.length,
      courses,
    });
  } catch (error) {
    console.log("Error fetching category courses:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};
// get Sorted Data through price 
export const getSortedPrice = async (req, res) => {
  try {
    const { search, minPrice, maxPrice, sort } = req.query;
    let filter = {};
    // Search by title
    if (search) {
      filter.title = { $regex: search, $options: "i" };
    }
    // Filter by price
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    // Sorting
    let sortOption = {};
    if (sort === "price_asc") sortOption.price = 1;
    if (sort === "price_desc") sortOption.price = -1;
    // Fetching
    const courses = await Course.find(filter).sort(sortOption);
    res.status(200).json({
      success: true,
      courses,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// Get all categories
export const getAllCategories = async (req, res) => {
  try {
    // Get categories from course schema enum value  ,  Here course is a Course model 
    const categories = Course.schema.path("category").enumValues;

    res.status(200).json({
      success: true,
      Total_Available_Product: categories.length,
      categories,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch categories",
    });
  }
};
// A Controller for searching the course by course title
// Search courses by title
export const searchCoursesByTitle = async (req, res) => {
  try {
    let { title } = req.query;
    if (!title) {
      return res
        .status(400)
        .json({message:"Title query parameter is required" });   
    }
    title = title.trim().toLowerCase();
    // Fetch all courses and filter in JS 
    const courses = await Course.find();

    const filteredCourses = courses.filter((course) =>
      course.title.toLowerCase().includes(title)
    );
    res.status(200).json({
      success: true,
      count: filteredCourses.length,
      courses: filteredCourses,
    });
  } catch (error) {
    console.error("Error in searchCourses:", error);
    res.status(500).json({
      success: false,
      message: "Error in searching courses",
      error: error.message,
    });
  }
};
