const mongoose = require('mongoose');

const scheduleSchema = new mongoose.Schema({
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    day: { type: String, enum: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'], required: true },
    time: { type: String, required: true }, // مثال: 08:00 AM - 10:00 AM
    room: { type: String, default: 'قاعة 101' }
});

module.exports = mongoose.model('Schedule', scheduleSchema);