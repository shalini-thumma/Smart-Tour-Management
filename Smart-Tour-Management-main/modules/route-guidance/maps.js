// ========================================
// MAPS & NAVIGATION MODULE
// Location display and route navigation
// ========================================

let map = null;
let markers = [];
let routeLayer = null;
let searchedLocation = null;   // Track the actual searched location separately

// ========== INITIALIZATION ==========
document.addEventListener('DOMContentLoaded', () => {
    // Initialize map when utilities section becomes active
    const observer = new MutationObserver(() => {
        const utilitySection = document.getElementById('utilities');
        if (utilitySection && utilitySection.classList.contains('active') && !map) {
            setTimeout(initMap, 100); // slight delay ensures the container is visible/sized
        }
    });

    const mainContent = document.getElementById('mainContent');
    if (mainContent) {
        observer.observe(mainContent, { attributes: true, subtree: true });
    }

    // Map search — Enter key
    const mapSearch = document.getElementById('mapSearch');
    if (mapSearch) {
        mapSearch.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                searchLocation();
            }
        });
    }

    // Search button — click (the "Get Directions" button doubles as a search trigger too,
    // but we add a dedicated Search button via JS if none exists)
    setupMapSearchButton();

    // Get directions button
    const getDirectionsBtn = document.getElementById('getDirections');
    if (getDirectionsBtn) {
        getDirectionsBtn.addEventListener('click', getDirections);
    }
});

/**
 * Wire up the Search button that's already in the HTML.
 * Also handles the case where the onclick in HTML might not call the right instance.
 */
function setupMapSearchButton() {
    const searchBtn = document.getElementById('mapSearchBtn');
    if (searchBtn) {
        // Re-attach the event listener (the inline onclick may conflict)
        searchBtn.replaceWith(searchBtn.cloneNode(true)); // remove old listeners
        const freshBtn = document.getElementById('mapSearchBtn');
        if (freshBtn) freshBtn.addEventListener('click', searchLocation);
    }
}

function initMap() {
    if (map) return; // already initialized
    try {
        // Initialize Leaflet map centered on a default location
        map = L.map('map').setView([20, 0], 2);

        // Add OpenStreetMap tiles
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
            maxZoom: 19
        }).addTo(map);

        // Invalidate size after a tick so the map renders correctly in the tab
        setTimeout(() => map.invalidateSize(), 200);

        console.log('Map initialized successfully');
    } catch (error) {
        console.error('Error initializing map:', error);
        Helpers.showNotification('Error loading map. Please check your connection.', 'error');
    }
}

