import { ObjectId } from "mongodb";

async function checkAuth(req, res, next) {
  const db = req.db;
  const uid = req.cookies.uid;
  // guard clause for missing uid or malformed uid
  if (!uid || !ObjectId.isValid(uid)) {
    // 401 unauthorized access status code
    return res.status(401).json({ message: "Please login!" });
  }
  const user = await db.collection("users").findOne({ _id: new ObjectId(uid) });
  if (!user) {
    return res.status(401).json({ message: "Please login!" });
  }
  req.user = user;
  next();
}

export default checkAuth;
