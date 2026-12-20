🏋️ TITANFIT GYM v2.0 — Full-Stack Gym Management & Member SaaS Platform (MERN + PWA)
TitanFit Gym v2.0 is a cloud-deployed, full-stack MERN web application and installable Progressive Web App (PWA) engineered as a B2B SaaS platform for modern fitness centers. Moving beyond a basic booking site, TitanFit unifies Members, Personal Trainers, and Gym Admins with revenue-protection workflows, smart workout intelligence, hyper-local nutrition planning, and automated member retention tools—all wrapped in a Carbon Black & Crimson Red UI with persistent Dark/Light theme support.
---
🚀 Key SaaS Features (v2.0)
1. QR Code Gate Check-In & Revenue Protection (Phase 1)
Dynamic Member QR Pass: Every member receives a unique QR pass (`qrcode.react`) inside their portal displaying live plan status and remaining validity days.
Live Reception Gate Scanner: Admins scan member passes via webcam/mobile camera (`html5-qrcode`) for instant Green (`GRANTED`) or Red (`DENIED_EXPIRED`) access verification logged in MongoDB.
30-Day Auto-Expiry & Daily Cron Reminders: Activating or renewing a paid plan automatically sets `planExpiryDate` to `+30 days`. A daily 9:00 AM `node-cron` job sends automated email reminders to members expiring within 7 days.
Live Gym Crowd Meter: Calculates active check-ins from the last 90 minutes to display real-time occupancy (`Low`, `Moderate`, or `Peak`).
2. Smart Progressive Overload & PR Engine (Phase 2)
Estimated 1RM Calculator: Automatically computes One-Rep Max personal records from historical workout logs using the Epley formula: $\text{Weight} \times \left(1 + \frac{\text{Reps}}{30}\right)$.
Next-Session Target Suggestions: Recommends exact weight increments (`+2.5 kg`) or extra rep targets based on each member's previous set volume.
3. Hyper-Local Indian Budget Diet & Macro Builder (Phase 3)
Tailored Indian Meal Plans: Generates practical, hostel- and home-friendly meal plans (Poha, Dal, Roti, Paneer, Soya Chunks, Eggs, Chicken) instead of costly imported ingredients.
Goal, Preference & Budget Filters: Customizable by Goal (`Weight Loss`, `Muscle Gain`, `Maintenance`), Preference (`Veg`, `Egg`, `Non-Veg`), and Daily Budget (`₹150/day`, `₹250/day`, `₹400/day`) with calorie, protein, and cost estimates.
4. Admin Retention & Churn Alerts (Phase 4)
At-Risk Member Detection: Automatically flags active members absent for 10+ days, plans expiring within 7 days, and expired memberships.
One-Click Follow-Up: Built-in Call (`tel:`) and pre-filled WhatsApp (`wa.me`) action buttons so reception staff and trainers can re-engage members instantly.
5. Security, Auth & Three-Role Ecosystem
Hardened API Security: Protected with Helmet, express-rate-limit (strict auth & global API limiters), normalized CORS policy (supporting Vercel production & preview URLs), payload limits (`10kb`), JWT, Bcrypt, and 6-digit Email OTP verification.
Google OAuth & Cloud Media: Supports Passport.js Google authentication and profile picture uploads.
Installable PWA: Built with `vite-plugin-pwa` for standalone mobile and desktop installation.
---
🛠️ Tech Stack
Technologies: React 18, Vite, Tailwind CSS, Node.js, Express.js, MongoDB Atlas (Mongoose), JWT, Bcrypt, Passport.js, Helmet, Node-Cron, QRCode.react, Html5-Qrcode, Progressive Web App (PWA), Resend/SMTP Email API, Vercel, and Render.
Layer	Technologies
Frontend	React 18, Vite, Tailwind CSS, Lucide Icons, `qrcode.react`, `html5-qrcode`, `vite-plugin-pwa`
Backend	Node.js, Express.js, RESTful APIs, `node-cron`
Database	MongoDB Atlas, Mongoose ODM
Auth & Security	JWT, Bcryptjs, 6-Digit Email OTP, Passport (Google OAuth), Helmet, Rate Limiting, Strict CORS
Deployment & DevOps	Git & GitHub CI/CD, Vercel (Frontend), Render (Backend)
---
📂 Project Structure
```text
titanfit-gym/
├── client/                         # React + Vite + Tailwind Frontend (PWA)
│   ├── public/                     # PWA manifest icons & static assets
│   ├── src/
│   │   ├── components/
│   │   │   ├── MemberQRPass.jsx        # Dynamic QR gate pass & validity countdown
│   │   │   ├── GateScanner.jsx         # Live reception camera scanner & crowd meter
│   │   │   ├── OverloadEngineCard.jsx  # Smart progressive overload & 1RM PR cards
│   │   │   ├── IndianDietBuilder.jsx   # Goal/Veg-Egg-NonVeg/Budget Indian diet UI
│   │   │   ├── RetentionAlerts.jsx     # At-risk, expiring & expired member follow-up
│   │   │   └── ...                     # Navbar, Hero, Programs, Trainers, MembershipPlans, ContactForm
│   │   ├── config.js               # API base URL configuration
│   │   ├── index.css               # Tailwind & Dark/Light theme variables
│   │   └── App.jsx                 # Root application controller
│   └── vite.config.js              # Vite & vite-plugin-pwa setup
│
└── server/                         # Node.js + Express Backend
    ├── config/                     # MongoDB connection & Passport setup
    ├── controllers/                # authController.js & core business logic
    ├── models/                     # User, Attendance, Trainer, Workout, Booking, Contact
    ├── routes/
    │   ├── attendanceRoutes.js     # QR check-in, live crowd, recent logs & at-risk retention
    │   ├── dietRoutes.js           # Hyper-local Indian budget diet generator
    │   ├── workoutRoutes.js        # Workout logging & overload-suggestions engine
    │   └── ...                     # auth, admin, trainers, bookings, programs, contact, ai, analytics
    ├── utils/
    │   ├── expiryCron.js           # Daily 9:00 AM automated 7-day expiry email job
    │   ├── sendEmail.js            # Email transport helper
    │   └── emailTemplates.js       # Welcome, OTP & plan activation templates
    └── server.js                   # Express entry point, security middleware & route mounting
```
---
⚙️ Local Setup & Installation
Prerequisites
Node.js (`v18+`) and npm
MongoDB Atlas connection string
SMTP / Resend email credentials
1. Clone the Repository
```bash
git clone https://github.com/<your-username>/titanfit-gym.git
cd titanfit-gym
```
2. Backend Setup
```bash
cd server
npm install
```
Start the backend server:
```bash
npm run dev
```
3. Frontend Setup
```bash
cd ../client
npm install
```
Create a `.env` file inside `client/`:
```env
VITE_API_BASE_URL=http://localhost:5001
```
Start the frontend development server:
```bash
npm run dev
```
---
🔌 Core API Endpoints
Method	Endpoint	Description	Access
`POST`	`/api/auth/register`	Register new user & create unverified account	Public
`POST`	`/api/auth/send-otp`	Generate & email 6-digit verification OTP	Public
`POST`	`/api/auth/verify-otp`	Verify email OTP & mark account verified	Public
`POST`	`/api/auth/login`	Authenticate credentials & issue JWT token	Public
`PUT`	`/api/auth/profile`	Update profile & auto-set 30-day `planExpiryDate`	Protected
`POST`	`/api/attendance/checkin`	Verify QR scan (`GRANTED` / `DENIED_EXPIRED`)	Reception/Admin
`GET`	`/api/attendance/live-crowd`	Get 90-minute active member count & crowd level	Public/Member
`GET`	`/api/attendance/recent`	Fetch latest 20 gate check-in logs	Admin
`GET`	`/api/attendance/at-risk`	Fetch absent (10d+), expiring (7d) & expired members	Admin
`GET`	`/api/workouts/overload-suggestions`	Compute Epley 1RM PRs & next-session targets	Protected
`GET`	`/api/diet/indian-plan`	Generate Indian meal plan by goal, type & budget	Public/Member
`POST`	`/api/bookings`	Create conflict-checked trainer slot booking	Protected
---
👨‍💻 Author
Developed by Rahul as a Full-Stack MERN SaaS Platform.