async function searchLocation() {
    // Ensure map is ready
    if (!map) {
        initMap();
        await new Promise(r => setTimeout(r, 300));
    }

    const searchInput = document.getElementById('mapSearch');
    const searchTerm = searchInput ? searchInput.value.trim() : '';

    if (!searchTerm) {
        Helpers.showNotification('Please enter a location to search', 'error');
        return;
    }

    // Disable button and show loading
    const searchBtn = document.getElementById('mapSearchBtn');
    if (searchBtn) { searchBtn.disabled = true; searchBtn.textContent = '⏳ Searching...'; }

    try {
        // Use Nominatim API for geocoding
        const response = await fetch(
            `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchTerm)}&limit=1`,
            { headers: { 'Accept-Language': 'en' } }
        );

        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const results = await response.json();

        if (!results || results.length === 0) {
            Helpers.showNotification('Location not found. Try a different search term.', 'error');
            return;
        }

        const location = results[0];
        const lat = parseFloat(location.lat);
        const lon = parseFloat(location.lon);

        // Store as the searched location for directions
        searchedLocation = { lat, lon, name: location.display_name };

        // Clear previous markers
        markers.forEach(m => map.removeLayer(m));
        markers = [];

        // Remove previous route
        if (routeLayer) {
            map.removeLayer(routeLayer);
            routeLayer = null;
        }

        // Clear directions panel
        const directionsPanel = document.getElementById('directions');
        if (directionsPanel) directionsPanel.innerHTML = '';

        // Add new marker with a custom icon
        const destIcon = L.divIcon({
            className: '',
            html: `<div style="background:linear-gradient(135deg,#e53935,#c62828);color:white;font-size:20px;width:36px;height:36px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);display:flex;align-items:center;justify-content:center;box-shadow:0 3px 10px rgba(229,57,53,0.45);border:2px solid white;">
                     <span style="transform:rotate(45deg)">📍</span>
                   </div>`,
            iconSize: [36, 36],
            iconAnchor: [18, 36],
            popupAnchor: [0, -36]
        });

        const marker = L.marker([lat, lon], { icon: destIcon }).addTo(map);
        marker.bindPopup(`
            <div style="min-width:200px;padding:4px 0;">
                <strong style="font-size:14px;">${location.display_name.split(',').slice(0, 2).join(',')}</strong><br>
                <span style="font-size:12px;color:#666;">${location.display_name}</span>
            </div>
        `).openPopup();
        markers.push(marker);

        // Center map on location with a nice animation
        map.flyTo([lat, lon], 13, { animate: true, duration: 1.2 });

        // Show a directions hint
        if (directionsPanel) {
            directionsPanel.innerHTML = `
                <div style="background:rgba(102,126,234,0.08);border:1px solid rgba(102,126,234,0.25);border-radius:10px;padding:14px 16px;margin-top:12px;display:flex;align-items:center;gap:10px;">
                    <span style="font-size:22px;">📍</span>
                    <div>
                        <p style="font-weight:700;margin-bottom:2px;font-size:14px;">${location.display_name.split(',').slice(0, 2).join(',')}</p>
                        <p style="color:var(--text-muted);font-size:12px;margin:0;">Location found! Click <strong>Get Directions</strong> to route from your current location.</p>
                    </div>
                </div>
            `;
        }

        Helpers.showNotification('📍 Location found!', 'success');

    } catch (error) {
        console.error('Error searching location:', error);
        Helpers.showNotification('Error searching location. Please check your connection.', 'error');
    } finally {
        if (searchBtn) { searchBtn.disabled = false; searchBtn.textContent = '🔍 Search'; }
    }
}

