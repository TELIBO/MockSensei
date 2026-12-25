<img width="1917" height="992" alt="Screenshot 2026-12-12 233321" src="https://github.com/user-attachments/assets/2cbcf3ae-f13c-435b-9f68-dea5b4208c87" />
<img width="1896" height="997" alt="Screenshot 2026-12-12 233303" src="https://github.com/user-attachments/assets/e1c0ebb5-6e51-4a00-9426-8a5b02196038" />


```markdown
```
# 🎯 MockMantra

**MockMantra** is an AI-powered interview preparation platform designed to help candidates prepare for real-world interviews. It generates role-specific interview questions, allows users to practice through voice or text, and provides AI-generated ratings, feedback, and suggested answers to improve their performance.

🚀 **Live Demo:** [MockMantra](https://mock-mantra-sanjay-sajnani.vercel.app/)

---
```
```

## ✨ Features

- **Custom Interview Sessions:** Create practice sessions for HR, technical, and telephonic interview rounds.
- **Role-Based Questions:** Generate tailored questions based on job role, experience level, job description, and preferred question count.
- **Text-to-Speech:** Listen to interview questions using the browser's built-in speech synthesis.
- **Speech-to-Text:** Answer questions using voice input with browser speech recognition.
- **Editable Transcripts:** Review and modify speech-to-text transcripts before submitting answers.
- **AI-Powered Feedback:** Get AI-generated ratings, detailed feedback, and suggested answers.
- **Interview History:** Revisit previous practice sessions and review saved answers and feedback through the dashboard.

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| Next.js 14 | Full-stack React framework |
| React 18 | Frontend UI |
| Tailwind CSS | Styling and responsive design |
| Radix UI | Accessible UI components |
| Clerk | Authentication and user management |
| Neon PostgreSQL | Database |
| Drizzle ORM | Database queries and schema management |
| Groq API | AI-powered question generation and answer evaluation |
| Web Speech API | Speech recognition and text-to-speech |

---

## 📋 Prerequisites

Before running the project, ensure you have:

- Node.js 18.17 or newer
- npm
- A [Clerk](https://clerk.com/) application
- A [Groq](https://console.groq.com/) API key
- A [Neon](https://neon.tech/) PostgreSQL database
- A modern browser with microphone access and speech recognition support (Chrome recommended).

---

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/TELIBO/MockSensei.git
cd MockSensei
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the project root and add the following variables:

```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key

NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up

GROQ_API_KEY=your_groq_api_key

# Optional: Defaults to openai/gpt-oss-120b
GROQ_MODEL=openai/gpt-oss-120b
```

**Important:**
- Replace the placeholder values with your own credentials.
- Never commit `.env.local` or expose secret API keys in client-side code.
- Keep `GROQ_API_KEY` server-side. Do not prefix it with `NEXT_PUBLIC_`.

### 4. Database Configuration

Configure your own Neon PostgreSQL database connection using environment variables.

Ensure that the database connection is configured securely on the server side and that the Drizzle configuration uses your database environment variable.

After configuring your database, push the schema:

```bash
npm run db:push
```

### 5. Run the Development Server

```bash
npm run dev
```

Open your browser and navigate to:

http://localhost:3000

---

## 💡 How to Use MockMantra

1. **Sign In:** Authenticate using your Clerk account.
2. **Create a Session:** Start a new interview practice session from the dashboard.
3. **Configure Your Interview:** Select the interview round, enter the job role, experience level, job description, and desired number of questions.
4. **Practice:** Read the generated questions or listen to them using text-to-speech.
5. **Submit Answers:** Speak your answers or type them manually.
6. **Review Your Response:** Edit the generated transcript if necessary.
7. **Get AI Feedback:** Click **Save answer & get feedback** to receive an AI-generated rating, evaluation, and suggested answer.
8. **Track Your Progress:** Revisit previous interview sessions and review your feedback from the dashboard.

---

## 🎙️ Voice Input Support

MockMantra uses the browser's Speech Recognition API for voice-based interview practice.

To use voice input:

- Allow microphone access when prompted.
- Select the appropriate microphone in your browser settings.
- Use a supported browser (Chrome recommended).

If speech recognition is unavailable, you can always type your answers manually.

---

## 📂 Project Structure

```text
MockSensei/
│
├── app/
│   ├── (auth)/                 # Clerk authentication pages
│   ├── api/
│   │   └── ai/                 # AI API endpoint
│   └── dashboard/              # Interview creation and practice
│
├── components/
│   └── ui/                     # Reusable UI components
│
├── utils/
│   ├── db.js                   # Database client
│   ├── schema.js               # Database schema definitions
│   └── GroqAIModal.js          # AI API helper
│
├── .env.local                  # Environment variables (not committed)
├── drizzle.config.js           # Drizzle ORM configuration
└── package.json                # Project dependencies and scripts
```

---

## 📜 Available Commands

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run Next.js linting |
| `npm run db:push` | Push the Drizzle schema to PostgreSQL |
| `npm run db:studio` | Open Drizzle Studio |

---

## ☁️ Deployment

MockMantra is deployed on **Vercel**.

🌐 **Live Application:** https://mock-sensei-dbpl.vercel.app/

For your own deployment:

1. Import the GitHub repository into Vercel.
2. Configure the required Clerk and Groq environment variables.
3. Configure your Neon PostgreSQL database connection securely.
4. Ensure your production database schema is up to date.
5. Deploy the application.

**Note:** HTTPS is required for browser microphone and speech-recognition functionality.

---

## 🔒 Security

- Keep API keys and database credentials in environment variables.
- Never expose secret credentials through client-side code.
- Use server-side database connections.
- Ensure authentication is enforced on protected API routes.
- Never commit `.env.local` to GitHub.

---

## 👨‍💻 Author

**Sanjay Sajnani**

- GitHub: [@TELIBO](https://github.com/TELIBO)

---

⭐ If you find MockMantra useful, consider giving the repository a star!

```
