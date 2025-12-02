# weather-voice-assistant

A voice-enabled weather assistant built with React and Node.js that allows users to ask about weather conditions in any city using natural speech.

## Features

-  Voice input using Web Speech API
-  Text-to-speech responses
-  Real-time weather data from OpenWeatherMap
-  Natural language processing for city extraction
-  Error handling for invalid cities and API failures
-  Responsive design with Tailwind CSS

  # Tech Stack

**Frontend:**
- React 18 + Vite
- Tailwind CSS
- Lucide React (icons)
- Axios

**Backend:**
- Node.js + Express
- OpenWeatherMap API
- CORS enabled
- dotenv for environment variables

## Usage

1. Open `http://localhost:3000` in your browser
2. Click the microphone button to start listening
3. Say your weather query (e.g., "What's the weather in Mumbai?")
4. The assistant will fetch the data and speak the response
5. View the weather details on screen
