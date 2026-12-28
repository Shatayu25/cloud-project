import User from "../models/userModel.js";
import Directory from "../models/directoryModel.js";
import { Types } from "mongoose";

export const getUser = (req, res) => {
  res.status(200).json({
    name: req.user.name,
    email: req.user.email,
  });
};

export const register = async (req, res, next) => {
  const { name, email, password } = req.body;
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
      password,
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
    const userData = await User.findOne({ email, password }).lean();
    // guard clause
    if (!userData) {
      return res.status(400).json({ message: "Invalid Credentials" });
    }
    // cookie based login
    // it is a buffer; hence toString() is used
    const cookiePayload = {
      id: userData._id.toString(),
      expiry: Math.round(Date.now() / 1000 + 40),
    };
    res.cookie(
      "uid",
      // to see the expiry time of the cookie in bytes format along the 12 byte uid; additional bytes will be the expiry time
      Buffer.from(JSON.stringify(cookiePayload)).toString("base64url"),
      {
        // to avoid any attack by using javascript from the cross-origin to take the cookie using document.cookie() on the browser
        httpOnly: true,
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
  res.cookie("uid", "", {
    maxAge: 0,
  });
  // is it recommended to sent no content response and empty body as response
  res.status(204).end();
};
