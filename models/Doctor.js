const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    department: { type: String, required: true, default: 'علوم حاسب' },
    title: { type: String, enum: ['Professor', 'Doctor', 'TA'], default: 'Doctor' }
}, { timestamps: true });

module.exports = mongoose.model('Doctor', doctorSchema);