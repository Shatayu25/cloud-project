import usersData from "../usersDB.json" with { type: "json" };

function checkAuth(req, res, next) {
  const uid = req.cookies.uid;
  // guard clause to check whether the user is logged in or not and also is the uid correct or not
  const user = usersData.find((user) => user.id === uid);
  if (!uid || !user) {
    return res.status(400).json({ message: "Please login!" });
  }
  next();
}

export default checkAuth;
