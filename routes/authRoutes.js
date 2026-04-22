const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const User = require('../models/User');
const Grade = require('../models/Grade');
const Attendance = require('../models/Attendance');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Schedule = require('../models/Schedule');
const Material = require('../models/Material');
const Student = require('../models/Student');
const Absence = require('../models/Absence');

// ========== تسجيل الدخول ==========
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        console.log('محاولة تسجيل دخول:', email);

        // البحث عن المستخدم
        const user = await User.findOne({ email });
        if (!user) {
            return res.json({ success: false, message: 'البريد الإلكتروني غير موجود' });
        }

        // التحقق من كلمة المرور
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.json({ success: false, message: 'كلمة المرور غير صحيحة' });
        }

        console.log('تم تسجيل الدخول بنجاح:', user.role);

        // تجهيز الرد حسب الدور
        const responseData = {
            success: true,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                universityId: user.universityId
            }
        };

        // جلب بيانات إضافية حسب الدور
        if (user.role === 'student') {
            const courses = await Enrollment.find({ studentId: user._id }).populate('courseId');
            const grades = await Grade.find({ studentId: user._id }).populate('courseId');
            const attendance = await Attendance.find({ studentId: user._id }).populate('courseId');
            
            responseData.courses = courses || [];
            responseData.grades = grades || [];
            responseData.attendance = attendance || [];
        } 
        else if (user.role === 'doctor') {
            const teachingCourses = await Course.find({ doctorId: user._id });
            responseData.teachingCourses = teachingCourses || [];
        }

        res.json(responseData);

    } catch (error) {
        console.error('خطأ في login:', error);
        res.status(500).json({ success: false, message: 'خطأ في السيرفر: ' + error.message });
    }
});

// ========== جلب جميع المستخدمين ==========
router.get('/students', async (req, res) => {
    try {
        const users = await User.find({}).select('-password');
        res.json({ success: true, students: users });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// ========== جلب جدول الطالب ==========
router.get('/student-schedule/:studentId', async (req, res) => {
    try {
        const schedule = await Schedule.find({ studentId: req.params.studentId }).populate('courseId');
        res.json(schedule || []);
    } catch (error) {
        res.json([]);
    }
});

// ========== جلب طلاب مادة معينة ==========
router.get('/course-students/:courseId', async (req, res) => {
    try {
        const students = await Enrollment.find({ courseId: req.params.courseId }).populate('studentId');
        res.json(students || []);
    } catch (error) {
        res.json([]);
    }
});

// ========== إضافة درجة ==========
router.post('/add-custom-grade', async (req, res) => {
    try {
        const { studentId, courseId, type, grade, totalGrade } = req.body;
        await Grade.create({
            studentId,
            courseId,
            type: type || 'تقييم',
            grade: grade || 0,
            totalGrade: totalGrade || 100,
            date: new Date()
        });
        res.json({ success: true, message: 'تم إضافة الدرجة' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// ========== تسجيل الحضور ==========
router.post('/submit-attendance', async (req, res) => {
    try {
        const { courseId, attendanceData } = req.body;
        const records = attendanceData.map(r => ({ ...r, courseId, date: new Date() }));
        await Attendance.insertMany(records);
        res.json({ success: true, message: 'تم تسجيل الحضور' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// ========== إضافة محاضرة ==========
router.post('/add-material', async (req, res) => {
    try {
        await Material.create(req.body);
        res.json({ success: true, message: 'تم إضافة المحاضرة' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// ========== البحث عن طالب ==========
router.get('/search-student/:universityId', async (req, res) => {
    try {
        const user = await User.findOne({ universityId: req.params.universityId, role: 'student' });
        if (!user) {
            return res.json({ success: false, message: 'الطالب غير موجود' });
        }

        const studentInfo = await Student.findOne({ userId: user._id });
        const grades = await Grade.find({ studentId: user._id }).populate('courseId');
        const attendance = await Attendance.find({ studentId: user._id }).populate('courseId');
        const absence = await Absence.find({ studentId: user._id }).populate('courseId');
        const schedule = await Schedule.find({ studentId: user._id }).populate('courseId');
        const enrollments = await Enrollment.find({ studentId: user._id }).populate('courseId');

        res.json({
            success: true,
            user: user.toObject(),
            studentInfo: studentInfo || {},
            grades: grades || [],
            attendance: attendance || [],
            absence: absence || [],
            schedule: schedule || [],
            enrollments: enrollments || []
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// ========== تحديث شامل للطالب ==========
router.post('/advisor/update-student-full', async (req, res) => {
    try {
        const { updatedGrades, updatedAttendance } = req.body;
        if (updatedGrades) {
            for (const g of updatedGrades) {
                await Grade.findByIdAndUpdate(g.id, { grade: g.grade, type: g.type });
            }
        }
        if (updatedAttendance?.deleteId) {
            await Attendance.findByIdAndDelete(updatedAttendance.deleteId);
        }
        res.json({ success: true, message: 'تم تحديث الطالب' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// ========== تحديث الجدول ==========
router.post('/advisor/update-schedule', async (req, res) => {
    try {
        const { studentId, courseId, ...updateData } = req.body;
        await Schedule.findOneAndUpdate({ studentId, courseId }, updateData, { upsert: true });
        res.json({ success: true, message: 'تم تحديث الجدول' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// ========== إضافة مستخدم ==========
router.post('/add-user', async (req, res) => {
    try {
        req.body.password = await bcrypt.hash(req.body.password, 10);
        await User.create(req.body);
        res.json({ success: true, message: 'تم إضافة المستخدم' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// ========== محاضرات المادة ==========
router.get('/course-materials/:courseId', async (req, res) => {
    try {
        const materials = await Material.find({ courseId: req.params.courseId });
        res.json(materials || []);
    } catch (error) {
        res.json([]);
    }
});

// ========== تحديث مستخدم ==========
router.put('/update-user/:userId', async (req, res) => {
    try {
        const { name, email, universityId, role } = req.body;
        await User.findByIdAndUpdate(req.params.userId, { name, email, universityId, role });
        res.json({ success: true, message: 'تم تحديث المستخدم' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// ========== حذف مستخدم ==========
router.delete('/delete-user/:userId', async (req, res) => {
    try {
        await User.findByIdAndDelete(req.params.userId);
        res.json({ success: true, message: 'تم حذف المستخدم' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;