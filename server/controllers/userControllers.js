import { Types } from "mongoose";
import Directory from "../models/directoryModel.js";
import User from "../models/userModel.js";
import crypto from "node:crypto";

export const getUser = (req, res) => {
  res.status(200).json({
    name: req.user.name,
    email: req.user.email,
  });
};

export const register = async (req, res, next) => {
  const { name, email, password } = req.body;

  const hashedPassword = crypto
    .createHash("sha256")
    .update(password)
    .digest("hex");

  // to generate the id's upfront to solve the circular directory issue
  const userId = new Types.ObjectId();
  const rootDirId = new Types.ObjectId();
  // guard clause
  if (!name || !email || !password) {
    return res
      .status(400)
      .json({ message: "Please provide required details!" });
  }
  // guard clause to keep unique email id in the usersDB.json
  const user = await User.findOne({ email }).lean();
  if (user) {
    return res.status(409).json({ message: "User already exists!" });
  }
  try {
    // root directory referring to individual user;
    await Directory.insertOne({
      _id: rootDirId,
      name: `root-${email}`,
      parentDirId: null,
      userId,
    });

    // user directory
    await User.insertOne({
      _id: userId,
      name,
      email,
      password: hashedPassword,
      rootDirId,
    });
    return res.status(201).json({ message: "User registered successfully!" });
  } catch (err) {
    next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Please provide required Details!" });
    }
    // to check whether the user is valid or not
    const userData = await User.findOne({ email }).lean();
    // guard clause
    if (!userData) {
      return res.status(400).json({ error: "Invalid Credentials" });
    }

    // to check the password of user with the hashed version of the password
    const enteredHashedPassword = crypto
      .createHash("sha-256")
      .update(password)
      .digest("hex");

    // comparing the hashed version of password coming from db and the password entered by user which is being hashed here above
    if (userData.password !== enteredHashedPassword) {
      return res.status(400).json({ error: "Invalid Credentials" });
    }

    // cookie based login
    // it is a buffer; hence toString() is used
    const cookiePayload = JSON.stringify({
      id: userData._id.toString(),
      expiry: Math.round(Date.now() / 1000 + 40),
    });

    res.cookie(
      "token",
      Buffer.from(cookiePayload).toString("base64url"),
      // to see the expiry time of the cookie in bytes format along the 12 byte uid; additional bytes will be the expiry time
      // Buffer.from(JSON.stringify(cookiePayload)).toString("base64url"),
      // will send along with the secret key, hence user cannot change the cookie from client side
      {
        // to avoid any attack by using javascript from the cross-origin to take the cookie using document.cookie() on the browser
        httpOnly: true,
        // make the cookie signed and then is sent
        signed: true,
        // cookie will auto-expire after 1 week
        maxAge: 60 * 60 * 1000 * 24 * 7,
      },
    );
    res.json({ message: "Logged In" });
  } catch (err) {
    next(err);
  }
};

export const logout = (req, res) => {
  res.cookie("token", "", {
    maxAge: 0,
  });
  // is it recommended to sent no content response and empty body as response
  res.status(204).end();
};
