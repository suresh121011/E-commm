// Here we write database schema for course collection
import mongoose from "mongoose";

const courseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  price: {
    type: Number,
    required: true,
  },
  image: {
    type: String,
    required: true,
  },
  category: {
    type: String,
    required: true,
    enum: [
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
    ],
  },
  creatorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Admin",
  },
});

export const Course = mongoose.model("Course", courseSchema);
