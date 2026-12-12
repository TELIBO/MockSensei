# MockMantra 🎤💼

MockMantra is an AI-powered interview prep platform that helps you practice interviews in a way that actually feels tailored to you.  
Instead of generic questions, you get to **choose your own path** – whether it’s the type of round, role, tech stack, or even experience level – and the system adjusts everything around your preferences.

👉 Live here: [mock-mantra-sanjay-sajnani.vercel.app](https://mock-mantra-sanjay-sajnani.vercel.app)

---

## ✨ What you can do with MockMantra

- **Pick your interview style** – HR, technical, or even behavioral rounds.  
- **Focus on your role** – frontend, backend, data science, or whatever you’re aiming for.  
- **Practice with your stack** – React, Next.js, Node.js, Java, and more.  
- **Set your level** – fresher, mid-level, or senior – and get questions that match.  
- **AI-generated questions** – challenging, relevant, and never completely the same.  
- **Voice answers** – record your responses directly and get instant feedback.  
- **AI feedback** – every answer gets a rating out of 5 plus suggestions to improve.  
- **Track your growth** – all answers and feedback are stored so you can see your progress.  

---

## 🛠 Tech behind it

- **Next.js** (React + Tailwind + shadcn/ui)  
- **Clerk** for authentication  
- **Neon + Drizzle ORM** for database  
- **Groq API** for question generation and answer feedback; browser speech recognition for voice answers
- **Vercel** for deployment  

---

## 🚀 Getting started locally

Clone it:

```bash
git clone https://github.com/your-username/mockmantra.git
cd mockmantra
```

Create a `.env.local` file with your server-side Groq credentials:

```bash
GROQ_API_KEY=your_groq_api_key
# Optional:
GROQ_MODEL=openai/gpt-oss-120b
```

<img width="1896" height="997" alt="Screenshot 2026-12-12 233303" src="https://github.com/user-attachments/assets/5500a1b5-e36e-4366-9ba5-aa7ec37c394a" />
<img width="1907" height="967" alt="image" src="https://github.com/user-attachments/assets/c3f0bcd7-f882-4ddf-b1a2-ae441b2d80fa" />



Do not prefix `GROQ_API_KEY` with `NEXT_PUBLIC_`; the key is used only by
`app/api/ai/route.js` on the Next.js server.
