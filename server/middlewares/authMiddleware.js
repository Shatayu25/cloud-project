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
    // to check on server side whether the expiry time has crossed or not; if crossed then the cookie is set to expired
    const { id, expiry: expiryTimeInSeconds } = JSON.parse(
      Buffer.from(uid, "base64url").toString(),
    );
    const currentTimeInSeconds = Math.round(Date.now() / 1000);
    if (currentTimeInSeconds > expiryTimeInSeconds) {
      res.cookie("uid", "", {
        maxAge: 0,
      });
      return res.status(401).json({ error: "Please login!" });
    }
    // to not send the password downstream to other routes
    const user = await User.findOne({ _id: id }).select("-password").lean();
    if (!user) {
      return res.status(401).json({ error: "Please login!" });
    }
    req.user = user;
  } catch (err) {
    next(err);
  }
  next();
}

export default checkAuth;
