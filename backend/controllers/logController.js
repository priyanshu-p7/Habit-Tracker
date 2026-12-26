import HabitLog from "../models/HabitLog.js";
import Habit from "../models/Habit.js";

import { 
    todayKey,
    last90Days,
    lastNDays,
    calcStreak,

} from "../utils/dateHelpers.js";

export const markComplete = async (req, res) => {
    try {
        const { habitId, date } = req.body;
        const completedDate = date || todayKey();
        const habit = await Habit.findOne({ 
            _id: habitId, 
            userId: req.user._id 
        });
        if (!habit) return res.status(404).json({ message: "Habit not found" });
        
        const log = await HabitLog.findOneAndUpdate(
            { userId: req.user._id, habitId, completedDate: completedDate },
            {$setOnInsert: { userId: req.user._id, habitId, completedDate: completedDate }},
            { upsert: true, new: true }
        );
        res.status(201).json(log);

    }catch (err) {
        res.status(500).json({ message: "Error marking habit as completed", error: err });
    }   
};


export const unmarkComplete = async (req, res) => {
    try {
        const { habitId, date } = req.body;
        const uncompletedDate = date || todayKey();
        await HabitLog.findOneAndDelete({
            userId: req.user._id,
            habitId,
            completedDate: uncompletedDate,
        });
        res.json({ message: "Habit unmarked as completed" });
    }catch (err) {
        res.status(500).json({ message: "Error unmarking habit as completed", error: err });
    }
};


export const getToday = async (req, res) => {
    try {
        const logs = await HabitLog.find({
            userId: req.user._id,
            completedDate: todayKey(),
        });
        res.json(logs);
    }catch (err) {
        res.status(500).json({ message: "Error fetching today's logs", error: err });
    }
};

export const getRange = async (req, res) => {
    try {
        const { start, end } = req.query;
        const logs = await HabitLog.find({
            userId: req.user._id,
            completedDate: { $gte: start, $lte: end }
        });
        res.json(logs);
    }catch (err) {
        res.status(500).json({ message: "Error fetching logs for the specified range", error: err });
    }
};

export const getHeatmap = async (req, res) => {
    try {
        const days = last90Days();
        const logs = await HabitLog.find({
            userId: req.user._id,
            completedDate: { $gte: days[0], $lte: days[days.length - 1] },   
        });
        const counts = {};
        for(const d of days) counts[d] = 0;
        for(const l of logs)  counts[l.completedDate] = (counts[l.completedDate] || 0) + 1;
        const data = days.map((d) => ({ date: d, count: counts[d] || 0 }));
        res.json(data);
    }catch (err) {
        res.status(500).json({ message: "Error fetching heatmap data", error: err });
    }
};
        
export const getHabitStats = async (req, res) => {      
    try {
        const habit = await Habit.findOne({ _id: req.params.habitId, userId: req.user._id });
        if(!habit) return res.status(404).json({ message: "Habit not found" });

        const logs = await HabitLog.find({ 
            habitId: habit._id, 
            userId: req.user._id 
        }).sort({ completedDate: -1 });
        const dateKeys = logs.map((l) => l.completedDate);
        const { current, longest } = calcStreak(dateKeys);

        // completion rate since habit created
        const createdKey = habit.createdAt.toISOString().slice(0, 10);
        const today = todayKey();
        const start = new Date(createdKey);
        const end = new Date(today);
        const totalDays = Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24))) + 1; // inclusive of both start and end
        const completionRate = Math.round((dateKeys.length / totalDays) * 100);

        //monthly breakdown (last 6 months)
        const monthly = {};
        for ( const l of logs) {
            const m = l.completedDate.slice(0, 7); // YYYY-MM
            monthly[m] = (monthly[m] || 0) + 1;
        }

        res.json({ 
            habit,
            totalCompletions: logs.length,
            currentStreak: current,
            longestStreak: longest,
            completionRate,
            monthly
        });
    }catch (err) {
        res.status(500).json({ message: "Error fetching habit stats", error: err });
    }
};

export const getAllStats = async (req, res) => {
    try {
        const habits = await Habit.find({ 
            userId: req.user._id,
            isAchieved: false, 
        });
        const days = lastNDays(30);
        const logs = await HabitLog.find({
            userId: req.user._id,
            completedDate: { $gte: days[0], $lte: days[days.length - 1] },
        });
        const perHabit = habits.map((h) => {
            const hLogs = logs.filter((l) => l.habitId.toString() === h._id.toString());
            const keys = hLogs.map((l) => l.completedDate).sort().reverse();
            const { current, longest } = calcStreak(keys);
            return {
                habitId: h._id,
                name: h.name,
                icon: h.icon,
                color: h.color,
                category: h.category,
                completion30d: hLogs.length,
                currentStreak: current,
                longestStreak: longest,
            }   
        });
        res.json({ perHabit, days });
    }catch (err) {
        res.status(500).json({ message: "Error fetching all habits stats", error: err });
    }
};