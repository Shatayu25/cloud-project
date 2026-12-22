import { ObjectId } from "mongodb";

async function checkAuth(req, res, next) {
  const db = req.db;
  const uid = req.cookies.uid;
  if (!uid) {
    return res.status(400).json({ message: "Please login!" });
  }
  const user = await db.collection("users").findOne({ _id: new ObjectId(uid) });
  if (!user) {
    return res.status(400).json({ message: "Please login!" });
  }
  req.user = user;
  next();
}

export default checkAuth;
