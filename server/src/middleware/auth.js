import jwt from "jsonwebtoken";

const SECRET = process.env.JWT_SECRET;

export const authenticate = (req, res, next) => {
  const token = req.cookies.token; // from HTTP-only cookie
  if (!token) return res.status(401).json({ error: "No token provided" });

  try {
    const decoded = jwt.verify(token, SECRET);
    req.userId = decoded.id;
    next();
  } catch (err) {
    res.status(401).json({ error: "Invalid token" });
  }
};