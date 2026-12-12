```markdown
# MockMantra

MockMantra is an interview-practice app for preparing role-specific questions, practicing answers, and reviewing AI-generated feedback.

## Features

- Create practice sessions for HR, technical, or telephonic interview rounds.
- Tailor questions to a role, experience level, description, and selected question count.
- Read questions on screen or have the browser read them aloud.
- Use browser speech recognition to turn spoken answers into editable text.
- Review or correct an answer before requesting its rating and feedback.
- Revisit interview sessions and saved answer feedback from the dashboard.

## Technology

- Next.js 14 App Router and React 18
- Tailwind CSS and Radix UI-based components
- Clerk authentication
- Neon PostgreSQL and Drizzle ORM
- Groq API for question generation and answer feedback
- Browser Speech Recognition API for voice input

## Requirements

- Node.js 18.17 or newer and npm
- A Clerk application
- A Groq API key
- A Neon PostgreSQL database
- A browser with speech recognition support and microphone access for voice input (Chrome is recommended)

## Getting Started

Clone the repository and install dependencies:

```bash
git clone https://github.com/TELIBO/MockSensei.git
cd MockSensei
npm install
```

Create `.env.local` in the project root:

```dotenv
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up

GROQ_API_KEY=your_groq_api_key

# Optional. Defaults to openai/gpt-oss-120b.
GROQ_MODEL=openai/gpt-oss-120b
```

Keep secret values out of source control. Do not prefix `GROQ_API_KEY` with `NEXT_PUBLIC_`; the Groq key is used by the server-side API route.

### Database Setup

The app uses Neon PostgreSQL with the schema in `utils/schema.js`.

Before using the database commands or connecting the app to your own database, configure your own Neon connection. The current source has a database connection hard-coded in `utils/db.js` and `drizzle.config.js`; do not reuse or publish that connection.

Rotate its credentials and move database access to server-side environment configuration before deploying.

After configuring a database you control, push the schema:

```bash
npm run db:push
```

Start the development server:

```bash
npm run dev
```

Open - mock-sensei-dbpl.vercel.app/.

## Using the App

1. Sign in, then create a practice session from the dashboard.
2. Select an interview round and enter the role, experience, job description, and number of questions.
3. Read each question and answer by speaking or typing.
4. Review or edit the transcript, then choose **Save answer & get feedback**.
5. Open the feedback page to review ratings, suggested answers, and coaching notes.

Voice input uses the browser's speech-recognition support. Allow microphone access for the site and select the intended microphone in your browser settings.

If speech recognition is unavailable, you can type your answer into the transcript field. The app sends the reviewed text to Groq for feedback.

## Available Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create a production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run Next.js linting |
| `npm run db:push` | Push the Drizzle schema to PostgreSQL |
| `npm run db:studio` | Open Drizzle Studio |

## Project Structure

```text
app/
  (auth)/                 Clerk sign-in and sign-up pages
  api/ai/                 Authenticated Groq chat-completion endpoint
  dashboard/              Interview creation, practice, and feedback screens

components/
  ui/                     Shared UI primitives

utils/
  db.js                   Neon/Drizzle database client
  schema.js               PostgreSQL table definitions
  GroqAIModal.js          Client helper for the AI API route
```

## Deployment Notes

- Configure Clerk and Groq environment variables in the deployment platform.
- Use a supported Groq model ID in `GROQ_MODEL` if you override the default.
- Use HTTPS in production; browser microphone and speech-recognition features require a secure context.
- Rotate any database credentials that have been committed or shared, and keep database access on the server rather than exposing connection strings to browser code.


<img width="1896" height="997" alt="Screenshot 2026-12-12 233303" src="https://github.com/user-attachments/assets/5500a1b5-e36e-4366-9ba5-aa7ec37c394a" />
<img width="1907" height="967" alt="image" src="https://github.com/user-attachments/assets/c3f0bcd7-f882-4ddf-b1a2-ae441b2d80fa" />



Do not prefix `GROQ_API_KEY` with `NEXT_PUBLIC_`; the key is used only by
`app/api/ai/route.js` on the Next.js server.
