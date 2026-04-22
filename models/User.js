const mongoose = require('mongoose');
const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    universityId: { type: String, required: true, unique: true },
    role: { type: String, enum: ['student', 'doctor', 'advisor', 'admin'], required: true }
});
module.exports = mongoose.model('User', userSchema);