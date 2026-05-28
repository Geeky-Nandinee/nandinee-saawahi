const mongoose = require("mongoose");
const Task = require("../models/Task");

const createTask = async (req, res) => {
	const { title, completed } = req.body;

	if (!title || !title.trim()) {
		return res.status(400).json({ message: "Title is required" });
	}

	const task = await Task.create({
		title: title.trim(),
		completed: completed === true,
		userId: req.user.id,
	});

	return res.status(201).json(task);
};

const getTasks = async (req, res) => {
	const page = Math.max(parseInt(req.query.page || "1", 10), 1);
	const limit = Math.max(parseInt(req.query.limit || "10", 10), 1);
	const skip = (page - 1) * limit;

	const [tasks, total] = await Promise.all([
		Task.find({ userId: req.user.id }).sort({ createdAt: -1 }).skip(skip).limit(limit),
		Task.countDocuments({ userId: req.user.id }),
	]);

	return res.status(200).json({
		page,
		limit,
		total,
		items: tasks,
	});
};

const updateTask = async (req, res) => {
	const { id } = req.params;

	if (!mongoose.Types.ObjectId.isValid(id)) {
		return res.status(404).json({ message: "Task not found" });
	}

	const updates = {};
	if (typeof req.body.title !== "undefined") {
		if (!req.body.title || !req.body.title.trim()) {
			return res.status(400).json({ message: "Title cannot be empty" });
		}
		updates.title = req.body.title.trim();
	}

	if (typeof req.body.completed !== "undefined") {
		updates.completed = req.body.completed === true;
	}

	const task = await Task.findOneAndUpdate(
		{ _id: id, userId: req.user.id },
		updates,
		{ returnDocument: "after" }
	);

	if (!task) {
		return res.status(404).json({ message: "Task not found" });
	}

	return res.status(200).json(task);
};

const deleteTask = async (req, res) => {
	const { id } = req.params;

	if (!mongoose.Types.ObjectId.isValid(id)) {
		return res.status(404).json({ message: "Task not found" });
	}

	const task = await Task.findOneAndDelete({ _id: id, userId: req.user.id });

	if (!task) {
		return res.status(404).json({ message: "Task not found" });
	}

	return res.status(200).json({ message: "Task deleted" });
};

module.exports = { createTask, getTasks, updateTask, deleteTask };
