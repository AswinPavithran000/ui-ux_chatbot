# Premium UI/UX Design AI Consultant

A highly specialized, domain-constrained Generative AI chatbot built to provide expert-level advice on user interface design, user experience, and frontend development. Built with Python (Flask) and the Google Gemini API.

## Features
*   **Domain Specificity:** The AI acts strictly as an elite UI/UX consultant. It politely refuses to answer queries outside of design or frontend development.
*   **Real-Time Streaming:** Utilizes Server-Sent Events (SSE) to stream AI responses instantly, avoiding long loading times.
*   **Conversational Memory:** Retains context throughout the session to handle follow-up questions intelligently.
*   **Premium Interface:** A modern, glassmorphic UI featuring interactive particle network animations.

## How to Run Locally

If you are a faculty member or team member evaluating this project, follow these steps to run the application on your own machine.

### 1. Prerequisites
You must have Python installed on your system.

### 2. Setup Instructions
Clone the repository to your local machine:
```bash
git clone https://github.com/AswinPavithran000/ui-ux_chatbot.git
cd ui-ux_chatbot
```

Install the required Python dependencies:
```bash
pip install -r requirements.txt
```

### 3. Add Your API Key
For security reasons, the Google Gemini API key is not included in this repository. You must generate your own free key from [Google AI Studio](https://aistudio.google.com/app/apikey).

Create a new file in the root folder named exactly `.env` and add your key like this:
```env
API_KEY="YOUR_API_KEY_HERE"
```

### 4. Run the Application
Start the Flask server:
```bash
python app.py
```

Open your web browser and navigate to `http://127.0.0.1:5000` to interact with the chatbot!
