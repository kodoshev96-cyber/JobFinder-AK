const jwt = require("jsonwebtoken");
const store = require("../db/postgres");

const requireAuth = async (req, res, next) => {
  const { authorization } = req.headers;

  if (!authorization) {
    return res.status(401).json({ error: "Authorization token required" });
  }

  const token = authorization.split(" ")[1];

  try {
    const { _id } = jwt.verify(token, process.env.SECRET);
    const user = await store.getUserById(_id);

    if (!user) {
      return res.status(401).json({ error: "Request is not authorized" });
    }

    req.user = { _id: user._id, email: user.email, role: user.role };
    next();
  } catch (error) {
    console.log(error);
    res.status(401).json({ error: "Request is not authorized" });
  }
};

module.exports = requireAuth;
