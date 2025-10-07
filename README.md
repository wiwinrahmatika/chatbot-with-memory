# AI Chatbot with Memory

A full-stack chatbot application powered by OpenAI GPT with conversation memory.

## Tech Stack

**Backend:**
- Node.js + Express
- Gemini 2.5 Flash Google AI Studio
- In-memory conversation storage

**Frontend:**
- React 19 + Vite
- Tailwind CSS
- Axios

## Features

- 💬 Real-time chat with OpenAI GPT
- 🧠 Conversation memory (maintains context across messages)
- 🎨 Clean, responsive UI
- 🔄 Session-based conversations
- 🗑️ Clear chat history
- ⚡ Fast and lightweight

## Setup Instructions

### 1. Install Backend Dependencies

```bash
cd backend
npm install
```

### 2. Install Frontend Dependencies

```bash
cd frontend
npm install
```

### 3. Environment Configuration

Backend `.env` is already configured with your OpenAI API key.

### 4. Run the Application

**Terminal 1 - Start Backend:**
```bash
cd backend
npm start
```
Backend runs on http://localhost:3001

**Terminal 2 - Start Frontend:**
```bash
cd frontend
npm run dev
```
Frontend runs on http://localhost:5173

## Usage

1. Open http://localhost:5173 in your browser
2. Start chatting with the AI
3. The chatbot will remember your conversation context
4. Click "Clear Chat" to reset the conversation

## API Endpoints

- `POST /api/chat` - Send message and get AI response
- `POST /api/chat/clear` - Clear conversation history
- `GET /api/health` - Health check

## Project Structure

```
chatbot/
├── backend/
│   ├── server.js          # Express server with OpenAI integration
│   ├── package.json
│   └── .env               # API keys
└── frontend/
    ├── src/
    │   ├── App.jsx        # Main chat UI component
    │   ├── main.jsx       # React entry point
    │   └── index.css      # Tailwind styles
    ├── package.json
    └── .env               # API URL configuration
```

## Memory System

The chatbot maintains conversation history per session:
- Each user gets a unique session ID
- Full conversation history is sent to OpenAI for context
- History is limited to last 20 messages to prevent token overflow
- Sessions are stored in-memory (can be upgraded to Redis/Database)

## Customization

- **Change AI model:** Edit `model` in `backend/server.js:45`
- **Adjust response length:** Modify `max_tokens` in `backend/server.js:47`
- **Customize UI colors:** Edit Tailwind classes in `frontend/src/App.jsx`
- **Add persistence:** Replace Map storage with Redis/MongoDB in `backend/server.js`
