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

## How It Works

1. **Voice Input:** User clicks "Start Listening" and speaks their weather query
2. **Speech Recognition:** LiveKit captures and transcribes the audio
3. **NLP Processing:** Backend extracts city name from the transcription
4. **Weather API:** Fetches real-time weather data from OpenWeatherMap
5. **Response Generation:** Creates natural language response
6. **Text-to-Speech:** LiveKit converts response to speech
7. **Voice Output:** User hears the weather information

### Example Queries

- "What's the weather in Mumbai?"
- "How about Bangalore?"
- "Will it rain in Pune tomorrow?"
- "Temperature in Delhi"
- "Weather in New York"

  ## Troubleshooting

**Microphone not working?**
- Check browser permissions
- Ensure HTTPS (or localhost)
- Try Chrome browser

**API errors?**
- Verify OpenWeatherMap API key
- Check API quota limits
- Ensure backend is running

**Speech recognition fails?**
- Speak clearly and slowly
- Check microphone input levels
- Try different query patterns

  ## Project Highlights
- **Clean Code:** Well-commented and modular
- **Responsive UI:** Works on desktop and mobile
- **Real-time Updates:** Live transcription display
- **Natural Conversations:** Context-aware responses
- **Production Ready:** Environment variables, error handling
- 
# Future Enhancements
-  Multi-day forecasts
-  Weather alerts and warnings
-  Location auto-detection
-  Weather visualizations
-  Multiple language support
-  Weather history
