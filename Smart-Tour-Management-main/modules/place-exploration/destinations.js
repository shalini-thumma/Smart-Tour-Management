// ========================================
// DESTINATIONS MODULE
// Complete tourist guide with destination flow
// ========================================

let allDestinations = [];

// ─── Place category icons ─────────────────────────────────────────────────────
const PLACE_ICONS = ['🏛️', '🎨', '⛪', '🌉', '🏔️', '🎭', '🌊', '🛕', '🏖️', '🌸', '🎪', '🗿', '🏯', '🌋', '🦁', '🌿', '🍜', '🎠', '🏟️', '🗼'];

// ─── Top-place detail tips per highlight index ────────────────────────────────
function getPlaceTip(category) {
    const tips = {
        beach:     ['Best visited at sunrise for peaceful waves', 'Bring sunscreen & stay hydrated', 'Great spot for snorkelling', 'Try fresh seafood nearby'],
        mountain:  ['Hire a local guide for treks', 'Best in early morning light', 'Carry warm clothing', 'Photography hotspot at golden hour'],
        city:      ['Explore by public transit', 'Book tickets in advance', 'Visit on weekdays to avoid crowds', 'Try local street food nearby'],
        cultural:  ['Dress modestly for religious sites', 'Hire an audio guide', 'Best visited in morning', 'Buy local handicrafts nearby'],
        adventure: ['Safety gear is mandatory', 'Book with certified operators', 'Best in dry season', 'Check weather before visiting']
    };
    return tips[category] || tips.city;
}

// ========== INITIALIZATION ==========
document.addEventListener('DOMContentLoaded', () => {
    loadDestinationsFromFile();
    initDestinationFilters();
});

async function loadDestinationsFromFile() {
    try {
        const response = await fetch('data/all-destinations.json');
        if (!response.ok) throw new Error('Failed to load destinations');

        allDestinations = await response.json();
        AppState.destinations = allDestinations;

        renderDestinations(allDestinations);
        populateLocationFilter();
        populateBudgetDestinations();

        window.dispatchEvent(new CustomEvent('destinationsLoaded', { detail: allDestinations }));
        console.log(`✅ Loaded ${allDestinations.length} destinations`);
    } catch (error) {
        console.error('Error loading destinations:', error);
        showNotification('Error loading destinations. Please refresh the page.', 'error');
    }
}

function initDestinationFilters() {
    const searchInput  = document.getElementById('destinationSearch');
    const categoryFilter = document.getElementById('categoryFilter');

    if (searchInput)    searchInput.addEventListener('input', filterDestinations);
    if (categoryFilter) categoryFilter.addEventListener('change', filterDestinations);
}

function populateLocationFilter() {
    const locationFilter = document.getElementById('locationFilter');
    if (!locationFilter) return;

    const countries = [...new Set(allDestinations.map(d => d.location))].sort();
    locationFilter.innerHTML = '<option value="">All Locations</option>';
    countries.forEach(country => {
        const option = document.createElement('option');
        option.value = country;
        option.textContent = country;
        locationFilter.appendChild(option);
    });
    locationFilter.addEventListener('change', filterDestinations);
}

function populateBudgetDestinations() {
    const selects = [
        document.getElementById('budgetDestination'),
        document.getElementById('homeBudgetDestination'),
        document.getElementById('homeSimDestination'),
        document.getElementById('heroBudgetDest'),
        document.getElementById('heroSimDest')
    ].filter(Boolean);

    if (selects.length === 0) return;

    const topDestinations = [...allDestinations]
        .sort((a, b) => b.reviews - a.reviews)
        .slice(0, 100);

    const placeholders = {
        budgetDestination:    'Select a destination',
        homeBudgetDestination:'Select a destination',
        homeSimDestination:   'Select destination',
        heroBudgetDest:       'Select destination',
        heroSimDest:          'Select destination'
    };

    selects.forEach(sel => {
        const ph = placeholders[sel.id] || 'Select a destination';
        sel.innerHTML = '';
        const first = document.createElement('option');
        first.value = '';
        first.textContent = ph;
        sel.appendChild(first);
        topDestinations.forEach(dest => {
            const option = document.createElement('option');
            option.value = dest.id;
            option.textContent = `${dest.name}, ${dest.location}`;
            sel.appendChild(option);
        });
    });
}

