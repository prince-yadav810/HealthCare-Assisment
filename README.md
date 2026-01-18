# Healthcare Support Web App

A simple web app that helps healthcare NGOs manage support requests using AI.

## What's This All About?

I built this project to show how an NGO can handle incoming health requests more efficiently. Instead of making staff read every single long message, this app uses AI to instantly summarize what the person needs. It's designed to be friendly, fast, and easy to use.

## Features I Built

- Clean design
- Smart AI system that keeps working even if the API connects fail
- Concisely summarizes long patient messages into clear action items

## Tech Stack

- Frontend: HTML, CSS, and JavaScript
- Backend: Node.js and Express.js
- AI: Google Gemini API (Free Tier)

## How the Magic Happens

The app uses Google's Gemini API to understand what people are saying. When someone fills out the form:

1. Their message goes to my backend server
2. The server asks Gemini to read it and write a short, professional summary
3. The user gets a confirmation, and (in a real app) the NGO staff gets a clear triage note

It saves a ton of time. For example, if someone writes a long paragraph about having a headache for three days, the AI just tells the staff: "User has a 3-day headache. Needs medical consultation."


## How to Run It

### Prerequisites

You will need Node.js installed on your computer.

### Steps to Run

1. Clone this folder to your machine
2. Open your terminal in this folder and run: npm install
3. Create a .env file and add your GEMINI_API_KEY (it works without it too, using a smart simulation mode I built)
4. Run the command: npm start
5. Open your browser and go to http://localhost:3001

## Project Structure

- /public: Holds the website files (HTML, CSS, JS)
- /server: The backend code that talks to the AI
- .env: Where you keep your secret API key safely


