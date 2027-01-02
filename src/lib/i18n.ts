export type Lang = "en" | "ur";

// Key English text hai. Urdu mein na ho to English hi dikhta hai.
const ur: Record<string, string> = {
  // Tabs
  Home: "ہوم",
  Learning: "پڑھائی",
  Downloads: "ڈاؤن لوڈز",
  Profile: "پروفائل",

  // Home
  "Welcome back 👋": "خوش آمدید 👋",
  Hello: "ہیلو",
  "Search courses, topics...": "کورسز، موضوعات تلاش کریں...",
  All: "سب",
  "LEARN ANYTIME, ANYWHERE": "کسی بھی وقت، کہیں بھی سیکھیں",
  "Continue Learning": "پڑھائی جاری رکھیں",
  courses: "کورسز",
  "Explore Courses": "کورسز دیکھیں",
  "My Courses": "میرے کورسز",
  "See All": "سب دیکھیں",
  "Recommended for You": "آپ کے لیے تجویز کردہ",
  "You are not enrolled in any course yet.": "آپ ابھی کسی کورس میں داخل نہیں ہیں۔",
  "No courses available yet.": "ابھی کوئی کورس نہیں ہے۔",
  "No course found.": "کوئی کورس نہیں ملا۔",

  // Course card
  Lessons: "سبق",
  lessons: "سبق",
  Completed: "مکمل",
  "Continue ›": "جاری رکھیں ›",
  "Continue": "جاری رکھیں",

  // Learning
  "My Learning": "میری پڑھائی",
  "Track your progress and keep learning": "اپنی پیش رفت دیکھیں اور سیکھتے رہیں",
  "Learning Time": "پڑھائی کا وقت",
  Enrolled: "داخلہ",
  "XP Points": "XP پوائنٹس",
  "Intern Student": "انٹرن طالب علم",
  "In Progress": "جاری",
  Saved: "محفوظ",
  "You have no saved courses.": "آپ کا کوئی کورس محفوظ نہیں ہے۔",
  "No course completed yet.": "ابھی کوئی کورس مکمل نہیں ہوا۔",
  "No course in progress right now.": "ابھی کوئی کورس جاری نہیں ہے۔",
  by: "از",
  of: "از",

  // Downloads
  "These courses are saved on your phone and open without internet.":
    "یہ کورسز فون پر محفوظ ہیں اور انٹرنیٹ کے بغیر بھی کھلتے ہیں۔",
  "No course has been downloaded yet.": "ابھی کوئی کورس ڈاؤن لوڈ نہیں ہوا۔",
  'Tap "Download for Offline" on any course screen.': "کسی کورس کی اسکرین پر \"آف لائن ڈاؤن لوڈ\" دبائیں۔",
  "Remove download?": "ڈاؤن لوڈ ہٹائیں؟",
  Cancel: "منسوخ",
  Remove: "ہٹائیں",

  // Profile
  "Manage your account and preferences": "اپنا اکاؤنٹ اور ترجیحات منظم کریں",
  "My Profile": "میری پروفائل",
  "Enter your name": "اپنا نام لکھیں",
  Save: "محفوظ کریں",
  "Edit Profile": "پروفائل میں ترمیم",
  Student: "طالب علم",
  "courses enrolled": "داخلہ شدہ کورسز",
  Settings: "ترتیبات",
  "Notifications, language & more": "نوٹیفکیشن، زبان اور مزید",
  Notifications: "نوٹیفکیشنز",
  "Manage alerts & reminders": "الرٹس اور یاددہانیاں",
  "Privacy & Security": "رازداری اور سیکیورٹی",
  "Password and account security": "پاس ورڈ اور اکاؤنٹ کی سیکیورٹی",
  "Help & Support": "مدد اور سپورٹ",
  "FAQs and contact support": "سوالات اور رابطہ",
  "About LearnHub": "LearnHub کے بارے میں",
  "Version": "ورژن",
  Logout: "لاگ آؤٹ",
  "Not available yet": "ابھی دستیاب نہیں",
  "is coming soon.": "جلد آ رہا ہے۔",
  Problem: "مسئلہ",
  "Could not save.": "محفوظ نہیں ہو سکا۔",
  "Could not change the photo.": "تصویر تبدیل نہیں ہو سکی۔",

  // Settings
  "Dark mode": "ڈارک موڈ",
  "Easy on the eyes at night": "رات کو آنکھوں کے لیے آرام دہ",
  Appearance: "ظاہری شکل",
  Language: "زبان",
  "Changes apply instantly.": "تبدیلیاں فوراً لاگو ہوں گی۔",

  // Course detail
  "Course Detail": "کورس کی تفصیل",
  "Search lessons, topics...": "سبق، موضوعات تلاش کریں...",
  "This course was not found.": "یہ کورس نہیں ملا۔",
  "Your Progress": "آپ کی پیش رفت",
  "completed": "مکمل",
  "Keep it up!": "زبردست، جاری رکھیں!",
  "lessons left": "سبق باقی ہیں",
  "Course complete! 🎉": "کورس مکمل! 🎉",
  "This course has no lessons yet.": "اس کورس میں ابھی کوئی سبق نہیں ہے۔",
  min: "منٹ",
  "✓ Completed": "✓ مکمل",
  "Enroll Now": "داخلہ لیں",
  "Course Completed ✓": "کورس مکمل ✓",
  "Complete Lesson": "سبق مکمل کریں",
  "Downloaded (tap to remove)": "ڈاؤن لوڈ ہو گیا (ہٹانے کے لیے دبائیں)",
  "Download for Offline": "آف لائن ڈاؤن لوڈ",

  // Login
  "Welcome Back": "خوش آمدید",
  "Create Account": "اکاؤنٹ بنائیں",
  "Login to continue your learning journey.": "اپنا سفر جاری رکھنے کے لیے لاگ ان کریں۔",
  "Create your account.": "اپنا اکاؤنٹ بنائیں۔",
  "Email Address": "ای میل",
  "Enter your email": "اپنی ای میل لکھیں",
  Password: "پاس ورڈ",
  "Enter your password": "اپنا پاس ورڈ لکھیں",
  "Remember me": "مجھے یاد رکھیں",
  "Forgot Password?": "پاس ورڈ بھول گئے؟",
  Login: "لاگ ان",
  "Sign Up": "سائن اپ",
  "or continue with": "یا اس کے ساتھ جاری رکھیں",
  "Don't have an account? ": "اکاؤنٹ نہیں ہے؟ ",
  "Already have an account? ": "پہلے سے اکاؤنٹ ہے؟ ",
  "Please enter your email and password.": "اپنی ای میل اور پاس ورڈ دونوں لکھیں۔",
  "Email or password is incorrect.": "ای میل یا پاس ورڈ غلط ہے۔",
  "Google sign-in could not start.": "گوگل سائن اِن شروع نہیں ہو سکا۔",
  "This email is already registered.": "یہ ای میل پہلے سے رجسٹرڈ ہے۔",
  "Something went wrong. Please try again.": "کچھ مسئلہ ہوا۔ دوبارہ کوشش کریں۔",
  "Something went wrong.": "کچھ غلط ہوا۔",
};

export function translate(lang: Lang, key: string): string {
  return lang === "ur" ? (ur[key] ?? key) : key;
}
