# 🔁 Hireloop — Full Stack Job Portal

A modern, production-ready job portal built with the MERN stack (MongoDB, Express, React, Node.js), featuring AI-powered job matching, resume parsing, and a career chatbot.

---

## 🧱 Tech Stack

| Layer      | Technology                         |
|------------|------------------------------------|
| Frontend   | React 18, React Router v6          |
| Backend    | Node.js, Express.js                |
| Database   | MongoDB + Mongoose                 |
| Auth       | JWT (JSON Web Tokens) + bcryptjs   |
| File Upload| Cloudinary (resumes + avatars)     |
| AI         | OpenAI GPT-3.5 Turbo               |
| Styling    | Custom CSS + Google Fonts          |

---

## 📁 Project Structure

```
hireloop/
├── backend/
│   ├── config/
│   │   ├── db.js               # MongoDB connection
│   │   └── cloudinary.js       # File upload config
│   ├── controllers/
│   │   ├── auth.controller.js  # Register, login, JWT
│   │   ├── user.controller.js  # Profile, resume upload
│   │   ├── job.controller.js   # CRUD + search
│   │   ├── application.controller.js  # Apply, track, status
│   │   └── ai.controller.js    # OpenAI integration
│   ├── middleware/
│   │   └── auth.middleware.js  # JWT protect + role guard
│   ├── models/
│   │   ├── User.model.js       # Jobseeker + Employer
│   │   ├── Job.model.js        # Job listings
│   │   ├── Application.model.js# Applications + status
│   │   └── Notification.model.js
│   ├── routes/                 # Express routers
│   ├── utils/
│   │   ├── generateToken.js
│   │   └── seed.js             # Demo data seeder
│   ├── server.js               # Entry point
│   └── .env.example
│
└── frontend/
    └── src/
        ├── components/
        │   └── common/
        │       ├── Navbar.jsx
        │       └── JobCard.jsx
        ├── context/
        │   └── AuthContext.jsx # Global auth state
        ├── pages/
        │   ├── HomePage.jsx
        │   ├── LoginPage.jsx / RegisterPage.jsx
        │   ├── JobsPage.jsx      # Search + filters
        │   ├── JobDetailPage.jsx # Apply + AI cover letter
        │   ├── ProfilePage.jsx   # Resume, skills, education
        │   ├── ApplicationsPage.jsx
        │   ├── EmployerDashboard.jsx
        │   ├── PostJobPage.jsx   # Multi-step job form
        │   ├── AIMatchPage.jsx   # AI job recommendations
        │   └── ChatbotPage.jsx   # Hiro AI assistant
        ├── services/
        │   └── api.js           # Axios + all API calls
        ├── App.jsx              # Routes + guards
        └── index.css            # Global styles + design system
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)
- Cloudinary account (free tier works)
- OpenAI API key (for AI features)

---

### 1. Clone & Install

```bash
# Clone the repo
git clone https://github.com/yourusername/hireloop.git
cd hireloop

# Install backend dependencies
cd backend && npm install

# Install frontend dependencies
cd ../frontend && npm install
```

---

### 2. Configure Environment

```bash
cd backend
cp .env.example .env
```

Edit `.env` with your credentials:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/hireloop

JWT_SECRET=your_random_secret_key_here
JWT_EXPIRE=30d

# Get from cloudinary.com (free account)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Get from platform.openai.com
OPENAI_API_KEY=sk-...

CLIENT_URL=http://localhost:3000
```

---

### 3. Seed Demo Data (optional)

```bash
cd backend
npm run seed
```

This creates:
- 👤 **Jobseeker**: `alex@example.com` / `password123`
- 🏢 **Employer**: `hr@stripe.com` / `password123`
- 4 sample job listings

---

### 4. Run the App

```bash
# Terminal 1 — Backend (port 5000)
cd backend
npm run dev

# Terminal 2 — Frontend (port 3000)
cd frontend
npm start
```

Visit **http://localhost:3000** 🎉

---

## ✨ Features

### For Job Seekers
- 🔍 **Search & Filter** — keyword, location, type, experience, salary
- 📝 **Apply** — one-click apply with saved resume
- 🤖 **AI Cover Letter** — GPT generates personalized cover letters
- 📊 **Track Applications** — full status history (Applied → Offered)
- 🎯 **AI Job Matching** — AI analyzes your profile and ranks best-fit jobs
- 💬 **Hiro Chatbot** — career assistant for interview prep, resume tips
- 👤 **Full Profile** — skills, education, experience, resume upload

