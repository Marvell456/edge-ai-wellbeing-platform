# Lift Others Up

A student wellbeing website I made for a school project. The main thing I wanted to try was using a local AI model to check messages before they get posted.

I had one question I wanted to answer:

> Can I use a free AI that runs on my own computer to keep an online space safe, without paying for APIs or sending people's messages to some company?

This project is me trying to figure that out.

---

## What it is

This isn't a finished product or anything. It's more like an experiment where I wanted to:

- Try running AI locally instead of using OpenAI or Google
- Build a real website with a frontend and backend
- Think about privacy while building, not just after
- See how slow or fast local AI actually is

I picked a wellbeing theme because it's a situation where moderation and privacy actually matter.

---

## How it works

1. Someone writes a message in the Support or Kindness section
2. The website sends it to my Python backend
3. The backend asks Ollama (running on my laptop) if the message is okay
4. If it's safe, it gets saved to Supabase
5. Only approved messages show up on the site

So the AI isn't just a bonus feature. It's the whole point.

---

## Stuff I used

- HTML, CSS, JavaScript for the frontend
- Python with FastAPI for the backend
- Supabase for the database
- Ollama for the local AI

---

## Why local AI

I didn't want to use paid APIs because:

- I wanted it to be free
- I didn't want to send personal messages to some server somewhere
- I was curious if a small local model could actually work fast enough

Turns out it can. It's not instant but it's fast enough for something like this.

---

## Problems I ran into

- **The backend has to be running or nothing works.** If I close the terminal, the whole moderation system stops. Not great but fine for a school project.
- **It's slow sometimes.** Depends on my laptop. The AI takes a few seconds to check each message.
- **The AI isn't perfect.** Sometimes it flags stuff that's fine or misses things it shouldn't. It's just a small model.
- **Making the pause between posts feel natural.** I added a short delay after you click submit so people don't spam. It took a few tries to make it feel right and not annoying.

---

## What I learned

- Local AI is actually usable for real stuff, not just demos
- Backend limits affect what you can do on the frontend
- Privacy needs to be planned from the start, not added later
- Building a whole system is different from just making one feature

---

## Things I could add later

- Try different local models and compare them
- Better moderation logic
- Make it work without needing my laptop running

---

## Author

Made by me for a high school design and technology project.