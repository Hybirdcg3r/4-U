// ===== CONFIGURATION =====
const WEATHER_API_KEY = 'JAWS543ERKH67S8LL49TZPNGQ';
const WEATHER_BASE_URL = 'https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline';

// ===== MYANMAR DATA =====
const MYANMAR_DAYS = {
    'Monday': 'တနင်္လာ', 'Tuesday': 'အင်္ဂါ', 'Wednesday': 'ဗုဒ္ဓဟူး',
    'Thursday': 'ကြာသပတေး', 'Friday': 'သောကြာ', 'Saturday': 'စနေ', 'Sunday': 'တနင်္ဂဆွေ'
};

const WEATHER_EMOJIS = {
    'clear-day': '☀️', 'clear-night': '🌙',
    'partly-cloudy-day': '⛅', 'partly-cloudy-night': '☁️',
    'cloudy': '☁️', 'rain': '🌧️',
    'showers-day': '🌦️', 'showers-night': '🌧️',
    'thunder-rain': '⛈️', 'thunder-showers-day': '⛈️',
    'snow': '❄️', 'fog': '🌫️', 'wind': '💨'
};

const POPULAR_LOCATIONS = {
    'yangon': { name: 'ရန်ကုန်', lat: 16.8661, lon: 96.1426 },
    'mandalay': { name: 'မန္တလေး', lat: 21.9588, lon: 96.0891 },
    'naypyidaw': { name: 'နေပြည်တော်', lat: 19.7500, lon: 96.1000 },
    'bagan': { name: 'ပုဂံ', lat: 21.1722, lon: 94.8605 },
    'taunggyi': { name: 'တောင်ကြီး', lat: 20.7892, lon: 97.0379 }
};

// ===== THEME MANAGEMENT =====
function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'green';
    const savedDark = localStorage.getItem('darkMode') === 'true';
    
    setTheme(savedTheme);
    if (savedDark) toggleDarkMode(true);
}

function setTheme(color) {
    document.documentElement.setAttribute('data-theme', color);
    localStorage.setItem('theme', color);
    
    // Update active state
    document.querySelectorAll('.color-btn').forEach(btn => {
        btn.classList.toggle('active', btn.classList.contains(color));
    });
}

function toggleDarkMode(force = null) {
    const isDark = force !== null ? force : !document.documentElement.hasAttribute('data-dark');
    
    if (isDark) {
        document.documentElement.setAttribute('data-dark', 'true');
        document.querySelector('.theme-btn').textContent = '☀️';
    } else {
        document.documentElement.removeAttribute('data-dark');
        document.querySelector('.theme-btn').textContent = '🌙';
    }
    
    localStorage.setItem('darkMode', isDark);
}

// ===== TOAST NOTIFICATIONS =====
function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
    toast.innerHTML = `<span>${icons[type]}</span><span>${message}</span>`;
    
    container.appendChild(toast);
    
    setTimeout(() => toast.remove(), 3000);
}

// ===== TAB SWITCHING =====
function switchTab(tab) {
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    
    event.target.classList.add('active');
    document.getElementById(`tab-${tab}`).classList.add('active');
}

// ===== GPS FUNCTIONS =====
function getGPS() {
    if (!navigator.geolocation) {
        showToast('ဤ browser သည် GPS ကို မထောက်ပံ့ပါ', 'error');
        return;
    }

    const btn = document.getElementById('btn-gps');
    const animation = document.getElementById('gps-animation');
    
    btn.classList.add('hidden');
    animation.classList.add('active');
    
    navigator.geolocation.getCurrentPosition(
        (position) => {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;
            
            document.getElementById('lat').value = lat;
            document.getElementById('lon').value = lon;
            
            // Validate Myanmar
            if (!isInMyanmar(lat, lon)) {
                showToast('မြန်မာနိုင်ငံထဲမှ တည်နေရာ ရွေးပါ', 'warning');
                resetGPS();
                return;
            }
            
            showMap(lat, lon);
            getLocationName(lat, lon);
            
            // Auto search after 1 second
            setTimeout(() => searchWeather(), 1000);
        },
        (error) => {
            let msg = 'GPS ရယူ၍ မရပါ';
            if (error.code === 1) msg = 'GPS ခွင့်ပြုချက် ပေးရန် လိုအပ်ပါသည်';
            else if (error.code === 2) msg = 'တည်နေရာ မရရှိပါ';
            else if (error.code === 3) msg = 'အချိန်ကုန်သွားပါသည်';
            
            showToast(msg, 'error');
            resetGPS();
        },
        { timeout: 10000, enableHighAccuracy: true }
    );
}