### For Employers
- 📋 **Post Jobs** — multi-step form with rich details
- 📊 **Dashboard** — view all applicants, filter by job/status
- 🔄 **Status Management** — move candidates through hiring pipeline
- 📅 **Interview Scheduling** — schedule with type, link, and notes
- 📥 **Download Resumes** — view/download applicant CVs
- 📈 **Analytics** — applicants, views, shortlisted, interviews count

### AI Features
- ✨ **AI Job Matching** — profile-to-job similarity scoring
- 📝 **Cover Letter Generator** — personalized per job
- 🤖 **Career Chatbot (Hiro)** — interview prep, salary advice, career guidance
- 📄 **Resume Parsing** — auto-extract skills/experience from uploaded PDF

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint                | Description         |
|--------|-------------------------|---------------------|
| POST   | `/api/auth/register`   | Register user       |
| POST   | `/api/auth/login`      | Login               |
| GET    | `/api/auth/me`         | Get current user    |
| PUT    | `/api/auth/change-password` | Change password |

### Jobs
| Method | Endpoint                      | Description         |
|--------|-------------------------------|---------------------|
| GET    | `/api/jobs/search`           | Search + filter     |
| GET    | `/api/jobs/:id`              | Job details         |
| POST   | `/api/jobs`                  | Post job (employer) |
| PUT    | `/api/jobs/:id`              | Update job          |
| DELETE | `/api/jobs/:id`              | Delete job          |
| GET    | `/api/jobs/employer/my-jobs` | Employer's jobs     |

### Applications
| Method | Endpoint                         | Description              |
|--------|----------------------------------|--------------------------|
| POST   | `/api/applications`             | Apply to job             |
| GET    | `/api/applications/my`          | My applications          |
| GET    | `/api/applications/employer`    | All employer applications|
| PUT    | `/api/applications/:id/status`  | Update status            |
| PUT    | `/api/applications/:id/withdraw`| Withdraw application     |

### AI
| Method | Endpoint                    | Description              |
|--------|-----------------------------|--------------------------|
| POST   | `/api/ai/match-jobs`       | AI job matching          |
| POST   | `/api/ai/cover-letter`     | Generate cover letter    |
| POST   | `/api/ai/score-resume`     | ATS resume scoring       |
| POST   | `/api/ai/chatbot`          | Career chatbot           |

---

## 🎓 Portfolio Tips

This project demonstrates:

1. **Full Stack Architecture** — clean separation of frontend/backend
2. **RESTful API Design** — proper HTTP methods, status codes, error handling
3. **JWT Authentication** — secure, stateless auth with role-based access
4. **MongoDB Data Modeling** — complex schemas with virtuals and indexes
5. **React Patterns** — Context API, custom hooks, protected routes
6. **File Uploads** — Cloudinary integration for resumes and avatars
7. **AI Integration** — OpenAI GPT for practical features
8. **Security Best Practices** — helmet, rate limiting, input validation
9. **Clean UI/UX** — custom design system without any UI framework

---

## 📦 Deployment

### Backend (Railway / Render / Heroku)
1. Set environment variables in dashboard
2. Deploy from GitHub

### Frontend (Vercel / Netlify)
1. Set `REACT_APP_API_URL=https://your-backend.railway.app/api`
2. Deploy from GitHub

### MongoDB (MongoDB Atlas)
1. Create free cluster at mongodb.com/atlas
2. Update `MONGO_URI` in backend env vars

---

## 🛠 Next Steps / Extensions

- [ ] WebSocket real-time notifications
- [ ] Admin panel (approve/reject jobs, manage users)
- [ ] Email notifications (Nodemailer)
- [ ] Resume PDF parsing with pdf-parse
- [ ] Saved/bookmarked jobs persistence
- [ ] Company profile pages
- [ ] Interview video links (Zoom/Google Meet)
- [ ] Advanced analytics dashboard
- [ ] Mobile app (React Native)

---

## 🤝 License

MIT — free to use for learning and portfolio projects.

---

Built with ❤️ using the MERN Stack + OpenAI
