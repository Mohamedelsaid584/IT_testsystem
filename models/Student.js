const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    department: { type: String, default: 'عام' },
    level: { type: Number, default: 1 },
    semester: { type: String, default: 'الفصل الأول' },
    gpa: { type: Number, default: 0.0 }
}, { timestamps: true });

module.exports = mongoose.model('Student', studentSchema);