function resetGPS() {
    document.getElementById('btn-gps').classList.remove('hidden');
    document.getElementById('gps-animation').classList.remove('active');
}

function isInMyanmar(lat, lon) {
    return lat >= 9.5 && lat <= 28.5 && lon >= 92.0 && lon <= 101.5;
}

function showMap(lat, lon) {
    const mapUrl = `https://maps.google.com/maps?q=${lat},${lon}&z=15&output=embed`;
    document.getElementById('map-frame').src = mapUrl;
    document.getElementById('map-container').classList.remove('hidden');
}

function closeMap() {
    document.getElementById('map-container').classList.add('hidden');
}

async function getLocationName(lat, lon) {
    try {
        const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&accept-language=my`
        );
        const data = await response.json();
        
        const address = data.address;
        const parts = [];
        
        if (address.village) parts.push(address.village);
        else if (address.town) parts.push(address.town);
        else if (address.city) parts.push(address.city);
        
        if (address.county) parts.push(address.county);
        if (address.state) parts.push(address.state);
        
        const name = parts.join('၊ ') || data.display_name.split(',')[0];
        
        document.getElementById('manual-location').value = name;
        document.getElementById('location-display').textContent = name;
        
    } catch (e) {
        document.getElementById('location-display').textContent = `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
    }
}

// ===== POPULAR LOCATIONS =====
function getPopularLocation(key) {
    const loc = POPULAR_LOCATIONS[key];
    if (!loc) return;
    
    document.getElementById('lat').value = loc.lat;
    document.getElementById('lon').value = loc.lon;
    document.getElementById('manual-location').value = loc.name;
    
    showMap(loc.lat, loc.lon);
    document.getElementById('location-display').textContent = loc.name;
    
    searchWeather();
}

function useLastLocation() {
    const last = JSON.parse(localStorage.getItem('lastLocation') || '{}');
    if (!last.lat) {
        showToast('နောက်ဆုံး တည်နေရာ မရှိပါ', 'warning');
        return;
    }
    
    document.getElementById('lat').value = last.lat;
    document.getElementById('lon').value = last.lon;
    document.getElementById('manual-location').value = last.name || 'နောက်ဆုံး တည်နေရာ';
    
    showMap(last.lat, last.lon);
    searchWeather();
}

// ===== WEATHER SEARCH =====
async function searchManual() {
    const name = document.getElementById('manual-location').value;
    if (!name) {
        showToast('မြို့နာမည် ရိုက်ထည့်ပါ', 'warning');
        return;
    }
    
    // Geocode the name
    try {
        const response = await fetch(
            `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(name)}, Myanmar&format=json&limit=1`
        );
        const data = await response.json();
        
        if (!data || data.length === 0) {
            showToast('တည်နေရာ မတွေ့ပါ', 'error');
            return;
        }
        
        const lat = parseFloat(data[0].lat);
        const lon = parseFloat(data[0].lon);
        
        document.getElementById('lat').value = lat;
        document.getElementById('lon').value = lon;
        
        showMap(lat, lon);
        document.getElementById('location-display').textContent = data[0].display_name.split(',')[0];
        
        searchWeather();
        
    } catch (e) {
        showToast('တည်နေရာ ရှာဖွေရာမှာ ပြဿနာ ဖြစ်ပါတယ်', 'error');
    }
}

async function searchWeather() {
    const lat = document.getElementById('lat').value;
    const lon = document.getElementById('lon').value;
    const locationName = document.getElementById('manual-location').value || document.getElementById('location-display').textContent;
    
    if (!lat || !lon) {
        showToast('တည်နေရာ ရွေးချယ်ပါ', 'warning');
        return;
    }
    
    // Save to localStorage
    localStorage.setItem('lastLocation', JSON.stringify({ lat, lon, name: locationName }));
    
    // Show loading
    document.getElementById('search-section').classList.add('hidden');
    document.getElementById('welcome-card')?.classList.add('hidden');
    document.getElementById('loading').classList.remove('hidden');
    
    try {
        const weather = await fetchWeather(lat, lon, locationName);
        displayWeather(weather);
        showToast('ရာသီဥတု ရရှိပါပြီ!', 'success');
    } catch (e) {
        showToast('ရာသီဥတု data ရယူ၍ မရပါ: ' + e.message, 'error');
        resetSearch();
    }
}

