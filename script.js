const apiKey = "094b545dde613af5667ba10639a224f8";

// Get latitude and longitude from city name
async function getCoordinates(city) {
  const geoUrl = `https://api.openweathermap.org/geo/1.0/direct?q=${city}&limit=1&appid=${apiKey}`;
  const response = await fetch(geoUrl);

  if (!response.ok) {
    throw new Error("Could not get location coordinates");
  }

  const data = await response.json();

  if (data.length === 0) {
    throw new Error("City not found");
  }

  return {
    lat: data[0].lat,
    lon: data[0].lon,
    name: data[0].name,
    country: data[0].country,
  };
}

// Get weather data using latitude and longitude
async function getWeather(lat, lon) {
  const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
  const response = await fetch(weatherUrl);

  if (!response.ok) {
    throw new Error("Could not get weather data");
  }

  return await response.json();
}

// Show weather info on the page
function showWeather(data, location) {
  document.getElementById("city-name").textContent = `${location.name}, ${location.country}`;
  document.getElementById("temperature").textContent = Math.round(data.main.temp);
  document.getElementById("condition").textContent = data.weather[0].main;
  document.getElementById("wind-speed").textContent = `Wind Speed: ${data.wind.speed} m/s`;
  document.getElementById("humidity").textContent = `Humidity: ${data.main.humidity}%`;

  document.getElementById("weather-display").style.display = "block";
}

// Show or hide loading and error messages
function toggleDisplay(id, show, message = "") {
  const element = document.getElementById(id);
  element.style.display = show ? "block" : "none";
  if (message) element.textContent = message;
}

// Search function called on click or Enter key
async function searchWeather() {
  const city = document.getElementById("location-input").value.trim();

  if (city === "") {
    toggleDisplay("error", true, "Please enter a city name");
    return;
  }

  toggleDisplay("loading", true);
  toggleDisplay("error", false);
  document.getElementById("weather-display").style.display = "none";

  try {
    const location = await getCoordinates(city);
    const weatherData = await getWeather(location.lat, location.lon);
    showWeather(weatherData, location);
  } catch (error) {
    toggleDisplay("error", true, "City not found. Please try again.");
  } finally {
    toggleDisplay("loading", false);
  }
}

// Event listener for Search button click
document.getElementById("search-button").addEventListener("click", searchWeather);

// Event listener for Enter key in input field
document.getElementById("location-input").addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    searchWeather();
  }
});
