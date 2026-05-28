require("dotenv").config();
const app = require("./src/app");
const connectDb = require("./src/config/db");

const port = process.env.PORT || 3000;

connectDb()
	.then(() => {
		app.listen(port, () => {
			console.log(`Server running on port ${port}`);
		});
	})
	.catch((error) => {
		console.error("Database connection failed", error);
		process.exit(1);
	});
