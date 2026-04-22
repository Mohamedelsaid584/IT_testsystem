const mongoose = require('mongoose');

const materialSchema = new mongoose.Schema({
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    title: { type: String, required: true }, // عنوان المحاضرة (مثلاً: Lecture 1)
    link: { type: String, required: true },  // رابط المحاضرة (Drive أو YouTube)
    date: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Material', materialSchema);