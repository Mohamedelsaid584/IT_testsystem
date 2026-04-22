const express = require('express');
const router = express.Router();
const Enrollment = require('../models/Enrollment');
const AvailableCourse = require('../models/AvailableCourse');
const Course = require('../models/Course');
const Student = require('../models/Student');

// ========== 1. جلب المواد المسجل فيها الطالب ==========
router.get('/:studentId/courses', async (req, res) => {
    try {
        const enrollments = await Enrollment.find({ studentId: req.params.studentId }).populate('courseId');
        const courses = enrollments.map(e => e.courseId);
        res.json({ success: true, courses });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// ========== 2. جلب المواد المتاحة للتسجيل (حسب قسم الطالب وسنته) ==========
router.get('/:studentId/available-courses', async (req, res) => {
    try {
        const student = await Student.findOne({ userId: req.params.studentId });
        if (!student) {
            return res.json({ success: false, message: 'بيانات الطالب غير مكتملة' });
        }
        
        const available = await AvailableCourse.find({ 
            department: student.department, 
            level: student.level 
        }).populate('courseId');
        
        // جلب المواد المسجل فيها بالفعل
        const enrolled = await Enrollment.find({ studentId: req.params.studentId });
        const enrolledCourseIds = enrolled.map(e => e.courseId.toString());
        
        // فلترة المواد غير المسجل فيها
        const notEnrolled = available.filter(a => !enrolledCourseIds.includes(a.courseId._id.toString()));
        
        res.json({ success: true, courses: notEnrolled.map(a => a.courseId) });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// ========== 3. تسجيل مادة جديدة ==========
router.post('/enroll', async (req, res) => {
    try {
        const { studentId, courseId, semester } = req.body;
        
        // التأكد إن الطالب مش مسجل قبل كده
        const existing = await Enrollment.findOne({ studentId, courseId });
        if (existing) {
            return res.json({ success: false, message: 'أنت مسجل بالفعل في هذه المادة' });
        }
        
        await Enrollment.create({ studentId, courseId, semester });
        res.json({ success: true, message: 'تم التسجيل بنجاح' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// ========== 4. حذف تسجيل مادة ==========
router.delete('/drop-course', async (req, res) => {
    try {
        const { studentId, courseId } = req.body;
        await Enrollment.findOneAndDelete({ studentId, courseId });
        res.json({ success: true, message: 'تم حذف المادة' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;