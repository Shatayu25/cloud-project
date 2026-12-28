import { isValidObjectId } from "mongoose";
import User from "../models/userModel.js";
import crypto from "node:crypto";
import { secretKey } from "../controllers/userControllers.js";

async function checkAuth(req, res, next) {
  try {
    const token = req.cookies?.token;
    // guard clause for missing token or malformed token
    if (!token || !isValidObjectId(token)) {
      // 401 unauthorized access status code
      return res.status(401).json({ message: "Please login!" });
    }

    const [payload, oldSignature] = token.split(".");

    // received payload above is in base64url string format; hence need to convert to JSON text
    const jsonPayload = Buffer.from(payload, "base64url").toString();
    const newSignature = crypto
      .createHash("sha256")
      .update(secretKey)
      .update(jsonPayload)
      .update(secretKey)
      .digest("base64url");

    if (newSignature !== oldSignature) {
      // res.cookie("token", "", {
      //   maxAge: 0,
      // });
      // Above and below way do the same thing; below way is more cleaner
      res.clearCookie("token");
      return res.status(401).json({ error: "Please login!" });
    }

    // to check on server side whether the expiry time has crossed or not; if crossed then the cookie is set to expired
    const { id, expiry: expiryTimeInSeconds } = JSON.parse(jsonPayload);
    const currentTimeInSeconds = Math.round(Date.now() / 1000);
    if (currentTimeInSeconds > expiryTimeInSeconds) {
      res.cookie("token", "", {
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
