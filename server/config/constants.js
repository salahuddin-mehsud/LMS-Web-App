export const PORT = process.env.PORT || 5000;
export const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

export const USER_ROLES = {
    ADMIN: 'admin',
    TEACHER: 'teacher',
    STUDENT: 'student',
    PARENT: 'parent'
};

export const ATTENDANCE_STATUS = {
    PRESENT: 'present',
    ABSENT: 'absent',
    LATE: 'late',
    EXCUSED: 'excused'
};

export const GRADE_SCALE = {
    A_PLUS: 'A+',
    A: 'A',
    A_MINUS: 'A-',
    B_PLUS: 'B+',
    B: 'B',
    B_MINUS: 'B-',
    C_PLUS: 'C+',
    C: 'C',
    C_MINUS: 'C-',
    D: 'D',
    F: 'F'
};

export const SUBJECTS = [
    'Mathematics',
    'Science',
    'English',
    'Social Studies',
    'Computer Science',
    'Physics',
    'Chemistry',
    'Biology',
    'History',
    'Geography',
    'Art',
    'Music',
    'Physical Education'
];

export const CLASS_LEVELS = [
    'Pre-School',
    'Kindergarten',
    'Grade 1',
    'Grade 2',
    'Grade 3',
    'Grade 4',
    'Grade 5',
    'Grade 6',
    'Grade 7',
    'Grade 8',
    'Grade 9',
    'Grade 10',
    'Grade 11',
    'Grade 12'
];