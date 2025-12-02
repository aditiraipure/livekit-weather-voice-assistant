import axios from "axios";
import { useEffect, useRef, useState } from "react";
// useState()= Manages component state isListening, transcript, weatherData, error, isLoading, isSpeaking
// UseEffect()= Initializes Speech Recognition when component mounts

// VoiceAssistant component provides a voice-controlled weather assistant interface.It allows users to ask about the weather in any city using voice commands
const VoiceAssistant = () => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [weatherData, setWeatherData] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const recognitionRef = useRef(null);
  const synthRef = useRef(window.speechSynthesis);

  // Initialize Speech Recognition
  // Sets up the speech recognition instance and its event handlers
  // UseEffect()= Initializes Speech Recognition when component mounts.Sets up event listeners for voice recognition
  useEffect(() => {
    if ("webkitSpeechRecognition" in window || "SpeechRecognition" in window) {
      const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = "en-US";

      recognitionRef.current.onresult = async (event) => {
        const spokenText = event.results[0][0].transcript;
        setTranscript(spokenText);
        setIsListening(false);

        // Calls fetchWeather with the recognized speech text to get weather information
        await fetchWeather(spokenText);
      };

      // useRef()= Holds references to Speech Recognition and Speech Synthesis instances
      // Sets error state and stops listening on recognition error
      recognitionRef.current.onerror = (event) => {
        console.error("Speech recognition error:", event.error);
        setError(`Speech recognition error: ${event.error}`);
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    } else {
      setError(
        "Speech recognition not supported in this browser. Please use Chrome or Edge."
      );
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      synthRef.current.cancel();
    };
  }, []);

  // Resets states and starts speech recognition
  // startListening()= Initiates voice recognition session. Resets error, weatherData, and transcript states
  const startListening = () => {
    setError("");
    setWeatherData(null);
    setTranscript("");
    setIsListening(true);

    if (recognitionRef.current) {
      recognitionRef.current.start();
    }
  };

  // Stops speech recognition and updates listening state
  // stopListening()= Terminates voice recognition session. Updates isListening state
  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsListening(false);
  };

  // extractCity(text)= Parses spoken text to identify the city name using regex patterns
  const extractCity = (text) => {
    const lowerText = text.toLowerCase();

    // Common patterns for weather queries
    // Uses regex to identify city names in various query formats
    const patterns = [
      /weather in ([a-z\s]+)/i,
      /weather for ([a-z\s]+)/i,
      /weather at ([a-z\s]+)/i,
      /how is the weather in ([a-z\s]+)/i,
      /what's the weather in ([a-z\s]+)/i,
      /what is the weather in ([a-z\s]+)/i,
      /tell me the weather in ([a-z\s]+)/i,
      /how about ([a-z\s]+)/i,
      /will it rain in ([a-z\s]+)/i,
    ];

    for (let pattern of patterns) {
      const match = text.match(pattern);
      if (match && match[1]) {
        return match[1].trim();
      }
    }

    // If no pattern matches, assume the last word(s) might be the city
    const words = text.split(" ");
    if (words.length > 0) {
      return words[words.length - 1].replace(/[?.!]/g, "");
    }

    return null;
  };

  // fetchWeather(spokenText)= Sends recognized speech text to backend API to retrieve weather information for the identified city
  const fetchWeather = async (spokenText) => {
    setIsLoading(true);
    setError("");

    try {
      const city = extractCity(spokenText);

      if (!city) {
        throw new Error(
          'Could not identify the city. Please try saying "What\'s the weather in [city name]?"'
        );
      }

      const response = await axios.post("http://localhost:5000/api/weather", {
        query: spokenText,
        city: city,
      });

      // Sets the retrieved weather data into state
      setWeatherData(response.data);

      // speakWeather()= Converts weather data into spoken message using Speech Synthesis API
      speakWeather(response.data);
    } catch (err) {
      const errorMessage =
        err.response?.data?.error ||
        err.message ||
        "Failed to fetch weather data";
      setError(errorMessage);
      speak(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // Speak the weather information

  const speakWeather = (data) => {
    const { city, temperature, description, humidity, windSpeed, message } =
      data;

    const weatherMessage =
      message ||
      `The weather in ${city} is currently ${temperature} degrees Celsius with ${description}. ` +
        `Humidity is at ${humidity} percent and wind speed is ${windSpeed} meters per second.`;

    speak(weatherMessage);
  };

  // speak(text)= Uses Speech Synthesis API to vocalize the provided text. Manages speaking state
  const speak = (text) => {
    synthRef.current.cancel(); // Cancel any ongoing speech

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.volume = 1;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    synthRef.current.speak(utterance);
  };

  // Component UI rendering. Renders the voice assistant interface with microphone button, status text, transcript, weather data, error messages, and example queries
  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="glass-effect rounded-3xl shadow-2xl p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">
            🌤️ Weather Voice Assistant
          </h1>
          <p className="text-blue-100">Ask me about the weather in any city!</p>
        </div>

        {/* Microphone Button */}
        <div className="flex justify-center mb-8">
          <div className="relative">
            {isListening && (
              <div className="absolute inset-0 rounded-full bg-red-500 opacity-75 pulse-ring"></div>
            )}
            <button
              onClick={isListening ? stopListening : startListening}
              disabled={isLoading || isSpeaking}
              className={`relative z-10 w-24 h-24 rounded-full flex items-center justify-center text-white text-4xl transition-all duration-300 transform hover:scale-110 ${
                isListening
                  ? "bg-red-500 shadow-lg shadow-red-500/50"
                  : isLoading || isSpeaking
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-blue-500 hover:bg-blue-600 shadow-lg shadow-blue-500/50"
              }`}
            >
              {isListening ? "🎙️" : isLoading ? "⏳" : isSpeaking ? "🔊" : "🎤"}
            </button>
          </div>
        </div>

        {/* Status Text */}
        <div className="text-center mb-6">
          <p className="text-white text-lg font-medium">
            {isListening
              ? "Listening... Speak now!"
              : isLoading
              ? "Fetching weather data..."
              : isSpeaking
              ? "Speaking..."
              : "Click the microphone to start"}
          </p>
        </div>

        {/* Transcript */}
        {transcript && (
          <div className="bg-white/20 rounded-xl p-4 mb-4">
            <h3 className="text-white font-semibold mb-2">You said:</h3>
            <p className="text-blue-100">{transcript}</p>
          </div>
        )}

        {/* Weather Data */}
        {weatherData && (
          <div className="bg-white/20 rounded-xl p-6 mb-4">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-3xl font-bold text-white">
                  {weatherData.city}
                </h2>
                <p className="text-blue-100 capitalize">
                  {weatherData.description}
                </p>
              </div>
              <div className="text-right">
                <p className="text-5xl font-bold text-white">
                  {weatherData.temperature}°C
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 mt-4">
              <div className="bg-white/10 rounded-lg p-3 text-center">
                <p className="text-blue-100 text-sm">Feels Like</p>
                <p className="text-white text-xl font-semibold">
                  {weatherData.feelsLike}°C
                </p>
              </div>
              <div className="bg-white/10 rounded-lg p-3 text-center">
                <p className="text-blue-100 text-sm">Humidity</p>
                <p className="text-white text-xl font-semibold">
                  {weatherData.humidity}%
                </p>
              </div>
              <div className="bg-white/10 rounded-lg p-3 text-center">
                <p className="text-blue-100 text-sm">Wind</p>
                <p className="text-white text-xl font-semibold">
                  {weatherData.windSpeed} m/s
                </p>
              </div>
            </div>

            {weatherData.message && (
              <div className="mt-4 bg-blue-500/30 rounded-lg p-3">
                <p className="text-white">{weatherData.message}</p>
              </div>
            )}
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="bg-red-500/20 border border-red-500 rounded-xl p-4">
            <p className="text-white">
              <span className="font-semibold">Error:</span> {error}
            </p>
          </div>
        )}

        {/* Examples */}
        <div className="mt-6 bg-white/10 rounded-xl p-4">
          <h3 className="text-white font-semibold mb-2">Try saying:</h3>
          <ul className="text-blue-100 space-y-1 text-sm">
            <li>• "What's the weather in Mumbai?"</li>
            <li>• "How about Bangalore?"</li>
            <li>• "Tell me the weather in Pune"</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default VoiceAssistant;