async function fetchWeather(lat, lon, locationName) {
    const url = `${WEATHER_BASE_URL}/${lat},${lon}?unitGroup=metric&key=${WEATHER_API_KEY}&contentType=json`;
    
    const response = await fetch(url);
    if (!response.ok) throw new Error(`API Error: ${response.status}`);
    
    const data = await response.json();
    return formatWeatherData(data, locationName);
}

function formatWeatherData(data, locationName) {
    const current = data.currentConditions || data.days[0];
    const days = data.days;
    
    // Current
    const currentWeather = {
        location: locationName,
        time: new Date().toLocaleString('my-MM', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }),
        temp: current.temp,
        feelsLike: current.feelslike || current.temp,
        tempMax: days[0].tempmax,
        tempMin: days[0].tempmin,
        humidity: current.humidity,
        wind: current.windspeed,
        rainChance: current.precipprob || 0,
        visibility: current.visibility || 10,
        condition: translateCondition(current.conditions),
        emoji: getEmoji(current.icon),
        description: current.conditions
    };
    
    // Hourly (next 12 hours)
    const hourly = [];
    const now = new Date().getHours();
    for (let i = 0; i < 12 && i < days[0].hours.length; i++) {
        const hour = days[0].hours[now + i] || days[0].hours[i];
        if (hour) {
            hourly.push({
                time: `${hour.datetime.split(':')[0]}:၀၀`,
                temp: hour.temp,
                emoji: getEmoji(hour.icon)
            });
        }
    }
    
    // 7 Day Forecast
    const forecast = days.slice(1, 8).map(day => {
        const date = new Date(day.datetime);
        return {
            day: MYANMAR_DAYS[date.toLocaleDateString('en-US', { weekday: 'long' })],
            fullDate: date.toLocaleDateString('my-MM', { month: 'short', day: 'numeric' }),
            tempMax: day.tempmax,
            tempMin: day.tempmin,
            rainChance: day.precipprob || 0,
            emoji: getEmoji(day.icon),
            condition: translateCondition(day.conditions)
        };
    });
    
    // Advice
    const advice = generateAdvice(currentWeather);
    
    return {
        current: currentWeather,
        hourly,
        forecast,
        advice
    };
}

function translateCondition(condition) {
    const map = {
        'Clear': 'သာယာသော ရာသီဥတု',
        'Partially cloudy': 'တိမ်အနည်းငယ်',
        'Cloudy': 'တိမ်ထူ',
        'Rain': 'မိုးရွာ',
        'Rain, Partially cloudy': 'မိုးရွာသွန်းမှု',
        'Rain, Overcast': 'မိုးရွာ၊ တိမ်ဖုံး',
        'Overcast': 'တိမ်ဖုံးလွှမ်း',
        'Snow': 'ဆီးနှင်းကျ',
        'Thunderstorm': 'မိုးကြိုးပစ်'
    };
    return map[condition] || condition;
}

function getEmoji(icon) {
    return WEATHER_EMOJIS[icon] || '🌡️';
}