function filterDestinations() {
    const searchTerm = (document.getElementById('destinationSearch')?.value || '').toLowerCase();
    const location   = document.getElementById('locationFilter')?.value || '';
    const category   = document.getElementById('categoryFilter')?.value || '';

    let filtered = AppState.destinations;

    if (searchTerm) {
        filtered = filtered.filter(d =>
            d.name.toLowerCase().includes(searchTerm) ||
            d.location.toLowerCase().includes(searchTerm) ||
            d.description.toLowerCase().includes(searchTerm)
        );
    }
    if (location) filtered = filtered.filter(d => d.location === location);
    if (category) filtered = filtered.filter(d => d.category === category);

    renderDestinations(filtered);
}

// ──────────────────────────────── RENDER GRID ─────────────────────────────────
function renderDestinations(destinations) {
    const grid = document.getElementById('destinationsGrid');
    if (!grid) return;

    if (destinations.length === 0) {
        grid.innerHTML = `
            <div style="grid-column:1/-1; text-align:center; padding:80px 20px;">
                <div style="font-size:52px; margin-bottom:16px;">🗺️</div>
                <h3 style="font-size:20px; margin-bottom:8px;">No destinations found</h3>
                <p style="color:var(--text-secondary);">Try a different search term or filter.</p>
            </div>`;
        return;
    }

    grid.innerHTML = destinations.map(dest => `
        <div class="destination-card fade-in-up" onclick="showDestinationDetail('${dest.id}')">
            <img src="${dest.image}" alt="${dest.name}" class="card-image" loading="lazy"
                 onerror="this.style.background='linear-gradient(135deg,#e53935,#667eea)'">
            <span class="card-category-badge">${dest.category}</span>
            <div class="card-body">
                <h3 class="card-title">${dest.name}</h3>
                <p class="card-location">📍 ${dest.location}</p>
                <div class="card-footer">
                    <span class="card-price">${Helpers.formatCurrency(dest.avgCost)}<small style="-webkit-text-fill-color:rgba(255,255,255,0.5); font-size:11px; font-weight:500">/person</small></span>
                    <span class="card-rating">⭐ ${dest.rating}</span>
                </div>
            </div>
        </div>
    `).join('');
}

