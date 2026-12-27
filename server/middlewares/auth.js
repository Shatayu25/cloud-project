import { isValidObjectId } from "mongoose";
import User from "../models/userModel.js";

async function checkAuth(req, res, next) {
  try {
    const uid = req.cookies?.uid;
    // guard clause for missing uid or malformed uid
    if (!uid || !isValidObjectId(uid)) {
      // 401 unauthorized access status code
      return res.status(401).json({ message: "Please login!" });
    }
    // to not send the password downstream to other routes
    const user = await User.findOne({ _id: uid }).select("-password").lean();
    if (!user) {
      return res.status(401).json({ message: "Please login!" });
    }
    req.user = user;
  } catch (err) {
    next(err);
  }
  next();
}

export default checkAuth;
