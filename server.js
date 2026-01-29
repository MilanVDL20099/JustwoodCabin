const express = require('express');
const mongoose = require('mongoose');
const cookieParser = require('cookie-parser');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(cookieParser());
app.use(express.static('public'));

// 1. Connect to MongoDB using the Render environment variable
mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log("Successfully connected to the Wood Shed (MongoDB)"))
    .catch(err => console.error("Could not connect to MongoDB", err));

// 2. Define the "Log" shape (Schema)
const logSchema = new mongoose.Schema({
    timestamp: { type: Date, default: Date.now },
    woodyId: String,
    ip: String,
    path: String,
    userAgent: String
});

const Log = mongoose.model('Log', logSchema);

// 3. Updated Logger Middleware
app.use(async (req, res, next) => {
    // Skip logging for internal files like CSS/Images if you want
    if (req.path.includes('.')) return next();

    try {
        const newLog = new Log({
            woodyId: req.cookies.woodyId || "NEW_VISITOR",
            ip: req.headers['x-forwarded-for'] || req.ip || "127.0.0.1",
            path: req.path,
            userAgent: req.get('User-Agent')
        });
        await newLog.save(); // This sends the data to the cloud!
        console.log("Log saved to Cloud!");
    } catch (err) {
        console.error("Error saving log:", err);
    }
    next();
});

app.listen(PORT, () => console.log(`Cabin active on port ${PORT}`));