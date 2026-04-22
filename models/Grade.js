const mongoose = require('mongoose');

const gradeSchema = new mongoose.Schema({
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    type: { type: String, required: true }, // خليناها String مفتوحة لأي اسم (كويز 1، مديترم، إلخ)
    grade: { type: Number, required: true },
    totalGrade: { type: Number, default: 100 }, // الدرجة العظمى
    date: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Grade', gradeSchema);