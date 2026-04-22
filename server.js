const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'Public')));
app.use(express.static(path.join(__dirname, 'views')));

// Routes
const authRoutes = require('./routes/authRoutes');
const courseRoutes = require('./routes/courseRoutes');
const doctorRoutes = require('./routes/doctorRoutes');
const studentRoutes = require('./routes/studentRoutes');
const advisorRoutes = require('./routes/advisorRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/doctor', doctorRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/advisor', advisorRoutes);

// صفحة login
app.get('/login.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'login.html'));
});

app.get('/register.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'register.html'));
});

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'login.html'));
});

const MONGO_URI = 'mongodb://127.0.0.1:27017/university_lms';
const PORT = 5000;

mongoose.connect(MONGO_URI)
    .then(() => {
        console.log('✅ تم الاتصال بقاعدة البيانات');
        app.listen(PORT, () => {
            console.log(`🚀 السيرفر شغال على: http://localhost:${PORT}`);
            console.log(`📋 افتح: http://localhost:${PORT}/login.html`);
        });
    })
    .catch(err => {
        console.error('❌ خطأ في الاتصال:', err.message);
    });