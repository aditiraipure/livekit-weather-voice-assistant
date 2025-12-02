// weatherAgent.js => Module to fetch and format weather data from OpenWeatherMap API. Uses axios for HTTP requests and dotenv for environment variable management
import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const OPENWEATHER_API_KEY = process.env.OPENWEATHERMAP_API_KEY;

//  An async arrow function is a modern JavaScript function written using the arrow syntax (=>) and marked with the async keyword. It allows you to use await inside the function to pause execution until a promise resolves.
export async function getWeatherForCity(city) {
  try {
    const response = await axios.get(
      "https://api.openweathermap.org/data/2.5/weather",
      {
        params: {
          q: city,
          appid: OPENWEATHER_API_KEY,
          units: "metric",
        },
      }
    );

    const data = response.data;

    // Returns a structured object containing relevant weather information.
    // try and catch blocks = error handling mechanism in JavaScript. Code inside the try block is executed, and if an error occurs, control is transferred to the catch block where the error can be handled appropriately.
    return {
      success: true,
      city: data.name,
      temperature: Math.round(data.main.temp),
      description: data.weather[0].description,
      humidity: data.main.humidity,
      windSpeed: data.wind.speed,
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.message || "Failed to fetch weather",
    };
  }
}

// Formats the weather data into a speech-friendly string.Takes the weather data object as input and returns a formatted string.
export function formatWeatherForSpeech(weatherData) {
  if (!weatherData.success) {
    return `Sorry, I couldn't fetch the weather data. ${weatherData.error}`;
  }

  const { city, temperature, description, humidity, windSpeed } = weatherData;

  let response = `The weather in ${city} is currently ${temperature} degrees Celsius with ${description}. `;

  if (temperature > 30) {
    response += "It's quite hot today! ";
  } else if (temperature < 10) {
    response += "It's cold outside, dress warmly! ";
  } else {
    response += "The temperature is pleasant. ";
  }

  if (description.includes("rain")) {
    response += "You might want to carry an umbrella! ";
  } else if (description.includes("clear") || description.includes("sunny")) {
    response += "It's a beautiful day! ";
  }

  return response;
}
// Exports the functions for use in other modules.
export default {
  getWeatherForCity,
  formatWeatherForSpeech,
};
