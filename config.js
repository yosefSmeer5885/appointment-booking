const SCHEDULE_CONFIG = {
  workStart: "08:00",
  workEnd: "15:00",
  slotDurationMinutes: 20,
  breakStart: "11:00",
  breakEnd: "12:00",
  studentIdLength: 8,
  storageKey: "aqsa_defense_bookings_v1"
};

const COURSES = [
  {
    id: "MIS-231",
    code: "MIS 231",
    title: "برمجة صفحات الويب",
    lecturerIds: ["lec-ahmed", "lec-sara-m"]
  },
  {
    id: "MIS-232",
    code: "MIS 232",
    title: "قواعد البيانات",
    lecturerIds: ["lec-sara-m", "lec-mohammed"]
  },
  {
    id: "MIS-331",
    code: "MIS 331",
    title: "تحليل وتصميم النظم",
    lecturerIds: ["lec-ahmed", "lec-mohammed"]
  }
];

const LECTURERS = [
  {
    id: "lec-ahmed",
    name: "د. أحمد علي",
    role: "محاضر",
    availableDays: [
      { date: "2027-01-10", dayLabel: "الأحد", displayDate: "الأحد 10 يناير 2027" },
      { date: "2027-01-11", dayLabel: "الاثنين", displayDate: "الاثنين 11 يناير 2027" }
    ]
  },
  {
    id: "lec-sara-m",
    name: "د. سارة محمود",
    role: "محاضر",
    availableDays: [
      { date: "2027-01-10", dayLabel: "الأحد", displayDate: "الأحد 10 يناير 2027" },
      { date: "2027-01-12", dayLabel: "الثلاثاء", displayDate: "الثلاثاء 12 يناير 2027" }
    ]
  },
  {
    id: "lec-mohammed",
    name: "د. محمد حسن",
    role: "محاضر",
    availableDays: [
      { date: "2027-01-11", dayLabel: "الاثنين", displayDate: "الاثنين 11 يناير 2027" },
      { date: "2027-01-13", dayLabel: "الأربعاء", displayDate: "الأربعاء 13 يناير 2027" }
    ]
  }
];

const SEED_BOOKINGS = [
  {
    id: "seed-1",
    courseId: "MIS-231",
    lecturerId: "lec-ahmed",
    date: "2027-01-10",
    slotKey: "08:00-08:20",
    studentName: "محمود خالد",
    studentId: "20251011",
    studentEmail: "mahmoud@example.com",
    projectTitle: "نظام متابعة المهام",
    createdAt: "2026-12-20T09:00:00.000Z"
  },
  {
    id: "seed-2",
    courseId: "MIS-231",
    lecturerId: "lec-ahmed",
    date: "2027-01-10",
    slotKey: "09:20-09:40",
    studentName: "رنا يوسف",
    studentId: "20251022",
    studentEmail: "rana@example.com",
    projectTitle: "منصة حجز القاعات",
    createdAt: "2026-12-20T09:15:00.000Z"
  }
];