function generateAdvice(weather) {
    const tips = [];
    const tags = [];
    
    if (weather.rainChance > 70) {
        tips.push('🌧️ မိုးရွာမည် - ပျိုးထောင်ရန် မသင့်');
        tags.push('မိုးရွာလိမ့်မည်');
    } else if (weather.rainChance < 20 && weather.humidity < 60) {
        tips.push('💧 ရေလောင်းဖို့ အချိန်ကောင်းသည်');
        tags.push('ရေလိုအပ်');
    }
    
    if (weather.temp >= 20 && weather.temp <= 30 && weather.rainChance < 30) {
        tips.push('✅ မြေဩဇာထည့်ရန် အကောင်းဆုံး နေ့');
        tags.push('မြေဩဇာ');
    }
    
    if (weather.temp > 35) {
        tips.push('🔥 အပူချိန်မြင့် - နေ့လယ် ၁၁-၃ နာရီ အပြင်မထွက်ပါ');
        tips.push('🌱 အပင်များကို နံနက်အစောပိုင်း ရေလောင်းပါ');
        tags.push('အပူလှိုင်း');
    } else if (weather.temp < 15) {
        tips.push('❄️ အေးသောရာသီ - အပင်များကို ကာကွယ်ပါ');
        tags.push('အအေးဓာတ်');
    }
    
    if (weather.wind > 30) {
        tips.push('💨 လေတိုက်ပြင်းပါသည် - အပင်များ ခိုင်မာစေပါ');
        tags.push('လေပြင်း');
    }
    
    if (tips.length === 0) {
        tips.push('✅ ပုံမှန် စိုက်ပျိုးရေး လုပ်ငန်းစဉ်များ ဆက်လုပ်ပါ');
        tags.push('ပုံမှန်');
    }
    
    return { text: tips.join('\n\n'), tags };
}

// ===== DISPLAY WEATHER =====
function displayWeather(weather) {
    document.getElementById('loading').classList.add('hidden');
    document.getElementById('weather-result').classList.remove('hidden');
    
    const current = weather.current;
    
    // Header
    document.getElementById('result-location').textContent = `📍 ${current.location}`;
    document.getElementById('result-time').textContent = current.time;
    
    // Hero
    document.getElementById('temp-emoji').textContent = current.emoji;
    document.getElementById('temp-value').textContent = Math.round(current.temp);
    document.getElementById('temp-condition').textContent = current.condition;
    document.getElementById('feels-like').textContent = Math.round(current.feelsLike);
    
    // Details
    document.getElementById('temp-max').textContent = Math.round(current.tempMax);
    document.getElementById('temp-min').textContent = Math.round(current.tempMin);
    document.getElementById('humidity').textContent = Math.round(current.humidity);
    document.getElementById('wind').textContent = Math.round(current.wind);
    document.getElementById('rain-chance').textContent = Math.round(current.rainChance);
    document.getElementById('visibility').textContent = Math.round(current.visibility);
    
    // Hourly
    const hourlyContainer = document.getElementById('hourly-list');
    hourlyContainer.innerHTML = '';
    weather.hourly.forEach(h => {
        const div = document.createElement('div');
        div.className = 'hourly-item';
        div.innerHTML = `
            <div class="hourly-time">${h.time}</div>
            <div class="hourly-emoji">${h.emoji}</div>
            <div class="hourly-temp">${Math.round(h.temp)}°</div>
        `;
        hourlyContainer.appendChild(div);
    });
    
    // Forecast
    const forecastContainer = document.getElementById('forecast-list');
    forecastContainer.innerHTML = '';
    weather.forecast.forEach(day => {
        const rainEmoji = day.rainChance > 50 ? '🌧️' : day.rainChance > 20 ? '⛅' : '☀️';
        
        const div = document.createElement('div');
        div.className = 'forecast-day';
        div.innerHTML = `
            <div class="day-info">
                <div class="day-name">${day.day}</div>
                <div class="day-condition">${day.fullDate} · ${day.condition}</div>
            </div>
            <div class="day-temp-range">
                <div class="day-temp-high">${Math.round(day.tempMax)}°</div>
                <div class="day-temp-low">${Math.round(day.tempMin)}°</div>
                ${day.rainChance > 30 ? `<div class="day-rain">${day.rainChance}%</div>` : ''}
            </div>
            <div class="day-emoji">${day.emoji}</div>
        `;
        forecastContainer.appendChild(div);
    });
    
    // Advice
    document.getElementById('farming-advice').innerHTML = weather.advice.text.replace(/\n/g, '<br>');
    
    const tagsContainer = document.getElementById('advice-tags');
    tagsContainer.innerHTML = '';
    weather.advice.tags.forEach(tag => {
        const span = document.createElement('span');
        span.className = 'advice-tag';
        span.textContent = tag;
        tagsContainer.appendChild(span);
    });
    
    // Update favorites button
    updateFavoriteButton(current.location);
    
    // Update active users (simulated)
    document.getElementById('active-users').textContent = Math.floor(Math.random() * 500) + 100;
}

