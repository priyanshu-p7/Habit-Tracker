import mongoose from "mongoose";

const CATEGORIES = [
    "Health",
    "Fitness",
    "Productivity",
    "Learning",
    "Mindfulness",
    "Social",
    "Hobbies",
    "Finance",
    "Creative",
    "Other",
];

const habitSchema = mongoose.Schema(
    {
        userId : { 
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        name:{ 
            type: String,
            required: true,
            trim: true,
        },
        description: {
            type: String,
            default: "",
            trim: true,
        },
        category: {
            type: String,
            enum: CATEGORIES,
            default: "Other",
        },
        frequency: {
            type: String,
            enum: ["daily", "weekly"],
            default: "daily",
            lowercase: true,
        },
        targetDays: {
            type: Number,
            default: 7,
            min:1,
            max:7
        },
        color: {
            type: String,
            default: "#000000",
        },
        icon:{ type: String, default: "🎯" },
        isAchieved: {
            type: Boolean,
            default: false,
        },
        order: {
            type: Number,
            default: 0,
        },
    },
        { timestamps: true}
 );
 
export const HABIT_CATEGORIES = CATEGORIES;
export default mongoose.model("Habit", habitSchema);
            
