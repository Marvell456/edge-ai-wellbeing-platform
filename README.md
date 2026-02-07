# Lift Others Up — Student Wellbeing Platform

**Lift Others Up** is a student-built web project where I explored how a **free, locally running AI model** can be used to moderate user messages in a real website.

I started this project with a technical question:

> Can I use a completely free, offline AI model to help keep an online space safe — without paid APIs or sending user messages to external services?

This project is my attempt to answer that question through a working system.

---

## What This Project Is About

This is **not** meant to be a polished commercial product.

Instead, this project focuses on:
- experimenting with **local (edge) AI**
- building a real frontend–backend system
- thinking about **privacy and ethics while designing**, not after
- understanding how technical limits affect user experience

I chose a student wellbeing theme because it is a situation where moderation and privacy actually matter.

---

## How the System Works

### Moderated Anonymous Posting

1. A user writes a message in the *Support* or *Kindness* section.
2. The website sends the message to a Python backend.
3. The backend sends the text to a **locally running Ollama model**.
4. Ollama checks whether the message is safe or unsafe.
5. Only messages marked **safe** are saved to **Supabase**.
6. The website only displays approved messages to everyone.

This makes Ollama part of the **core system**, not just an extra feature.

---

## Key Ideas I Explored

### Local AI Moderation
- Uses **Ollama** running entirely on my own machine
- No OpenAI, Gemini, or other paid APIs
- User messages never leave the local system for moderation
- Helped me understand the strengths and limits of edge AI

### Frontend and Backend Design
- Clear separation between:
  - private reflections (stored only in the browser)
  - public community posts (moderated and stored)
- The UI reflects how the backend works instead of hiding it

### Privacy and Ethics
- Private reflection text is never sent to a server
- Users can clearly tell what is public and what is private
- No tracking, profiling, or analytics
- AI is used only to filter content, not to judge or diagnose users

### Intentional UX Choices
- After submitting a message, buttons briefly disable
- This creates a short pause to discourage spam or impulsive posting
- UX decisions were treated as part of the system design

---

## Tech Stack

- **Frontend:** HTML, CSS, Vanilla JavaScript (Inter font)
- **Backend:** Python (FastAPI, Uvicorn)
- **Database:** Supabase
- **AI:** Ollama (local LLM)

---

## Why I Used Ollama

I intentionally avoided paid AI APIs.

Reasons:
- I wanted the project to stay **free and accessible**
- I wanted to avoid sending sensitive text to third-party services
- I was curious whether a local model would be fast enough

Using Ollama showed me that local AI can be:
- fast enough for real-time use
- easier to control
- more privacy-friendly

This choice directly shaped how the whole system was built.

---

## Limitations

This project is experimental and has clear limits:
- The backend must be running for moderation to work
- Performance depends on the local machine
- Not designed for large-scale deployment
- AI moderation is not perfect

These limitations helped me understand real engineering tradeoffs.

---

## What I Learned

Through this project, I learned:
- how local AI behaves in real user-facing applications
- how backend constraints affect frontend design
- how ethics and privacy can be treated as **engineering requirements**
- how to design a complete system, not just individual features

---

## Status

This project is complete for its learning goal, but could be extended with:
- comparing different local models
- improving moderation logic
- scaling the backend setup

---

## Author

Built independently as part of a high school design & technology project.