// ===== FAVORITES =====
function toggleFavorite() {
    const location = document.getElementById('result-location').textContent.replace('📍 ', '');
    const lat = document.getElementById('lat').value;
    const lon = document.getElementById('lon').value;
    
    let favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
    
    const exists = favorites.find(f => f.name === location);
    if (exists) {
        favorites = favorites.filter(f => f.name !== location);
        showToast('သိမ်းဆည်းမှု ဖယ်ရှားပြီးပါပြီ', 'success');
    } else {
        favorites.push({ name: location, lat, lon, temp: document.getElementById('temp-value').textContent });
        showToast('သိမ်းဆည်းပြီးပါပြီ!', 'success');
    }
    
    localStorage.setItem('favorites', JSON.stringify(favorites));
    updateFavoriteButton(location);
    renderFavorites();
}

function updateFavoriteButton(location) {
    const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
    const exists = favorites.find(f => f.name === location);
    const btn = document.querySelector('.btn-favorite');
    
    btn.textContent = exists ? '❤️' : '🤍';
    btn.classList.toggle('active', exists);
}

function renderFavorites() {
    const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
    const container = document.getElementById('favorites-list');
    
    if (favorites.length === 0) {
        container.innerHTML = '<p class="empty-state">မရှိသေးပါ</p>';
        return;
    }
    
    container.innerHTML = '';
    favorites.forEach(fav => {
        const div = document.createElement('div');
        div.className = 'favorite-item';
        div.onclick = () => loadFavorite(fav);
        div.innerHTML = `
            <button class="favorite-remove" onclick="event.stopPropagation(); removeFavorite('${fav.name}')">✕</button>
            <div class="favorite-icon">📍</div>
            <div class="favorite-name">${fav.name}</div>
            <div class="favorite-temp">${fav.temp || '--'}°C</div>
        `;
        container.appendChild(div);
    });
}

function loadFavorite(fav) {
    document.getElementById('lat').value = fav.lat;
    document.getElementById('lon').value = fav.lon;
    document.getElementById('manual-location').value = fav.name;
    
    showMap(fav.lat, fav.lon);
    document.getElementById('location-display').textContent = fav.name;
    
    searchWeather();
}

function removeFavorite(name) {
    let favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
    favorites = favorites.filter(f => f.name !== name);
    localStorage.setItem('favorites', JSON.stringify(favorites));
    renderFavorites();
    showToast('ဖယ်ရှားပြီးပါပြီ', 'success');
}

// ===== SHARE & RESET =====
async function shareWeather() {
    const location = document.getElementById('result-location').textContent;
    const temp = document.getElementById('temp-value').textContent;
    const condition = document.getElementById('temp-condition').textContent;
    
    const text = `${location}\n🌡️ ${temp}°C - ${condition}\n\nHappy Farmer မှ ရယူခဲ့သည်`;
    
    if (navigator.share) {
        await navigator.share({ title: 'Happy Farmer Weather', text });
    } else {
        await navigator.clipboard.writeText(text);
        showToast('ကူးယူထားပါပြီ!', 'success');
    }
}

function resetSearch() {
    document.getElementById('weather-result').classList.add('hidden');
    document.getElementById('loading').classList.add('hidden');
    document.getElementById('search-section').classList.remove('hidden');
    document.getElementById('welcome-card')?.classList.remove('hidden');
    document.getElementById('map-container').classList.add('hidden');
    
    resetGPS();
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function scrollToSearch() {
    document.getElementById('search-section').scrollIntoView({ behavior: 'smooth' });
}

function toggleForecast() {
    const container = document.getElementById('forecast-list');
    const btn = document.getElementById('forecast-toggle');
    
    if (container.style.maxHeight) {
        container.style.maxHeight = null;
        btn.textContent = 'အားလုံးကြည့်';
    } else {
        container.style.maxHeight = 'none';
        btn.textContent = 'လျှော့ကြည့်';
    }
}

// ===== INITIALIZE =====
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    renderFavorites();
    
    // Simulate active users
    document.getElementById('active-users').textContent = Math.floor(Math.random() * 500) + 100;
    
    // Update every 30 seconds
    setInterval(() => {
        document.getElementById('active-users').textContent = Math.floor(Math.random() * 500) + 100;
    }, 30000);
    
    console.log('🌾 Happy Farmer Web v2.0 loaded');
});
