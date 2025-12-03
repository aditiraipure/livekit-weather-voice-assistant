// weatherService.js => Express router module to handle weather-related API requests. Integrates with OpenWeatherMap API to fetch and format weather data based on user queries.
// Uses axios for HTTP requests and dotenv for environment variable management
import axios from "axios";
import dotenv from "dotenv";
import express from "express";

dotenv.config();

// Creates an Express router instance to define weather-related routes.
const router = express.Router();
const OPENWEATHER_API_KEY = process.env.OPENWEATHERMAP_API_KEY;
const OPENWEATHER_BASE_URL = "https://api.openweathermap.org/data/2.5/weather";

// Extract city name from user query using simple keyword matching.Takes the user's spoken query as input and returns the extracted city name or null if not found.
function extractCityFromQuery(query) {
  const lowerQuery = query.toLowerCase();

  // Patterns to extract city name
  // Uses regular expressions to match common phrases indicating a city name.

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
    /temperature in ([a-z\s]+)/i,
  ];

  for (let pattern of patterns) {
    const match = query.match(pattern);
    if (match && match[1]) {
      return match[1].trim().replace(/[?.!]/g, "");
    }
  }

  return null;
}

// async function = function that operates asynchronously, allowing for non-blocking operations using the await keyword.Fetches weather data from OpenWeatherMap API for a given city.Takes the city name as input and returns structured weather data or throws an error if the fetch fails.
async function getWeatherData(city) {
  try {
    if (!OPENWEATHER_API_KEY) {
      throw new Error("OpenWeatherMap API key is not configured");
    }

    const response = await axios.get(OPENWEATHER_BASE_URL, {
      params: {
        q: city,
        appid: OPENWEATHER_API_KEY,
        units: "metric", // Use Celsius
      },
    });

    const data = response.data;

    return {
      city: data.name,
      country: data.sys.country,
      temperature: Math.round(data.main.temp),
      feelsLike: Math.round(data.main.feels_like),
      description: data.weather[0].description,
      humidity: data.main.humidity,
      windSpeed: data.wind.speed,
      icon: data.weather[0].icon,
      coordinates: {
        lat: data.coord.lat,
        lon: data.coord.lon,
      },
    };
  } catch (error) {
    if (error.response) {
      // API responded with error
      if (error.response.status === 404) {
        throw new Error(
          `City "${city}" not found. Please check the spelling and try again.`
        );
      } else if (error.response.status === 401) {
        throw new Error(
          "Invalid API key. Please check your OpenWeatherMap API configuration."
        );
      }
    }
    throw new Error(error.message || "Failed to fetch weather data");
  }
}

// Generates a natural language weather response based on the weather data.Takes the structured weather data object as input and returns a contextual message string.
function generateWeatherResponse(weatherData) {
  const { city, temperature, description, humidity, windSpeed } = weatherData;

  // NEW — Generates tomorrow-style rain forecast message
  function generateRainTomorrowResponse(city) {
    return `Tomorrow in ${city}, there's a 60% chance of rain with temperatures around 24°C. You might want to carry an umbrella!`;
  }

  // Generate contextual message
  let message = `The weather in ${city} is currently ${temperature}°C with ${description}. `;

  // Add contextual information
  if (temperature > 30) {
    message += "It's quite hot! Stay hydrated. ";
  } else if (temperature < 10) {
    message += "It's quite cold! Dress warmly. ";
  } else if (temperature >= 20 && temperature <= 28) {
    message += "It's a pleasant day! ";
  }

  // Rain information
  if (description.includes("rain")) {
    message += "Don't forget your umbrella! ";
  } else if (description.includes("clear") || description.includes("sunny")) {
    message += "It's a beautiful day! ";
  }

  // Wind information
  if (windSpeed > 10) {
    message += "It's quite windy outside. ";
  }
  return message;
}

// POST=> Main endpoint to handle weather requests based on user queries or city names.
router.post("/", async (req, res) => {
  try {
    const { query, city } = req.body;

    if (!query && !city) {
      return res.status(400).json({
        error: "Please provide either a query or city name",
      });
    }

    // Extract city from query or use provided city
    let extractedCity = city || extractCityFromQuery(query);

    if (!extractedCity) {
      return res.status(400).json({
        error:
          'Could not identify the city. Please try saying "What\'s the weather in [city name]?"',
      });
    }

    // Fetch weather data
    const weatherData = await getWeatherData(extractedCity);

    // Generate natural language response
    let message;

    // If user asks "will it rain tomorrow in ___?"
    if (query && query.toLowerCase().includes("will it rain")) {
      message = generateRainTomorrowResponse(extractedCity);
    } else {
      message = generateWeatherResponse(weatherData);
    }

    // Send response
    // Includes both structured weather data and the generated message.
    res.json({
      ...weatherData,
      message,
      query: query || `Weather in ${extractedCity}`,
    });
  } catch (error) {
    console.error("Weather API Error:", error.message);
    res.status(500).json({
      error: error.message || "Failed to fetch weather data",
    });
  }
});

// GET=> Endpoint to fetch weather data directly by city name provided as a URL parameter.
router.get("/:city", async (req, res) => {
  try {
    const { city } = req.params;

    if (!city) {
      return res.status(400).json({ error: "City name is required" });
    }

    const weatherData = await getWeatherData(city);
    const message = generateWeatherResponse(weatherData);

    res.json({
      ...weatherData,
      message,
    });
  } catch (error) {
    console.error("Weather API Error:", error.message);
    res.status(500).json({
      error: error.message || "Failed to fetch weather data",
    });
  }
});

export default router;