// ──────────────────────────────── DESTINATION DETAIL ─────────────────────────
function showDestinationDetail(destId) {
    const destination = AppState.destinations.find(d => d.id === destId);
    if (!destination) return;

    const modal     = document.getElementById('destinationModal');
    const detailDiv = document.getElementById('destinationDetail');

    const tips = getPlaceTip(destination.category);

    // Budget estimates
    const daily = Math.round(destination.avgCost / 7);
    const hotels = (AppState.hotels || []).filter(h => h.destinationId === destId);
    const cheapestHotel = hotels.sort((a, b) => a.pricePerNight - b.pricePerNight)[0];

    detailDiv.innerHTML = `
        <div class="destination-detail">
            <!-- Hero Image -->
            <div style="position:relative; margin-bottom:28px;">
                <img src="${destination.image}" alt="${destination.name}"
                     style="width:100%; height:320px; object-fit:cover; border-radius:14px;"
                     onerror="this.style.background='linear-gradient(135deg,#e53935,#667eea)'">
                <div style="position:absolute; inset:0; background:linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 60%); border-radius:14px;"></div>
                <div style="position:absolute; bottom:0; left:0; right:0; padding:20px 24px;">
                    <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap; margin-bottom:6px;">
                        <span style="background:var(--primary-gradient); color:white; font-size:11px; font-weight:700; padding:4px 12px; border-radius:20px; text-transform:uppercase; letter-spacing:0.06em;">${destination.category}</span>
                        <span style="background:rgba(0,0,0,0.5); color:var(--mmt-gold); font-size:12px; padding:4px 10px; border-radius:20px; backdrop-filter:blur(8px);">⭐ ${destination.rating} (${destination.reviews} reviews)</span>
                    </div>
                    <h2 style="font-size:28px; font-weight:800; color:white; margin:0;">${destination.name}, ${destination.location}</h2>
                </div>
            </div>

            <!-- Quick Stats Row -->
            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(140px,1fr)); gap:12px; margin-bottom:28px;">
                <div style="background:var(--bg-card); border:1px solid var(--border-color); border-radius:12px; padding:16px; text-align:center;">
                    <p style="font-size:11px; font-weight:700; color:var(--mmt-red); text-transform:uppercase; margin-bottom:6px; letter-spacing:0.05em;">Avg Cost</p>
                    <p style="font-size:20px; font-weight:800; background:var(--primary-gradient); -webkit-background-clip:text; -webkit-text-fill-color:transparent;">${Helpers.formatCurrency(destination.avgCost)}</p>
                    <p style="font-size:11px; color:var(--text-muted);">per person</p>
                </div>
                <div style="background:var(--bg-card); border:1px solid var(--border-color); border-radius:12px; padding:16px; text-align:center;">
                    <p style="font-size:11px; font-weight:700; color:var(--mmt-red); text-transform:uppercase; margin-bottom:6px; letter-spacing:0.05em;">Daily Budget</p>
                    <p style="font-size:20px; font-weight:800;">${Helpers.formatCurrency(daily)}</p>
                    <p style="font-size:11px; color:var(--text-muted);">per day</p>
                </div>
                ${cheapestHotel ? `
                <div style="background:var(--bg-card); border:1px solid var(--border-color); border-radius:12px; padding:16px; text-align:center;">
                    <p style="font-size:11px; font-weight:700; color:var(--mmt-red); text-transform:uppercase; margin-bottom:6px; letter-spacing:0.05em;">Stays From</p>
                    <p style="font-size:20px; font-weight:800;">${Helpers.formatCurrency(cheapestHotel.pricePerNight)}</p>
                    <p style="font-size:11px; color:var(--text-muted);">per night</p>
                </div>` : ''}
                <div style="background:var(--bg-card); border:1px solid var(--border-color); border-radius:12px; padding:16px; text-align:center;">
                    <p style="font-size:11px; font-weight:700; color:var(--mmt-red); text-transform:uppercase; margin-bottom:6px; letter-spacing:0.05em;">Hotels</p>
                    <p style="font-size:20px; font-weight:800;">${hotels.length}</p>
                    <p style="font-size:11px; color:var(--text-muted);">available</p>
                </div>
            </div>

            <!-- Description -->
            <p style="color:var(--text-secondary); margin-bottom:24px; line-height:1.8; font-size:15px;">${destination.description}</p>

            <!-- Best Time to Visit -->
            <div style="background:linear-gradient(135deg, rgba(229,57,53,0.08) 0%, rgba(102,126,234,0.08) 100%); border:1px solid rgba(229,57,53,0.2); border-radius:14px; padding:18px 20px; margin-bottom:28px; display:flex; align-items:center; gap:14px; flex-wrap:wrap;">
                <span style="font-size:36px;">📅</span>
                <div>
                    <p style="font-size:12px; font-weight:700; color:var(--mmt-red); text-transform:uppercase; letter-spacing:0.05em; margin-bottom:4px;">Best Time to Visit</p>
                    <p style="font-size:18px; font-weight:700;">${destination.bestTime}</p>
                </div>
            </div>

            <!-- Top Places to Explore — THE TOURIST GUIDE SECTION -->
            <div style="margin-bottom:32px;">
                <div style="display:flex; align-items:center; gap:10px; margin-bottom:18px;">
                    <span style="font-size:24px;">📍</span>
                    <div>
                        <h3 style="font-size:20px; font-weight:800; margin:0;">Top Places to Explore in ${destination.name}</h3>
                        <p style="font-size:13px; color:var(--text-muted); margin-top:3px;">Must-see attractions for every traveller</p>
                    </div>
                </div>
                <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(220px, 1fr)); gap:14px;">
                    ${destination.highlights.map((place, i) => {
                        const tip = tips[i % tips.length];
                        const icon = PLACE_ICONS[i % PLACE_ICONS.length];
                        return `
                        <div style="background:var(--bg-card); border:1px solid var(--border-color); border-radius:14px; padding:18px 16px; transition:all 0.25s; cursor:pointer;"
                             onmouseover="this.style.borderColor='rgba(229,57,53,0.4)'; this.style.background='rgba(229,57,53,0.04)';"
                             onmouseout="this.style.borderColor=''; this.style.background='var(--bg-card)';"
                             onclick="explorePlace('${place}', '${destination.name}')">
                            <div style="display:flex; align-items:center; gap:10px; margin-bottom:10px;">
                                <span style="font-size:26px; width:42px; height:42px; background:rgba(229,57,53,0.1); border-radius:10px; display:flex; align-items:center; justify-content:center; flex-shrink:0;">${icon}</span>
                                <div>
                                    <p style="font-weight:700; font-size:14px; line-height:1.3;">${place}</p>
                                    <span style="font-size:10px; background:rgba(67,233,123,0.12); color:#43e97b; padding:2px 8px; border-radius:6px; font-weight:600;">Must Visit</span>
                                </div>
                            </div>
                            <p style="font-size:12px; color:var(--text-muted); line-height:1.6;">💡 ${tip}</p>
                            <div style="margin-top:10px; padding-top:10px; border-top:1px solid var(--border-color);">
                                <button class="btn btn-mmt-outline" style="font-size:11px; padding:4px 12px;" onclick="event.stopPropagation(); explorePlace('${place}', '${destination.name}')">
                                    🗺️ View on Map
                                </button>
                            </div>
                        </div>`;
                    }).join('')}
                </div>
            </div>

            <!-- Travel Tips Strip -->
            <div style="background:linear-gradient(135deg, rgba(67,233,123,0.06) 0%, rgba(56,249,215,0.06) 100%); border:1px solid rgba(67,233,123,0.18); border-radius:14px; padding:18px 20px; margin-bottom:28px;">
                <h4 style="font-size:14px; font-weight:700; color:#43e97b; text-transform:uppercase; letter-spacing:0.05em; margin-bottom:12px;">🌟 Traveller Tips for ${destination.name}</h4>
                <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(200px,1fr)); gap:10px;">
                    <div style="display:flex; gap:8px; align-items:flex-start;">
                        <span style="flex-shrink:0;">💱</span>
                        <p style="font-size:12px; color:var(--text-secondary); line-height:1.6;">Always carry some local currency for small vendors and street food.</p>
                    </div>
                    <div style="display:flex; gap:8px; align-items:flex-start;">
                        <span style="flex-shrink:0;">🚕</span>
                        <p style="font-size:12px; color:var(--text-secondary); line-height:1.6;">Use ride-hailing apps or pre-negotiated taxis for safe travel.</p>
                    </div>
                    <div style="display:flex; gap:8px; align-items:flex-start;">
                        <span style="flex-shrink:0;">📸</span>
                        <p style="font-size:12px; color:var(--text-secondary); line-height:1.6;">Visit iconic spots at sunrise for fewer crowds and better light.</p>
                    </div>
                    <div style="display:flex; gap:8px; align-items:flex-start;">
                        <span style="flex-shrink:0;">🏥</span>
                        <p style="font-size:12px; color:var(--text-secondary); line-height:1.6;">Get travel insurance — it's worth it for medical emergencies.</p>
                    </div>
                </div>
            </div>

            <!-- Complete Travel Guide Flow -->
            <div style="background:linear-gradient(135deg, rgba(229,57,53,0.05) 0%, rgba(102,126,234,0.05) 100%); border:1px solid rgba(229,57,53,0.15); border-radius:16px; padding:20px; margin-bottom:28px;">
                <h4 style="font-size:16px; font-weight:800; margin-bottom:16px; display:flex; align-items:center; gap:8px;">
                    <span style="font-size:20px;">🎯</span> Complete Your Trip Planning
                </h4>
                <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(200px,1fr)); gap:12px; margin-bottom:16px;">
                    <button class="btn btn-mmt" onclick="viewHotelsForDestination('${destination.id}', '${destination.name}')" style="display:flex; align-items:center; gap:8px; justify-content:center;">
                        <span style="font-size:18px;">🏨</span>
                        <span>Find Hotels</span>
                    </button>
                    <button class="btn btn-mmt-outline" onclick="planBudgetForDest('${destination.id}')" style="display:flex; align-items:center; gap:8px; justify-content:center;">
                        <span style="font-size:18px;">💰</span>
                        <span>Plan Budget</span>
                    </button>
                    <button class="btn btn-outline" onclick="findSimForDest('${destination.id}')" style="display:flex; align-items:center; gap:8px; justify-content:center;">
                        <span style="font-size:18px;">📱</span>
                        <span>SIM Shop</span>
                    </button>
                </div>
                <div style="display:flex; gap:8px; flex-wrap:wrap;">
                    <button class="btn btn-ghost" onclick="openUtilitiesMap('${destination.name}')" style="font-size:12px; padding:6px 14px;">
                        🗺️ Open Map
                    </button>
                    <button class="btn btn-ghost" onclick="saveToWishlist('${destination.id}')" style="font-size:12px; padding:6px 14px;">
                        ❤️ Save to Wishlist
                    </button>
                    <button class="btn btn-ghost" onclick="shareDestination('${destination.id}')" style="font-size:12px; padding:6px 14px;">
                        📤 Share Trip
                    </button>
                </div>
            </div>

            <!-- Reviews -->
            <div id="reviews-container-${destination.id}"></div>
        </div>
    `;

    modal.classList.add('active');

    if (window.renderReviews) {
        window.renderReviews(`reviews-container-${destination.id}`, destination.id, 'destination');
    }
}

