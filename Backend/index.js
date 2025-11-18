import express from 'express'
import dotenv from 'dotenv'
import mongoose from 'mongoose'
import courseRoutes from './routes/course.routes.js'
import UserRoute from './routes/user.route.js'
import adminRoutes from "./routes/admin.routes.js";
import cartRoutes from './routes/cart.routes.js'
import path from 'path'
import { fileURLToPath } from 'url'
import morgan from "morgan"
import placeOrder from './routes/order.routes.js'
import {getAllOrders}  from './Controllers/order.controller.js'

dotenv.config();
 const __dirname = path.dirname(fileURLToPath(import.meta.url))
 dotenv.config({ path: path.join(__dirname, '.env') })

const app = express()
const port = process.env.PORT || 4000;
const mongoURI = process.env.MONGODB_URL;

async function connectDB() {
  try { 
    await mongoose.connect(mongoURI);
    console.log("mongodb connected successfully")
  } catch(error) {
    console.log("MongoDB connection error:", error);
  }
}

connectDB();

// middleware
app.use(express.json());
app.use(morgan("dev"));

// define 
app.use('/api/courses', courseRoutes);
app.use('/api/user', UserRoute);
app.use("/api/admin", adminRoutes);
app.use("/api/orders", placeOrder);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", getAllOrders);

app.listen(port, () => {
  console.log(`Server is running on port Number ${port}`)
});