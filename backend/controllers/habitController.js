import Habit from "../models/Habit.js";
import HabitLog from "../models/HabitLog.js";

export const getHabits = async (req, res) => {
    try {
        const { includeArchived } = req.query;
        const filter = { userId: req.user._id };
        if (!includeArchived || includeArchived === "false") {
            filter.isAchieved = false;
        }
        const habits = await Habit.find(filter).sort({ order: 1 });
        res.status(200).json(habits);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const createHabit = async (req, res) => {
    try{
        const{
            name,
            description,
            category,
            frequency,
            targetDays,
            color,
            icon,
        }=req.body;
        if(!name){
            return res.status(400).json({ message: "Habit name is required" });
        }
        const count = await Habit.countDocuments({ userId: req.user._id });
        const newHabit = await Habit.create({
            userId: req.user._id,
            name,
            description,
            category,
            frequency,
            targetDays,
            color,
            icon,
            order: count,
        });
        res.status(201).json(newHabit);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateHabit = async (req, res) => {
    try {
        const habit = await Habit.findOne({
             _id: req.params.id, 
            userId: req.user._id,
        });
        if(!habit){
            return res.status(404).json({ message: "Habit not found" });
        }
        const fields = [
            "name",
            "description",
            "category",
            "frequency",
            "targetDays",
            "color",
            "icon",
            "order",
        ];
        for(const f of fields){
            if(req.body[f] !== undefined){
                habit[f] = req.body[f];
            }
        }
        await habit.save();
        res.status(200).json(habit);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteHabit = async (req, res) => {
    try {
        const habit = await Habit.findOneAndDelete({
            _id: req.params.id,
            userId: req.user._id,
        });
        if (!habit) {
            return res.status(404).json({ message: "Habit not found" });
        }
        await HabitLog.deleteMany({ habitId: habit._id, userId: req.user._id });
        res.status(200).json({ message: "Habit deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const archiveHabit = async (req, res) => {
    try {
        const habit = await Habit.findOne({
            _id: req.params.id,
            userId: req.user._id,
        });
        if (!habit) {
            return res.status(404).json({ message: "Habit not found" });
        }
        habit.isAchieved = !habit.isAchieved;
        await habit.save();
        res.status(200).json({ message: "Habit archived successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


export const reorderHabits = async (req, res) => {
    try {
        const { order } = req.body;
        if (!Array.isArray(order)) {
            return res.status(400).json({ message: "Order must be an array" });
        }
        await Promise.all(
            order.map(async (id, idx) => {
                await Habit.findOneAndUpdate(
                    { _id: id, userId: req.user._id },
                    { $set: { order: idx } }
                );
            })
        );
        res.status(200).json({ message: "Habits reordered successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