// ─── Navigation helpers ───────────────────────────────────────────────────────
window.viewHotelsForDestination = function(destId, destName) {
    document.getElementById('destinationModal')?.classList.remove('active');
    if (window.filterHotelsByDestination) window.filterHotelsByDestination(destId, destName);
    if (window.showSection) window.showSection('hotels');
};

window.planBudgetForDest = function(destId) {
    document.getElementById('destinationModal')?.classList.remove('active');
    if (window.showSection) window.showSection('budget');
    setTimeout(() => {
        const sel = document.getElementById('budgetDestination');
        if (sel) { sel.value = destId; sel.dispatchEvent(new Event('change')); }
    }, 150);
};

window.findSimForDest = function(destId) {
    document.getElementById('destinationModal')?.classList.remove('active');
    if (window.showSection) window.showSection('home');
    setTimeout(() => {
        const sd = document.getElementById('homeSimDestination');
        if (sd) sd.value = destId;
        document.getElementById('home-sim')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setTimeout(() => { if (window.showHomeSimMap) window.showHomeSimMap(); }, 400);
    }, 200);
};

// ─── Enhanced destination functions ───────────────────────────────────────────────
window.explorePlace = function(placeName, destinationName) {
    document.getElementById('destinationModal')?.classList.remove('active');
    if (window.showSection) window.showSection('utilities');
    setTimeout(() => {
        const mapSearch = document.getElementById('mapSearch');
        if (mapSearch) {
            mapSearch.value = `${placeName}, ${destinationName}`;
            // Use searchLocation (not getDirections) so the pin is placed first
            if (window.searchLocation) window.searchLocation();
        }
    }, 400);
};

