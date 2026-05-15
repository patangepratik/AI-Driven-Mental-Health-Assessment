# 🧠 AI-Driven Mental Health Assessment & Support Platform

A production-ready, AI-powered web application designed to predict and support mental health (Stress, Anxiety, Depression) using Machine Learning, Chatbots, and Voice interaction.

## 🚀 Features
- **ML Predictions:** Real-time assessment using Random Forest & Logistic Regression.
- **AI Chatbot:** Intelligent support companion for emotional guidance.
- **Voice Interaction:** Speech-to-Text and Text-to-Speech support.
- **Mood Tracking:** Longitudinal trend analysis and future mood prediction (Digital Twin).
- **Professional UI:** Dark-themed, responsive interface with Framer Motion animations.
- **Secure Auth:** JWT-based authentication system.

## 🛠️ Tech Stack
- **Frontend:** Next.js 14, React, Tailwind CSS, Framer Motion
- **Backend:** Flask (Serverless on Vercel), Python, Scikit-learn
- **Database:** MongoDB Atlas
- **Deployment:** Vercel + GitHub

## 📁 Project Structure
```text
├── app/              # Next.js App Router (Frontend Pages)
├── components/       # Reusable React Components
├── api/              # Vercel Serverless Functions (Python Entry)
├── backend/          # Core Flask API Logic & Routes
├── models/           # Pre-trained ML Models (.pkl)
├── public/           # Static Assets
├── styles/           # Global CSS & Design Tokens
├── requirements.txt  # Python Dependencies
├── package.json      # Node.js Dependencies & Scripts
└── vercel.json       # Vercel Deployment Config
```

## ⚙️ Setup & Deployment

### 1. MongoDB Atlas Setup
1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a database named `mindguard`.
3. Get your connection string and add it to `.env`.

### 2. Local Development
1. **Clone the repo:**
   ```bash
   git clone <your-repo-url>
   cd mental-health-assessment
   ```
2. **Install dependencies:**
   ```bash
   npm install
   pip install -r requirements.txt
   ```
3. **Set environment variables:**
   Copy `.env.example` to `.env` and fill in your keys.
4. **Run the app:**
   ```bash
   npm run dev
   ```

### 3. Vercel Deployment
1. Push your code to GitHub.
2. Import the project into Vercel.
3. Add the environment variables from your `.env` file in the Vercel dashboard.
4. Click **Deploy**.

## 📄 License
MIT License. Created for Educational Purposes.
