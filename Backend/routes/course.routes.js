import express from 'express';
import {
  createCourse,
  updateCourse,
  DeleteCourse,
  getCourses,
  getSingleCourse,
  buyCourses,
  getCoursesByCategory,
  getSortedPrice,
  getAllCategories,
  searchCoursesByTitle,
} from "../controllers/course.controller.js";
import userMiddleware from '../middlewares/user.mid.js';
import adminMiddleware from '../middlewares/admin.mid.js';
import { getAllCourses } from "../controllers/course.controller.js";
const router = express.Router();  

// create router for every controller  
router.post('/create',adminMiddleware, createCourse);
router.put('/update/:courseId',adminMiddleware, updateCourse);
router.delete('/delete/:courseId',adminMiddleware, DeleteCourse);
router.get("/",getCourses);
router.get("/:courseId", getSingleCourse);
router.post("/buy/:courseId", userMiddleware, buyCourses); // route for buying course and check the 
router.get("/category/:category",getCoursesByCategory);
router.get("/all/courses", getSortedPrice);
router.get("/categories/all", getAllCategories);// show all categories of  the products
router.get("/search/tittle",searchCoursesByTitle); // search  product by title

export default router;