async function getDirections() {
    if (!searchedLocation) {
        Helpers.showNotification('Please search for a destination first', 'error');
        return;
    }

    // Get user's current location
    if (!navigator.geolocation) {
        Helpers.showNotification('Geolocation is not supported by your browser', 'error');
        return;
    }

    const getDirectionsBtn = document.getElementById('getDirections');
    if (getDirectionsBtn) { getDirectionsBtn.disabled = true; getDirectionsBtn.textContent = '⏳ Getting route...'; }

    navigator.geolocation.getCurrentPosition(
        async (position) => {
            const userLat = position.coords.latitude;
            const userLon = position.coords.longitude;
            const destLat = searchedLocation.lat;
            const destLon = searchedLocation.lon;

            try {
                // Use OSRM for routing
                const response = await fetch(
                    `https://router.project-osrm.org/route/v1/driving/${userLon},${userLat};${destLon},${destLat}?overview=full&geometries=geojson`
                );

                const data = await response.json();

                if (data.code !== 'Ok' || !data.routes || data.routes.length === 0) {
                    Helpers.showNotification('Could not calculate route. Locations may be too far apart.', 'error');
                    return;
                }

                const route = data.routes[0];
                const coords = route.geometry.coordinates.map(c => [c[1], c[0]]);

                // Remove previous route
                if (routeLayer) {
                    map.removeLayer(routeLayer);
                }

                // Draw route
                routeLayer = L.polyline(coords, {
                    color: '#667eea',
                    weight: 5,
                    opacity: 0.8
                }).addTo(map);

                // Remove any previous user-location marker
                // (keep only destination marker = markers[0])
                markers.slice(1).forEach(m => map.removeLayer(m));
                markers = markers.slice(0, 1);

                // Add user location marker
                const userIcon = L.divIcon({
                    className: '',
                    html: `<div style="background:linear-gradient(135deg,#43e97b,#38f9d7);color:white;font-size:16px;width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 3px 10px rgba(67,233,123,0.5);border:2px solid white;">🧭</div>`,
                    iconSize: [32, 32],
                    iconAnchor: [16, 16]
                });
                const startMarker = L.marker([userLat, userLon], { icon: userIcon }).addTo(map);
                startMarker.bindPopup('<strong>📍 Your Location</strong>').openPopup();
                markers.push(startMarker);

                // Fit bounds to show entire route
                map.fitBounds(routeLayer.getBounds(), { padding: [40, 40] });

                // Display directions info
                const distance = (route.distance / 1000).toFixed(1);
                const duration = Math.round(route.duration / 60);
                const hours = Math.floor(duration / 60);
                const mins = duration % 60;
                const timeStr = hours > 0 ? `${hours}h ${mins}min` : `${mins} min`;

                const directionsPanel = document.getElementById('directions');
                if (directionsPanel) {
                    directionsPanel.innerHTML = `
                        <div style="background:var(--bg-card);border:1px solid var(--border-color);padding:18px;border-radius:12px;margin-top:16px;">
                            <h4 style="margin-bottom:14px;font-size:15px;display:flex;align-items:center;gap:8px;">
                                <span style="font-size:20px;">🛣️</span> Route Information
                            </h4>
                            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:14px;">
                                <div style="background:rgba(102,126,234,0.08);border-radius:10px;padding:14px;text-align:center;">
                                    <p style="font-size:22px;font-weight:800;background:var(--primary-gradient);-webkit-background-clip:text;-webkit-text-fill-color:transparent;">${distance} km</p>
                                    <p style="font-size:12px;color:var(--text-muted);margin:0;">Total Distance</p>
                                </div>
                                <div style="background:rgba(67,233,123,0.08);border-radius:10px;padding:14px;text-align:center;">
                                    <p style="font-size:22px;font-weight:800;color:#43e97b;">${timeStr}</p>
                                    <p style="font-size:12px;color:var(--text-muted);margin:0;">Driving Time</p>
                                </div>
                            </div>
                            <div style="background:rgba(229,57,53,0.06);border-left:3px solid var(--mmt-red);border-radius:6px;padding:10px 14px;">
                                <p style="font-size:12px;color:var(--text-secondary);margin:0;">
                                    🚗 Route plotted from your current location to <strong>${searchedLocation.name.split(',').slice(0, 2).join(',')}</strong>
                                </p>
                            </div>
                        </div>
                    `;
                }

                Helpers.showNotification('🛣️ Directions calculated!', 'success');
            } catch (error) {
                console.error('Error calculating route:', error);
                Helpers.showNotification('Error calculating route. Please try again.', 'error');
            } finally {
                if (getDirectionsBtn) { getDirectionsBtn.disabled = false; getDirectionsBtn.textContent = 'Get Directions'; }
            }
        },
        (error) => {
            console.error('Geolocation error:', error);
            if (getDirectionsBtn) { getDirectionsBtn.disabled = false; getDirectionsBtn.textContent = 'Get Directions'; }

            let msg = 'Could not get your location.';
            if (error.code === error.PERMISSION_DENIED) {
                msg = 'Location permission denied. Please allow location access in your browser.';
            } else if (error.code === error.TIMEOUT) {
                msg = 'Location request timed out. Please try again.';
            }
            Helpers.showNotification(msg, 'error');
        },
        { timeout: 10000, enableHighAccuracy: false }
    );
}

// Export functions
window.searchLocation = searchLocation;
window.getDirections = getDirections;
window.initMap = initMap;
