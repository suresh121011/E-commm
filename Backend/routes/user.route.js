import express from 'express';
import { signup,login,logout,purchaseAll } from '../Controllers/user.controller.js';
import { Purchase } from '../Models/purchase.models.js';
import userMiddleware from '../middlewares/user.mid.js';

const router = express.Router();  

router.post("/signup",signup); // this is route for signup
router.post("/login",login); // this is route for login 
router.get("/logout",logout); // this is route for logout
router.get("/purchases",userMiddleware,purchaseAll) // show all the Purchases courses  here 

export default router;