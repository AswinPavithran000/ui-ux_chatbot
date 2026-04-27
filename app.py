from flask import Flask, render_template, request, jsonify, Response
import requests

app = Flask(__name__)

import os
from dotenv import load_dotenv

load_dotenv()

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/api/chat', methods=['POST'])
def chat():
    data = request.json
    user_message = data.get('message', '')

    if not user_message:
        return jsonify({'error': 'Message is required'}), 400

    text_lower = user_message.lower()
    
    if text_lower in ["hi", "hello", "hey"]:
        # Fallback response without streaming for simple greetings (requires mimicking SSE format)
        def fallback():
            import json
            yield f"data: {json.dumps({'text': 'Hello! I am your premium UI/UX design consultant. How can I help you elevate your designs today?'})}\n\n"
        return Response(fallback(), mimetype='text/event-stream')
    
    history = data.get('history', [])
    
    if not history:
        history = [{"role": "user", "parts": [{"text": user_message}]}]

    # Always read the freshest key from .env on every request
    load_dotenv(override=True)
    api_key = os.environ.get("API_KEY")
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:streamGenerateContent?alt=sse&key={api_key}"

    system_prompt = "You are an elite, premium UI/UX design consultant. Provide insightful, modern, and practical advice on user interface and user experience design. If the user asks about frontend development (HTML, CSS, JS, etc.), consider it part of UI/UX. If they ask about completely unrelated topics, politely refuse."
    
    payload = {
        "system_instruction": {
            "parts": [{"text": system_prompt}]
        },
        "contents": history,
        "generationConfig": {
            "temperature": 0.4,
            "topP": 0.8
        }
    }

    def generate():
        import time
        import json
        max_retries = 3
        
        for attempt in range(max_retries):
            try:
                res = requests.post(url, json=payload, headers={'Content-Type': 'application/json'}, stream=True)
                if res.status_code == 200:
                    for line in res.iter_lines():
                        if line:
                            decoded_line = line.decode('utf-8')
                            if decoded_line.startswith('data: '):
                                try:
                                    json_data = json.loads(decoded_line[6:])
                                    text_chunk = json_data.get("candidates", [{}])[0].get("content", {}).get("parts", [{}])[0].get("text", "")
                                    if text_chunk:
                                        yield f"data: {json.dumps({'text': text_chunk})}\n\n"
                                except Exception:
                                    pass
                    return
                elif res.status_code in [429, 503]:
                    if attempt < max_retries - 1:
                        time.sleep(2)
                        continue
                    else:
                        yield f"data: {json.dumps({'error': 'The AI server is currently experiencing high demand. Please wait 10 seconds and try again.'})}\n\n"
                        return
                else:
                    yield f"data: {json.dumps({'error': f'API Error: {res.status_code}'})}\n\n"
                    return
            except Exception as e:
                if attempt < max_retries - 1:
                    time.sleep(2)
                    continue
                yield f"data: {json.dumps({'error': str(e)})}\n\n"
                return

    return Response(generate(), mimetype='text/event-stream')

if __name__ == '__main__':
    app.run(debug=True, port=5000)
