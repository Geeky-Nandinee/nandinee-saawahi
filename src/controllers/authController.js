const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const TokenBlacklist = require("../models/TokenBlacklist");

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const registerUser = async (req, res) => {
	const { name, email, password } = req.body;

	if (!name || !email || !password) {
		return res.status(400).json({ message: "Name, email, and password are required" });
	}

	if (!emailPattern.test(email)) {
		return res.status(400).json({ message: "Invalid email format" });
	}

	if (password.length < 6) {
		return res.status(400).json({ message: "Password must be at least 6 characters" });
	}

	const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
	if (existingUser) {
		return res.status(400).json({ message: "Email already in use" });
	}

	const hashedPassword = await bcrypt.hash(password, 10);

	const user = await User.create({
		name: name.trim(),
		email: email.toLowerCase().trim(),
		password: hashedPassword,
	});

	return res.status(201).json({
		id: user._id,
		name: user.name,
		email: user.email,
	});
};

const loginUser = async (req, res) => {
	const { email, password } = req.body;

	if (!email || !password) {
		return res.status(400).json({ message: "Email and password are required" });
	}

	const user = await User.findOne({ email: email.toLowerCase().trim() });
	if (!user) {
		return res.status(401).json({ message: "Invalid credentials" });
	}

	const isMatch = await bcrypt.compare(password, user.password);
	if (!isMatch) {
		return res.status(401).json({ message: "Invalid credentials" });
	}

	const token = jwt.sign(
		{ userId: user._id.toString() },
		process.env.JWT_SECRET,
		{ expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
	);

	return res.status(200).json({
		token,
		user: { id: user._id, name: user.name, email: user.email },
	});
};

const logoutUser = async (req, res) => {
	const token = req.token;
	const payload = req.tokenPayload;
	if (!token || !payload) {
		return res.status(401).json({ message: "Unauthorized" });
	}

	const expSeconds = payload.exp;
	const expiresAt = expSeconds ? new Date(expSeconds * 1000) : new Date(Date.now() + 24 * 60 * 60 * 1000);

	await TokenBlacklist.updateOne(
		{ token },
		{ $setOnInsert: { token, expiresAt } },
		{ upsert: true }
	);

	return res.status(200).json({ message: "Logged out" });
};

module.exports = { registerUser, loginUser, logoutUser };