window.openUtilitiesMap = function(destinationName) {
    document.getElementById('destinationModal')?.classList.remove('active');
    if (window.showSection) window.showSection('utilities');
    setTimeout(() => {
        const mapSearch = document.getElementById('mapSearch');
        if (mapSearch) {
            mapSearch.value = destinationName;
            // Use searchLocation (not getDirections) so the pin is placed first
            if (window.searchLocation) window.searchLocation();
        }
    }, 400);
};

window.saveToWishlist = function(destId) {
    if (!requireAuth()) return;
    let wishlist = StorageService.get('wishlist') || [];
    if (wishlist.includes(destId)) {
        Helpers.showNotification('Already in your wishlist!', 'info');
        return;
    }
    wishlist.push(destId);
    StorageService.set('wishlist', wishlist);
    AppState.wishlist = wishlist;
    Helpers.showNotification('Added to wishlist! ❤️', 'success');
};

window.shareDestination = function(destId) {
    const destination = AppState.destinations.find(d => d.id === destId);
    if (!destination) return;
    
    const shareText = `Check out ${destination.name}, ${destination.location} - ${destination.description.substring(0, 100)}...`;
    const shareUrl = window.location.href;
    
    if (navigator.share) {
        navigator.share({
            title: `${destination.name} - Smart Tour`,
            text: shareText,
            url: shareUrl
        }).catch(err => console.log('Share cancelled'));
    } else {
        // Fallback: copy to clipboard
        const textToCopy = `${shareText}\n${shareUrl}`;
        navigator.clipboard.writeText(textToCopy).then(() => {
            Helpers.showNotification('Trip details copied to clipboard! 📋', 'success');
        }).catch(() => {
            Helpers.showNotification('Unable to share destination', 'error');
        });
    }
};

function addToFavorites(destId) {
    if (!requireAuth()) return;
    let favorites = StorageService.get('favorites') || [];
    if (favorites.includes(destId)) { showNotification('Already in favorites!', 'info'); return; }
    favorites.push(destId);
    StorageService.set('favorites', favorites);
    AppState.favorites = favorites;
    showNotification('Added to favorites! ❤️', 'success');
}

// ──────────────────────────────── EXPORTS ─────────────────────────────────────
window.showDestinationDetail = showDestinationDetail;
window.addToFavorites        = addToFavorites;
window.loadDestinations      = loadDestinationsFromFile;
window.renderDestinations    = renderDestinations;
