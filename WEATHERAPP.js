const apiKey = "45ad0e4dd9fae0e0d73026c9b38e35db";

const cityInput = document.getElementById("city-input");
const searchBtn = document.getElementById("search-btn");
const geoBtn = document.getElementById("geo-btn");
const weatherResult = document.getElementById("weather-result");
const errorMessage = document.getElementById("error-message");

// Function: Convert City → Coordinates
async function getCoordsForCity(city) {
  const geoUrl = `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(city)}&limit=1&appid=${apiKey}`;
  const res = await fetch(geoUrl);
  const arr = await res.json();
  if (!arr.length) throw new Error("City not found");
  return { lat: arr[0].lat, lon: arr[0].lon, name: arr[0].name, country: arr[0].country };
}

// Function: Fetch Weather
async function fetchWeather(lat, lon, cityName = "") {
  const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Weather not available");
  const data = await res.json();

  weatherResult.innerHTML = `
    <h3>${cityName || data.name}, ${data.sys.country}</h3>
    <p><b>Temperature:</b> ${data.main.temp}°C</p>
    <p><b>Feels Like:</b> ${data.main.feels_like}°C</p>
    <p><b>Weather:</b> ${data.weather[0].description}</p>
    <p><b>Humidity:</b> ${data.main.humidity}%</p>
    <p><b>Wind Speed:</b> ${data.wind.speed} m/s</p>
  `;
  errorMessage.textContent = "";
}

// Search Button
searchBtn.addEventListener("click", async () => {
  try {
    const city = cityInput.value.trim();
    if (!city) return;
    const coords = await getCoordsForCity(city);
    fetchWeather(coords.lat, coords.lon, `${coords.name}, ${coords.country}`);
  } catch (err) {
    errorMessage.textContent = "City not found";
    weatherResult.innerHTML = "";
  }
});

// Use My Location
geoBtn.addEventListener("click", () => {
  if (!navigator.geolocation) {
    errorMessage.textContent = "Geolocation not supported";
    return;
  }
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      fetchWeather(pos.coords.latitude, pos.coords.longitude, "Your Location");
    },
    (err) => {
      errorMessage.textContent = "Unable to retrieve location: " + err.message;
    }
  );
});
