const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

// الاتصال بقاعدة البيانات
mongoose.connect('mongodb://127.0.0.1:27017/university_lms')
    .then(async () => {
        console.log('✅ تم الاتصال بقاعدة البيانات');
        await seedDatabase();
    })
    .catch(err => console.error('❌ خطأ:', err));

async function seedDatabase() {
    try {
        // مسح البيانات القديمة
        console.log('🗑️ جاري مسح البيانات القديمة...');
        await mongoose.connection.db.dropDatabase();
        console.log('✅ تم مسح قاعدة البيانات');

        const hashedPassword = await bcrypt.hash('123456', 10);

        // ========== 1. إنشاء المستخدمين ==========
        console.log('👥 جاري إنشاء المستخدمين...');

        const users = await mongoose.connection.collection('users').insertMany([
            { name: 'أحمد الطالب', email: 'ahmed@student.com', password: hashedPassword, universityId: '2024001', role: 'student', createdAt: new Date() },
            { name: 'سارة الطالب', email: 'sara@student.com', password: hashedPassword, universityId: '2024002', role: 'student', createdAt: new Date() },
            { name: 'محمد الطالب', email: 'mohamed@student.com', password: hashedPassword, universityId: '2024003', role: 'student', createdAt: new Date() },
            { name: 'د. خالد', email: 'khaled@doctor.com', password: hashedPassword, universityId: 'DOC001', role: 'doctor', createdAt: new Date() },
            { name: 'د. نورة', email: 'noura@doctor.com', password: hashedPassword, universityId: 'DOC002', role: 'doctor', createdAt: new Date() },
            { name: 'أ. محمود', email: 'advisor@test.com', password: hashedPassword, universityId: 'ADV001', role: 'advisor', createdAt: new Date() },
            { name: 'مدير النظام', email: 'admin@test.com', password: hashedPassword, universityId: 'ADMIN001', role: 'admin', createdAt: new Date() }
        ]);

        console.log(`✅ تم إنشاء ${users.insertedCount} مستخدم`);

        // حفظ IDs
        const ahmedId = users.insertedIds[0];
        const saraId = users.insertedIds[1];
        const mohamedId = users.insertedIds[2];
        const khaledId = users.insertedIds[3];
        const nouraId = users.insertedIds[4];

        // ========== 2. إنشاء بيانات الطلاب الإضافية ==========
        console.log('📝 جاري إنشاء بيانات الطلاب...');
        
        await mongoose.connection.collection('students').insertMany([
            { userId: ahmedId, department: 'علوم حاسب', level: 3, semester: 'الفصل الأول 2024', gpa: 3.75, createdAt: new Date() },
            { userId: saraId, department: 'علوم حاسب', level: 2, semester: 'الفصل الأول 2024', gpa: 3.90, createdAt: new Date() },
            { userId: mohamedId, department: 'نظم معلومات', level: 1, semester: 'الفصل الأول 2024', gpa: 3.20, createdAt: new Date() }
        ]);

        // ========== 3. إنشاء المواد الدراسية ==========
        console.log('📚 جاري إنشاء المواد...');

        const courses = await mongoose.connection.collection('courses').insertMany([
            { title: 'قواعد بيانات', code: 'DB101', doctorId: khaledId, createdAt: new Date() },
            { title: 'برمجة ويب', code: 'WEB201', doctorId: khaledId, createdAt: new Date() },
            { title: 'هياكل بيانات', code: 'DS102', doctorId: nouraId, createdAt: new Date() },
            { title: 'ذكاء اصطناعي', code: 'AI301', doctorId: nouraId, createdAt: new Date() },
            { title: 'أمن معلومات', code: 'SEC401', doctorId: khaledId, createdAt: new Date() },
            { title: 'هندسة برمجيات', code: 'SE202', doctorId: nouraId, createdAt: new Date() }
        ]);

        console.log(`✅ تم إنشاء ${courses.insertedCount} مادة`);

        const dbId = courses.insertedIds[0];
        const webId = courses.insertedIds[1];
        const dsId = courses.insertedIds[2];
        const aiId = courses.insertedIds[3];
        const secId = courses.insertedIds[4];
        const seId = courses.insertedIds[5];

        // ========== 4. تسجيل الطلاب في المواد ==========
        console.log('📝 جاري تسجيل الطلاب...');

        await mongoose.connection.collection('enrollments').insertMany([
            { studentId: ahmedId, courseId: dbId, semester: 'الفصل الأول 2024', createdAt: new Date() },
            { studentId: ahmedId, courseId: webId, semester: 'الفصل الأول 2024', createdAt: new Date() },
            { studentId: ahmedId, courseId: dsId, semester: 'الفصل الأول 2024', createdAt: new Date() },
            { studentId: ahmedId, courseId: aiId, semester: 'الفصل الأول 2024', createdAt: new Date() },
            { studentId: saraId, courseId: dbId, semester: 'الفصل الأول 2024', createdAt: new Date() },
            { studentId: saraId, courseId: webId, semester: 'الفصل الأول 2024', createdAt: new Date() },
            { studentId: saraId, courseId: seId, semester: 'الفصل الأول 2024', createdAt: new Date() },
            { studentId: mohamedId, courseId: dsId, semester: 'الفصل الأول 2024', createdAt: new Date() },
            { studentId: mohamedId, courseId: aiId, semester: 'الفصل الأول 2024', createdAt: new Date() }
        ]);

        // ========== 5. إنشاء الدرجات ==========
        console.log('📊 جاري إنشاء الدرجات...');

        await mongoose.connection.collection('grades').insertMany([
            // درجات أحمد
            { studentId: ahmedId, courseId: dbId, type: 'Quiz 1', grade: 85, totalGrade: 100, date: new Date('2024-10-01') },
            { studentId: ahmedId, courseId: dbId, type: 'Midterm', grade: 78, totalGrade: 100, date: new Date('2024-11-01') },
            { studentId: ahmedId, courseId: webId, type: 'Quiz 1', grade: 92, totalGrade: 100, date: new Date('2024-10-05') },
            { studentId: ahmedId, courseId: webId, type: 'Assignment', grade: 88, totalGrade: 100, date: new Date('2024-10-20') },
            { studentId: ahmedId, courseId: dsId, type: 'Quiz 1', grade: 75, totalGrade: 100, date: new Date('2024-10-03') },
            { studentId: ahmedId, courseId: aiId, type: 'Midterm', grade: 90, totalGrade: 100, date: new Date('2024-11-10') },
            // درجات سارة
            { studentId: saraId, courseId: dbId, type: 'Quiz 1', grade: 95, totalGrade: 100, date: new Date('2024-10-01') },
            { studentId: saraId, courseId: dbId, type: 'Midterm', grade: 88, totalGrade: 100, date: new Date('2024-11-01') },
            { studentId: saraId, courseId: webId, type: 'Quiz 1', grade: 98, totalGrade: 100, date: new Date('2024-10-05') },
            { studentId: saraId, courseId: seId, type: 'Assignment', grade: 92, totalGrade: 100, date: new Date('2024-10-15') }
        ]);

        // ========== 6. إنشاء سجل الحضور ==========
        console.log('✅ جاري إنشاء سجل الحضور...');

        await mongoose.connection.collection('attendances').insertMany([
            { studentId: ahmedId, courseId: dbId, status: 'Present', date: new Date('2024-10-07') },
            { studentId: ahmedId, courseId: dbId, status: 'Present', date: new Date('2024-10-14') },
            { studentId: ahmedId, courseId: dbId, status: 'Absent', date: new Date('2024-10-21') },
            { studentId: ahmedId, courseId: dbId, status: 'Present', date: new Date('2024-10-28') },
            { studentId: ahmedId, courseId: webId, status: 'Present', date: new Date('2024-10-08') },
            { studentId: ahmedId, courseId: webId, status: 'Present', date: new Date('2024-10-15') },
            { studentId: ahmedId, courseId: webId, status: 'Present', date: new Date('2024-10-22') },
            { studentId: saraId, courseId: dbId, status: 'Present', date: new Date('2024-10-07') },
            { studentId: saraId, courseId: dbId, status: 'Present', date: new Date('2024-10-14') },
            { studentId: saraId, courseId: dbId, status: 'Present', date: new Date('2024-10-21') }
        ]);

        // ========== 7. إنشاء سجل الغياب التفصيلي ==========
        console.log('📊 جاري إنشاء الغياب التفصيلي...');

        await mongoose.connection.collection('absences').insertMany([
            { studentId: ahmedId, courseId: dbId, lectureAbsences: 2, sectionAbsences: 1, semester: 'الفصل الأول 2024' },
            { studentId: ahmedId, courseId: webId, lectureAbsences: 0, sectionAbsences: 1, semester: 'الفصل الأول 2024' },
            { studentId: ahmedId, courseId: dsId, lectureAbsences: 3, sectionAbsences: 2, semester: 'الفصل الأول 2024' },
            { studentId: saraId, courseId: dbId, lectureAbsences: 0, sectionAbsences: 0, semester: 'الفصل الأول 2024' },
            { studentId: saraId, courseId: webId, lectureAbsences: 1, sectionAbsences: 0, semester: 'الفصل الأول 2024' }
        ]);

        // ========== 8. إنشاء الجداول الدراسية ==========
        console.log('📅 جاري إنشاء الجداول...');

        await mongoose.connection.collection('schedules').insertMany([
            { studentId: ahmedId, courseId: dbId, day: 'الأحد', time: '09:00 - 11:00', room: 'قاعة 101' },
            { studentId: ahmedId, courseId: webId, day: 'الاثنين', time: '11:00 - 13:00', room: 'معمل 2' },
            { studentId: ahmedId, courseId: dsId, day: 'الثلاثاء', time: '09:00 - 11:00', room: 'قاعة 102' },
            { studentId: ahmedId, courseId: aiId, day: 'الأربعاء', time: '13:00 - 15:00', room: 'قاعة 201' },
            { studentId: saraId, courseId: dbId, day: 'الأحد', time: '09:00 - 11:00', room: 'قاعة 101' },
            { studentId: saraId, courseId: webId, day: 'الاثنين', time: '11:00 - 13:00', room: 'معمل 2' }
        ]);

        // ========== 9. المواد المتاحة للتسجيل ==========
        console.log('📚 جاري إنشاء المواد المتاحة...');

        await mongoose.connection.collection('availablecourses').insertMany([
            { courseId: dbId, department: 'علوم حاسب', level: 3, semester: 'الفصل الأول 2024', capacity: 50, enrolledCount: 2 },
            { courseId: webId, department: 'علوم حاسب', level: 3, semester: 'الفصل الأول 2024', capacity: 50, enrolledCount: 2 },
            { courseId: dsId, department: 'علوم حاسب', level: 2, semester: 'الفصل الأول 2024', capacity: 50, enrolledCount: 2 },
            { courseId: aiId, department: 'علوم حاسب', level: 3, semester: 'الفصل الأول 2024', capacity: 50, enrolledCount: 1 },
            { courseId: secId, department: 'علوم حاسب', level: 4, semester: 'الفصل الأول 2024', capacity: 50, enrolledCount: 0 },
            { courseId: seId, department: 'علوم حاسب', level: 3, semester: 'الفصل الأول 2024', capacity: 50, enrolledCount: 1 }
        ]);

        // ========== 10. المحاضرات المسجلة ==========
        console.log('📁 جاري إنشاء المحاضرات...');

        await mongoose.connection.collection('materials').insertMany([
            { courseId: dbId, title: 'مقدمة في قواعد البيانات', link: 'https://example.com/db-lecture-1', date: new Date('2024-10-01') },
            { courseId: dbId, title: 'SQL الأساسيات', link: 'https://example.com/db-lecture-2', date: new Date('2024-10-08') },
            { courseId: webId, title: 'مقدمة في HTML/CSS', link: 'https://example.com/web-lecture-1', date: new Date('2024-10-02') },
            { courseId: webId, title: 'JavaScript الأساسيات', link: 'https://example.com/web-lecture-2', date: new Date('2024-10-09') },
            { courseId: dsId, title: 'مقدمة في الخوارزميات', link: 'https://example.com/ds-lecture-1', date: new Date('2024-10-03') }
        ]);

        // ========== 11. بيانات الدكاترة الإضافية ==========
        console.log('👨‍🏫 جاري إنشاء بيانات الدكاترة...');

        await mongoose.connection.collection('doctors').insertMany([
            { userId: khaledId, department: 'علوم حاسب', title: 'Professor', createdAt: new Date() },
            { userId: nouraId, department: 'علوم حاسب', title: 'Doctor', createdAt: new Date() }
        ]);

        // ========== عرض الملخص ==========
        console.log('\n========================================');
        console.log('🎉 تم ملء قاعدة البيانات بنجاح!');
        console.log('========================================');
        console.log('📊 ملخص البيانات:');
        console.log(`   👥 المستخدمين: ${users.insertedCount}`);
        console.log(`   📚 المواد: ${courses.insertedCount}`);
        console.log(`   📝 التسجيلات: 9`);
        console.log(`   📊 الدرجات: 10`);
        console.log(`   ✅ الحضور: 10`);
        console.log(`   📊 الغياب التفصيلي: 5`);
        console.log(`   📅 الجداول: 6`);
        console.log(`   📚 المواد المتاحة: 6`);
        console.log(`   📁 المحاضرات: 5`);
        console.log('========================================');
        console.log('\n🔑 حسابات جاهزة للتجربة:');
        console.log('----------------------------------------');
        console.log('👨‍🎓 طالب:     ahmed@student.com / 123456');
        console.log('👨‍🎓 طالب:     sara@student.com / 123456');
        console.log('👨‍🏫 دكتور:    khaled@doctor.com / 123456');
        console.log('👨‍🏫 دكتور:    noura@doctor.com / 123456');
        console.log('🎓 مرشد:      advisor@test.com / 123456');
        console.log('👑 أدمن:      admin@test.com / 123456');
        console.log('========================================');

        process.exit(0);
    } catch (error) {
        console.error('❌ خطأ:', error);
        process.exit(1);
    }
}