// ========================================
// UNIFIED SEARCH MODULE
// Cross-section search for destinations and hotels
// ========================================

// Global search state
let currentSearchLocation = '';

// Initialize unified search
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        setupUnifiedSearch();
    }, 1500); // Wait for destinations and hotels to load
});

function setupUnifiedSearch() {
    // Create a global search bar
    const heroSection = document.querySelector('.hero-content');
    if (heroSection && !document.getElementById('globalSearchBar')) {
        const searchBar = document.createElement('div');
        searchBar.id = 'globalSearchBar';
        searchBar.innerHTML = `
            <div style="max-width: 600px; margin: 32px auto 0;">
                <div style="position: relative;">
                    <input 
                        type="text" 
                        id="globalLocationSearch" 
                        class="form-control" 
                        placeholder="🔍 Search destinations & hotels (e.g., Paris, Tokyo, Bali...)"
                        style="padding: 16px 50px 16px 20px; font-size: 16px; border-radius: 12px;">
                    <button 
                        onclick="clearGlobalSearch()" 
                        id="clearSearchBtn" 
                        style="position: absolute; right: 12px; top: 50%; transform: translateY(-50%); background: none; border: none; color: var(--text-muted); cursor: pointer; font-size: 20px; display: none;"
                        title="Clear search">
                        ✕
                    </button>
                </div>
                <div id="searchResults" style="margin-top: 12px; color: var(--text-secondary); font-size: 14px;"></div>
            </div>
        `;
        heroSection.appendChild(searchBar);

        // Add event listener
        const input = document.getElementById('globalLocationSearch');
        input.addEventListener('input', handleGlobalSearch);
    }

    // Also link the existing search fields
    linkExistingSearchFields();
}

function handleGlobalSearch(e) {
    const searchTerm = e.target.value.trim();
    const clearBtn = document.getElementById('clearSearchBtn');
    const resultsDiv = document.getElementById('searchResults');

    // Show/hide clear button
    if (searchTerm) {
        clearBtn.style.display = 'block';
    } else {
        clearBtn.style.display = 'none';
    }

    currentSearchLocation = searchTerm;

    if (searchTerm) {
        // Filter both destinations and hotels
        filterByLocation(searchTerm);

        // Update results message
        const destCount = document.querySelectorAll('#destinationsGrid .destination-card').length;
        const hotelCount = document.querySelectorAll('#hotelsGrid .hotel-card').length;

        resultsDiv.innerHTML = `
            <span style="font-weight: 500;">Showing results for "${searchTerm}"</span>: 
            ${destCount} destination${destCount !== 1 ? 's' : ''}, 
            ${hotelCount} hotel${hotelCount !== 1 ? 's' : ''}
        `;

        // Scroll to destinations section
        const destinationsSection = document.getElementById('destinations');
        if (destinationsSection) {
            destinationsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    } else {
        // Reset filters
        resetAllFilters();
        resultsDiv.innerHTML = '';
    }
}

function filterByLocation(location) {
    const searchLower = location.toLowerCase();

    // Filter destinations
    if (AppState.destinations && AppState.destinations.length > 0) {
        const filteredDest = AppState.destinations.filter(dest =>
            dest.name.toLowerCase().includes(searchLower) ||
            dest.location.toLowerCase().includes(searchLower) ||
            dest.description.toLowerCase().includes(searchLower) ||
            dest.category.toLowerCase().includes(searchLower)
        );

        if (window.renderDestinations) {
            window.renderDestinations(filteredDest);
        }
    }

    // Filter hotels
    if (AppState.hotels && AppState.hotels.length > 0) {
        const filteredHotels = AppState.hotels.filter(hotel =>
            hotel.name.toLowerCase().includes(searchLower) ||
            hotel.location.toLowerCase().includes(searchLower) ||
            hotel.city.toLowerCase().includes(searchLower) ||
            hotel.description.toLowerCase().includes(searchLower)
        );

        if (window.renderHotels) {
            window.renderHotels(filteredHotels);
        }
    }
}

function resetAllFilters() {
    // Reset destinations
    if (AppState.destinations && window.renderDestinations) {
        window.renderDestinations(AppState.destinations);
    }

    // Reset hotels
    if (AppState.hotels && window.renderHotels) {
        window.renderHotels(AppState.hotels);
    }

    // Clear individual search fields
    const destSearch = document.getElementById('destinationSearch');
    const hotelSearch = document.getElementById('hotelSearch');
    const locationFilter = document.getElementById('locationFilter');
    const categoryFilter = document.getElementById('categoryFilter');
    const priceFilter = document.getElementById('priceFilter');
    const ratingFilter = document.getElementById('ratingFilter');

    if (destSearch) destSearch.value = '';
    if (hotelSearch) hotelSearch.value = '';
    if (locationFilter) locationFilter.value = '';
    if (categoryFilter) categoryFilter.value = '';
    if (priceFilter) priceFilter.value = '';
    if (ratingFilter) ratingFilter.value = '';
}

function clearGlobalSearch() {
    const input = document.getElementById('globalLocationSearch');
    if (input) {
        input.value = '';
        input.dispatchEvent(new Event('input'));
        input.focus();
    }
}

function linkExistingSearchFields() {
    // Make existing destination search also filter hotels
    const destSearch = document.getElementById('destinationSearch');
    if (destSearch) {
        destSearch.addEventListener('input', (e) => {
            if (e.target.value) {
                syncSearchToGlobal(e.target.value);
            }
        });
    }

    // Make existing hotel search also filter destinations
    const hotelSearch = document.getElementById('hotelSearch');
    if (hotelSearch) {
        hotelSearch.addEventListener('input', (e) => {
            if (e.target.value) {
                syncSearchToGlobal(e.target.value);
            }
        });
    }

    // Location filter should filter both sections
    const locationFilter = document.getElementById('locationFilter');
    if (locationFilter) {
        locationFilter.addEventListener('change', (e) => {
            if (e.target.value) {
                syncSearchToGlobal(e.target.value);
            }
        });
    }
}

function syncSearchToGlobal(value) {
    const globalInput = document.getElementById('globalLocationSearch');
    if (globalInput && !globalInput.value) {
        globalInput.value = value;
        globalInput.dispatchEvent(new Event('input'));
    }
}

// Export functions
window.clearGlobalSearch = clearGlobalSearch;
window.filterByLocation = filterByLocation;
window.currentSearchLocation = currentSearchLocation;
