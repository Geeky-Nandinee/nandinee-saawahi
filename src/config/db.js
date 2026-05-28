const mongoose = require("mongoose");

const connectDb = async () => {
	const uri = process.env.MONGODB_URI;
	if (!uri) {
		throw new Error("MONGODB_URI is missing");
	}
	await mongoose.connect(uri);
};

module.exports = connectDb;
