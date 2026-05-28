const jwt = require("jsonwebtoken");
const User = require("../models/User");
const TokenBlacklist = require("../models/TokenBlacklist");

const requireAuth = async (req, res, next) => {
	const authHeader = req.headers.authorization || "";
	const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;

	if (!token) {
		return res.status(401).json({ message: "Unauthorized" });
	}

	try {
		const payload = jwt.verify(token, process.env.JWT_SECRET);
		if (!payload || !payload.userId) {
			return res.status(401).json({ message: "Invalid token" });
		}

		const blacklisted = await TokenBlacklist.findOne({ token }).lean();
		if (blacklisted) {
			return res.status(401).json({ message: "Invalid token" });
		}

		const user = await User.findById(payload.userId).select("-password");
		if (!user) {
			return res.status(401).json({ message: "User not found" });
		}

		req.user = user;
		req.token = token;
		req.tokenPayload = payload;
		return next();
	} catch (error) {
		return res.status(401).json({ message: "Invalid token" });
	}
};

module.exports = requireAuth;
