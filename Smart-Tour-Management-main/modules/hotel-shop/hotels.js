// ========================================
// HOTELS MODULE — Fully functional
// Destination-specific images, filters, and hotel cards
// ========================================

let allHotels = [];
let activeDestinationFilter = null; // { id, name } or null

// ─── Destination-category-specific Unsplash images ───────────────────────────
// Each key is a destination "region-category" combo to guarantee uniqueness
// Fallback pools per category also used when no specific map exists

const DEST_IMAGES = {
    // By destination ID overrides — truly unique photos per city
    'dest-eur-001': { // Paris
        budget:   'https://images.unsplash.com/photo-1444723121867-7a241cacace9?w=700&auto=format',
        moderate: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=700&auto=format',
        luxury:   'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=700&auto=format'
    },
    'dest-eur-005': { // London
        budget:   'https://images.unsplash.com/photo-1555921015-5532091f6026?w=700&auto=format',
        moderate: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=700&auto=format',
        luxury:   'https://images.unsplash.com/photo-1520608759341-964704ba5eb2?w=700&auto=format'
    },
    'dest-eur-016': { // Santorini
        budget:   'https://images.unsplash.com/photo-1601581875039-e899893d520c?w=700&auto=format',
        moderate: 'https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=700&auto=format',
        luxury:   'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=700&auto=format'
    },
    'dest-asia-001': { // Bangkok
        budget:   'https://images.unsplash.com/photo-1562602833-0f4ab2fc46e3?w=700&auto=format',
        moderate: 'https://images.unsplash.com/photo-1563492065599-3520f775eeed?w=700&auto=format',
        luxury:   'https://images.unsplash.com/photo-1569930784846-1e8a88219a17?w=700&auto=format'
    },
    'dest-asia-002': { // Phuket
        budget:   'https://images.unsplash.com/photo-1597466599360-3b9775841aec?w=700&auto=format',
        moderate: 'https://images.unsplash.com/photo-1589394815804-964ed0be2eb5?w=700&auto=format',
        luxury:   'https://images.unsplash.com/photo-1540202404-1b927e27fa8b?w=700&auto=format'
    },
    'dest-asia-006': { // Bali
        budget:   'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=700&auto=format',
        moderate: 'https://images.unsplash.com/photo-1552733407-5d5c46c3bb3b?w=700&auto=format',
        luxury:   'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=700&auto=format'
    },
    'dest-asia-008': { // Tokyo
        budget:   'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=700&auto=format',
        moderate: 'https://images.unsplash.com/photo-1542931287-023b922fa89b?w=700&auto=format',
        luxury:   'https://images.unsplash.com/photo-1576675784201-0e142b423952?w=700&auto=format'
    },
    'dest-asia-015': { // Dubai
        budget:   'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=700&auto=format',
        moderate: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=700&auto=format',
        luxury:   'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=700&auto=format'
    },
    'dest-india-001': { // Goa
        budget:   'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=700&auto=format',
        moderate: 'https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?w=700&auto=format',
        luxury:   'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=700&auto=format'
    },
    'dest-india-002': { // Delhi
        budget:   'https://images.unsplash.com/photo-1587474260584-136574528ed5?w=700&auto=format',
        moderate: 'https://images.unsplash.com/photo-1508804185872-d7badad00f7d?w=700&auto=format',
        luxury:   'https://images.unsplash.com/photo-1578774204375-826dc5d996ed?w=700&auto=format'
    },
    'dest-americas-001': { // New York
        budget:   'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=700&auto=format',
        moderate: 'https://images.unsplash.com/photo-1534430480872-3498386e7856?w=700&auto=format',
        luxury:   'https://images.unsplash.com/photo-1519046904884-53103b34b206?w=700&auto=format'
    }
};

// ─── Category pools: large sets to ensure variety ────────────────────────────
const HOTEL_POOLS = {
    budget: [
        'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=700&auto=format',
        'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=700&auto=format',
        'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=700&auto=format',
        'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=700&auto=format',
        'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=700&auto=format',
        'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?w=700&auto=format',
        'https://images.unsplash.com/photo-1503174971373-b1f69850bded?w=700&auto=format',
        'https://images.unsplash.com/photo-1630699144867-37acec97df5a?w=700&auto=format',
        'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=700&auto=format',
        'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=700&auto=format',
        'https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?w=700&auto=format',
        'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=700&auto=format',
        'https://images.unsplash.com/photo-1487958449943-2429e8be8625?w=700&auto=format',
        'https://images.unsplash.com/photo-1522708323590-d24dbb6b0c97?w=700&auto=format',
        'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=700&auto=format',
        'https://images.unsplash.com/photo-1475855581690-80accde3ae2b?w=700&auto=format',
        'https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=700&auto=format',
        'https://images.unsplash.com/photo-1484154218962-a197022b5858?w=700&auto=format',
        'https://images.unsplash.com/photo-1462826303086-329426d1aef5?w=700&auto=format',
        'https://images.unsplash.com/photo-1507904953637-96429a46671a?w=700&auto=format'
    ],
    moderate: [
        'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=700&auto=format',
        'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=700&auto=format',
        'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=700&auto=format',
        'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=700&auto=format',
        'https://images.unsplash.com/photo-1549294413-26f195200c16?w=700&auto=format',
        'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=700&auto=format',
        'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=700&auto=format',
        'https://images.unsplash.com/photo-1606046604972-77cc76aee944?w=700&auto=format',
        'https://images.unsplash.com/photo-1570213489059-0aac6626cade?w=700&auto=format',
        'https://images.unsplash.com/photo-1551918120-9739cb430c6d?w=700&auto=format',
        'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=700&auto=format',
        'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=700&auto=format',
        'https://images.unsplash.com/photo-1605346434674-a440ca4dc4c0?w=700&auto=format',
        'https://images.unsplash.com/photo-1598928636135-d146006ff4be?w=700&auto=format',
        'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=700&auto=format',
        'https://images.unsplash.com/photo-1586611292717-f828b167408c?w=700&auto=format',
        'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?w=700&auto=format',
        'https://images.unsplash.com/photo-1543489822-c49534f3271f?w=700&auto=format',
        'https://images.unsplash.com/photo-1573052905904-34ad8c27f0cc?w=700&auto=format',
        'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=700&auto=format'
    ],
    luxury: [
        'https://images.unsplash.com/photo-1455587734955-081b22074882?w=700&auto=format',
        'https://images.unsplash.com/photo-1606402179428-a57976d71fa4?w=700&auto=format',
        'https://images.unsplash.com/photo-1586611292717-f828b167408c?w=700&auto=format',
        'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=700&auto=format',
        'https://images.unsplash.com/photo-1580041065738-e72023775cdc?w=700&auto=format',
        'https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=700&auto=format',
        'https://images.unsplash.com/photo-1519046904884-53103b34b206?w=700&auto=format',
        'https://images.unsplash.com/photo-1601918774946-25832a4be0d6?w=700&auto=format',
        'https://images.unsplash.com/photo-1563911302283-d2bc129e7570?w=700&auto=format',
        'https://images.unsplash.com/photo-1578774204375-826dc5d996ed?w=700&auto=format',
        'https://images.unsplash.com/photo-1615460549969-36fa19521a4f?w=700&auto=format',
        'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=700&auto=format',
        'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=700&auto=format',
        'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=700&auto=format',
        'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=700&auto=format',
        'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=700&auto=format',
        'https://images.unsplash.com/photo-1587381420270-3e1a5b9e6904?w=700&auto=format',
        'https://images.unsplash.com/photo-1495365200479-c4ed1d35e1aa?w=700&auto=format',
        'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=700&auto=format',
        'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=700&auto=format'
    ]
};

// Deterministic hash — stable per destination+category combo
function stableHash(str) {
    let h = 0;
    for (let i = 0; i < str.length; i++) {
        h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
    }
    return Math.abs(h);
}

function pickHotelImage(destId, category) {
    // 1) Use destination-specific override if exists
    if (DEST_IMAGES[destId] && DEST_IMAGES[destId][category]) {
        return DEST_IMAGES[destId][category];
    }
    // 2) Fall back to pool with stable hash
    const pool = HOTEL_POOLS[category] || HOTEL_POOLS.moderate;
    return pool[stableHash(destId + '_' + category) % pool.length];
}

// ========== INITIALIZATION ==========
document.addEventListener('DOMContentLoaded', () => {
    initHotelFilters();

    window.addEventListener('destinationsLoaded', () => {
        generateHotelsFromDestinations();
    });

    if (AppState.destinations && AppState.destinations.length > 0) {
        generateHotelsFromDestinations();
    }
});

function generateHotelsFromDestinations() {
    const destinations = AppState.destinations || [];
    if (destinations.length === 0) return;

    const hotels = [];
    let hotelId = 1;

    const templates = {
        budget: [
            'Comfort Stay', 'City Lodge', 'Traveler\'s Inn', 'Budget Plaza', 'Economy Suites',
            'Backpacker Hub', 'Express Inn', 'Sleep & Go', 'Cozy Nest', 'Town Lodge',
            'Pilgrim Inn', 'Sunrise Hostel', 'The Budget', 'Rest Easy', 'Smart Stay'
        ],
        moderate: [
            'Grand Hotel', 'Plaza Suites', 'Royal Inn', 'Central Park Hotel', 'Heritage Inn',
            'Meridian Hotel', 'Bay View Hotel', 'Garden Hotel', 'Crown Suites', 'Boulevard Hotel',
            'Sunset Resort', 'Classic Hotel', 'Comfort Premier', 'Metropolitan Inn', 'Sterling Hotel'
        ],
        luxury: [
            'Imperial Palace', 'The Grand Ritz', 'Four Seasons', 'Royal Grand Resort', 'The Oberoi',
            'Taj Palace', 'Park Hyatt', 'St. Regis', 'Aman Resort', 'Six Senses',
            'The Westin', 'W Hotel', 'JW Marriott', 'Raffles', 'The Peninsula'
        ]
    };

    // Amenities mapped to category
    const amenitiesMap = {
        budget: ['Free WiFi', 'Air Conditioning', '24/7 Front Desk', 'Luggage Storage', 'City Map'],
        moderate: ['Free WiFi', 'Breakfast Buffet', 'Swimming Pool', 'Fitness Center', 'Room Service', 'Restaurant', 'Parking'],
        luxury: ['Free WiFi', 'Gourmet Breakfast', 'Infinity Pool', 'Luxury Spa', 'Fitness Center', 'Private Concierge', 'Airport Transfer', 'Fine Dining', 'Butler Service', 'In-room Jacuzzi']
    };

    destinations.forEach((dest, destIndex) => {
        const basePrice = Math.round((dest.avgCost || 1000) * 0.35);

        // ── Budget hotel ──────────────────────────────────────────────────────
        hotels.push({
            id: `hotel-${String(hotelId++).padStart(3, '0')}`,
            name: `${templates.budget[destIndex % templates.budget.length]} ${dest.name}`,
            location: dest.location,
            city: dest.name,
            destinationId: dest.id,
            category: 'budget',
            description: `Affordable and comfortable accommodation in ${dest.name}. Perfect for budget travellers who want great value. Clean rooms, essential amenities and a central location within walking distance of major attractions.`,
            amenities: amenitiesMap.budget,
            image: pickHotelImage(dest.id, 'budget'),
            pricePerNight: Math.max(30, Math.round(basePrice * 0.55)),
            rating: Math.round((3.4 + stableHash(dest.id + 'bR') % 10 * 0.06) * 10) / 10,
            reviews: 80 + (stableHash(dest.id + 'bV') % 220),
            available: true
        });

        // ── Moderate hotel ────────────────────────────────────────────────────
        hotels.push({
            id: `hotel-${String(hotelId++).padStart(3, '0')}`,
            name: `${templates.moderate[destIndex % templates.moderate.length]} ${dest.name}`,
            location: dest.location,
            city: dest.name,
            destinationId: dest.id,
            category: 'moderate',
            description: `Experience premium comfort in ${dest.name} with excellent amenities and professional service. Ideally located for both business and leisure travellers with easy access to top attractions and local dining.`,
            amenities: amenitiesMap.moderate,
            image: pickHotelImage(dest.id, 'moderate'),
            pricePerNight: Math.max(75, Math.round(basePrice)),
            rating: Math.round((4.0 + stableHash(dest.id + 'mR') % 10 * 0.05) * 10) / 10,
            reviews: 120 + (stableHash(dest.id + 'mV') % 330),
            available: true
        });

        // ── Luxury hotel (for higher-end destinations OR big cities) ──────────
        if ((dest.avgCost || 0) > 800 || ['city', 'beach', 'cultural'].includes(dest.category)) {
            hotels.push({
                id: `hotel-${String(hotelId++).padStart(3, '0')}`,
                name: `${templates.luxury[destIndex % templates.luxury.length]} ${dest.name}`,
                location: dest.location,
                city: dest.name,
                destinationId: dest.id,
                category: 'luxury',
                description: `World-class luxury redefined in ${dest.name}. Indulge in opulent furnishings, personalised butler service, Michelin-starred dining, and an infinity pool with stunning skyline views. An iconic property with legendary hospitality.`,
                amenities: amenitiesMap.luxury,
                image: pickHotelImage(dest.id, 'luxury'),
                pricePerNight: Math.max(180, Math.round(basePrice * 1.75)),
                rating: Math.round((4.5 + stableHash(dest.id + 'lR') % 10 * 0.04) * 10) / 10,
                reviews: 200 + (stableHash(dest.id + 'lV') % 500),
                available: true
            });
        }
    });

    allHotels = hotels;
    AppState.hotels = hotels;

    renderHotels([]);
    showHotelPrompt();
    console.log(`✅ Generated ${hotels.length} hotels for ${destinations.length} destinations`);
}

// ──────────────────────────────── PROMPT ──────────────────────────────────────
function showHotelPrompt() {
    const grid = document.getElementById('hotelsGrid');
    if (!grid) return;
    grid.innerHTML = `
        <div style="grid-column:1/-1; text-align:center; padding:80px 20px;">
            <div style="font-size:72px; margin-bottom:20px; filter:drop-shadow(0 0 16px rgba(229,57,53,0.35));">🏨</div>
            <h3 style="font-size:26px; margin-bottom:12px; font-weight:800;">Find Hotels in Your Destination</h3>
            <p style="color:var(--text-secondary); max-width:500px; margin:0 auto 32px; line-height:1.8; font-size:15px;">
                Browse a destination and click <strong style="color:var(--mmt-red);">View Hotels</strong> to see curated stays specific to that city,
                or use the search bar above to find hotels by name or city.
            </p>
            <div style="display:flex; gap:14px; justify-content:center; flex-wrap:wrap;">
                <button class="btn btn-mmt" onclick="window.showSection('destinations')">🗺️ Browse Destinations</button>
                <button class="btn btn-mmt-outline" onclick="showAllHotels()">🏨 Show All Hotels</button>
            </div>
        </div>
    `;
}

function showAllHotels() {
    activeDestinationFilter = null;
    const banner = document.getElementById('hotelContextBanner');
    if (banner) banner.style.display = 'none';
    filterHotels();
}

// ──────────────────────────────── FILTERS ─────────────────────────────────────
function initHotelFilters() {
    const searchInput = document.getElementById('hotelSearch');
    const priceFilter = document.getElementById('priceFilter');
    const ratingFilter = document.getElementById('ratingFilter');

    if (searchInput) searchInput.addEventListener('input', filterHotels);
    if (priceFilter)  priceFilter.addEventListener('change', filterHotels);
    if (ratingFilter) ratingFilter.addEventListener('change', filterHotels);
}

function filterHotels() {
    const searchTerm    = (document.getElementById('hotelSearch')?.value || '').toLowerCase().trim();
    const priceCategory = document.getElementById('priceFilter')?.value || '';
    const minRating     = parseFloat(document.getElementById('ratingFilter')?.value) || 0;

    let base = AppState.hotels || [];

    // If searching by text — ignore destination filter and search globally
    if (searchTerm) {
        const hideBanner = document.getElementById('hotelContextBanner');
        if (hideBanner) hideBanner.style.display = 'none';
        base = base.filter(h =>
            h.name.toLowerCase().includes(searchTerm) ||
            h.location.toLowerCase().includes(searchTerm) ||
            h.city.toLowerCase().includes(searchTerm)
        );
    } else if (activeDestinationFilter) {
        base = base.filter(h => h.destinationId === activeDestinationFilter.id);
    }

    let filtered = base;
    if (priceCategory) filtered = filtered.filter(h => h.category === priceCategory);
    if (minRating > 0) filtered = filtered.filter(h => h.rating >= minRating);

    // Show prompt if nothing active
    if (!searchTerm && !priceCategory && !minRating && !activeDestinationFilter) {
        showHotelPrompt();
        return;
    }

    const grid = document.getElementById('hotelsGrid');
    if (filtered.length === 0) {
        if (grid) grid.innerHTML = `
            <div style="grid-column:1/-1; text-align:center; padding:70px 20px;">
                <div style="font-size:52px; margin-bottom:16px;">🔍</div>
                <h3 style="font-size:20px; margin-bottom:8px;">No Hotels Found</h3>
                <p style="color:var(--text-secondary); max-width:380px; margin:0 auto 22px; font-size:14px;">
                    Try adjusting your filters or search for a different city.
                </p>
                <button class="btn btn-mmt-outline" onclick="clearAllHotelFilters()">✕ Clear All Filters</button>
            </div>
        `;
    } else {
        renderHotels(filtered);
    }
}

function clearAllHotelFilters() {
    const searchInput = document.getElementById('hotelSearch');
    const priceFilter = document.getElementById('priceFilter');
    const ratingFilter = document.getElementById('ratingFilter');
    if (searchInput) searchInput.value = '';
    if (priceFilter)  priceFilter.value = '';
    if (ratingFilter) ratingFilter.value = '';
    activeDestinationFilter = null;
    const banner = document.getElementById('hotelContextBanner');
    if (banner) banner.style.display = 'none';
    showHotelPrompt();
}
window.clearAllHotelFilters = clearAllHotelFilters;

// ──────────────────────────────── RENDER ──────────────────────────────────────
function renderHotels(hotels) {
    const grid = document.getElementById('hotelsGrid');
    if (!grid || !hotels || hotels.length === 0) return;

    grid.innerHTML = hotels.map(hotel => {
        const catColor = hotel.category === 'luxury' ? '#a855f7' : hotel.category === 'moderate' ? '#f59e0b' : '#22c55e';
        const catLabel = hotel.category.charAt(0).toUpperCase() + hotel.category.slice(1);
        const starCount = hotel.category === 'luxury' ? 5 : hotel.category === 'moderate' ? 4 : 3;
        const stars = '⭐'.repeat(starCount);
        return `
        <div class="hotel-card fade-in-up" onclick="showHotelDetail('${hotel.id}')">
            <div class="card-image-wrap" style="position:relative; overflow:hidden;">
                <img src="${hotel.image}" alt="${hotel.name}" class="card-image" loading="lazy"
                     onerror="this.src='https://images.unsplash.com/photo-1566073771259-6a8506099945?w=700&auto=format'">
                <div style="position:absolute; top:12px; left:12px; z-index:2;">
                    <span style="display:inline-block; font-size:10px; font-weight:700; padding:4px 11px; border-radius:20px; background:${catColor}25; color:${catColor}; border:1px solid ${catColor}55; text-transform:uppercase; letter-spacing:0.06em; backdrop-filter:blur(8px);">${catLabel}</span>
                </div>
                <div style="position:absolute; top:12px; right:12px; z-index:2;">
                    <span style="font-size:11px; background:rgba(0,0,0,0.6); color:#fbbf24; padding:3px 9px; border-radius:20px; backdrop-filter:blur(8px);">${stars}</span>
                </div>
            </div>
            <div class="card-body">
                <h3 class="card-title" style="margin-bottom:4px;">${hotel.name}</h3>
                <p class="card-location">📍 ${hotel.city}, ${hotel.location}</p>
                <p class="card-description">${hotel.description}</p>
                <div style="display:flex; flex-wrap:wrap; gap:5px; margin-bottom:12px;">
                    ${hotel.amenities.slice(0, 3).map(a => `<span style="background:rgba(255,255,255,0.06); border:1px solid var(--border-color); border-radius:6px; padding:2px 9px; font-size:11px; color:var(--text-secondary);">✓ ${a}</span>`).join('')}
                    ${hotel.amenities.length > 3 ? `<span style="background:rgba(255,255,255,0.06); border:1px solid var(--border-color); border-radius:6px; padding:2px 9px; font-size:11px; color:var(--text-muted);">+${hotel.amenities.length - 3} more</span>` : ''}
                </div>
                <div class="card-footer">
                    <div>
                        <span class="card-price">${Helpers.formatCurrency(hotel.pricePerNight)}</span>
                        <small style="color:var(--text-muted); font-size:11px; -webkit-text-fill-color:var(--text-muted);">/night</small>
                    </div>
                    <span class="card-rating">⭐ ${hotel.rating} <small style="color:var(--text-muted);">(${hotel.reviews})</small></span>
                </div>
            </div>
        </div>`;
    }).join('');
}

// ──────────────────────────────── DETAIL MODAL ────────────────────────────────
function showHotelDetail(hotelId) {
    const hotel = AppState.hotels.find(h => h.id === hotelId);
    if (!hotel) return;

    const modal     = document.getElementById('hotelModal');
    const detailDiv = document.getElementById('hotelDetail');
    const catColor  = hotel.category === 'luxury' ? '#a855f7' : hotel.category === 'moderate' ? '#f59e0b' : '#22c55e';
    const starCount = hotel.category === 'luxury' ? 5 : hotel.category === 'moderate' ? 4 : 3;

    detailDiv.innerHTML = `
        <div class="hotel-detail">
            <img src="${hotel.image}" alt="${hotel.name}"
                 style="width:100%; height:300px; object-fit:cover; border-radius:12px; margin-bottom:24px;"
                 onerror="this.src='https://images.unsplash.com/photo-1566073771259-6a8506099945?w=700&auto=format'">

            <div style="display:flex; align-items:center; gap:10px; margin-bottom:8px; flex-wrap:wrap;">
                <h2 style="font-size:24px; margin:0;">${hotel.name}</h2>
                <span style="font-size:11px; font-weight:700; padding:4px 12px; border-radius:20px; background:${catColor}22; color:${catColor}; border:1px solid ${catColor}44; text-transform:uppercase;">${hotel.category}</span>
                <span style="font-size:14px;">${'⭐'.repeat(starCount)}</span>
            </div>
            <p style="color:var(--text-muted); margin-bottom:24px;">📍 ${hotel.city}, ${hotel.location}</p>

            <div style="display:flex; gap:28px; margin-bottom:24px; flex-wrap:wrap;">
                <div>
                    <p style="color:var(--text-secondary); font-size:13px; margin-bottom:4px;">Price per Night</p>
                    <p style="font-size:28px; font-weight:bold; background:var(--primary-gradient); -webkit-background-clip:text; -webkit-text-fill-color:transparent;">${Helpers.formatCurrency(hotel.pricePerNight)}</p>
                </div>
                <div>
                    <p style="color:var(--text-secondary); font-size:13px; margin-bottom:4px;">Guest Rating</p>
                    <p style="font-size:22px; font-weight:bold;">⭐ ${hotel.rating} <small style="font-size:14px; font-weight:400; color:var(--text-muted);">(${hotel.reviews} reviews)</small></p>
                </div>
            </div>

            <p style="color:var(--text-secondary); margin-bottom:24px; line-height:1.8;">${hotel.description}</p>

            <h3 style="margin-bottom:12px; font-size:16px;">✅ Hotel Amenities</h3>
            <div style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:28px;">
                ${hotel.amenities.map(a => `<span style="background:var(--bg-card); border:1px solid var(--border-color); padding:6px 14px; border-radius:8px; font-size:13px;">✓ ${a}</span>`).join('')}
            </div>

            <div style="background:var(--bg-card); padding:24px; border-radius:12px; border:1px solid var(--border-color);">
                <h3 style="margin-bottom:16px; font-size:17px;">📅 Book This Hotel</h3>
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px; margin-bottom:16px;">
                    <div class="form-group" style="margin-bottom:0;">
                        <label>Check-in</label>
                        <input type="date" id="checkIn" class="form-control" required>
                    </div>
                    <div class="form-group" style="margin-bottom:0;">
                        <label>Check-out</label>
                        <input type="date" id="checkOut" class="form-control" required>
                    </div>
                </div>
                <div class="form-group">
                    <label>Number of Guests</label>
                    <input type="number" id="guests" class="form-control" min="1" max="10" value="1">
                </div>
                <button class="btn btn-mmt btn-block" onclick="bookHotel('${hotel.id}')">
                    🎉 Reserve Now — ${Helpers.formatCurrency(hotel.pricePerNight)}/night
                </button>
            </div>

            <div id="reviews-container-${hotel.id}" style="margin-top:24px;"></div>
        </div>
    `;

    const today = new Date().toISOString().split('T')[0];
    document.getElementById('checkIn').setAttribute('min', today);
    document.getElementById('checkOut').setAttribute('min', today);

    modal.classList.add('active');

    if (window.renderReviews) {
        window.renderReviews(`reviews-container-${hotel.id}`, hotel.id, 'hotel');
    }
}

function bookHotel(hotelId) {
    if (!requireAuth()) return;

    const hotel    = AppState.hotels.find(h => h.id === hotelId);
    const checkIn  = document.getElementById('checkIn').value;
    const checkOut = document.getElementById('checkOut').value;
    const guests   = parseInt(document.getElementById('guests').value);

    if (!checkIn || !checkOut) {
        Helpers.showNotification('Please select check-in and check-out dates', 'error');
        return;
    }
    if (new Date(checkOut) <= new Date(checkIn)) {
        Helpers.showNotification('Check-out must be after check-in', 'error');
        return;
    }

    const nights = Math.ceil((new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24));
    const total  = nights * hotel.pricePerNight;

    const booking = {
        id: Helpers.generateId(),
        hotelId: hotel.id, hotelName: hotel.name,
        userId: AppState.currentUser.id,
        checkIn, checkOut, guests, nights, total,
        status: 'confirmed',
        createdAt: new Date().toISOString()
    };

    let bookings = StorageService.get('userBookings') || [];
    bookings.push(booking);
    StorageService.set('userBookings', bookings);
    AppState.bookings = bookings;

    document.getElementById('hotelModal').classList.remove('active');
    Helpers.showNotification(`🎉 Booked! ${hotel.name} · ${nights} night(s) · ${Helpers.formatCurrency(total)}`, 'success');
}

// ──────────────────────────────── DESTINATION FILTER ─────────────────────────
function filterHotelsByDestination(destId, destName) {
    activeDestinationFilter = { id: destId, name: destName };

    const searchInput = document.getElementById('hotelSearch');
    if (searchInput) searchInput.value = '';

    // Context banner
    let banner = document.getElementById('hotelContextBanner');
    if (!banner) {
        banner = document.createElement('div');
        banner.id = 'hotelContextBanner';
        banner.style.cssText = 'display:flex; align-items:center; gap:14px; padding:14px 22px; background:linear-gradient(135deg, rgba(229,57,53,0.08) 0%, rgba(102,126,234,0.08) 100%); border:1px solid rgba(229,57,53,0.25); border-radius:14px; margin:0 24px 20px; font-size:14px; max-width:1152px; margin-left:auto; margin-right:auto;';
        const header = document.querySelector('#hotels .section-header');
        if (header) header.after(banner);
    }
    banner.innerHTML = `
        <span style="font-size:26px;">🏨</span>
        <div style="flex:1;">
            <p style="font-weight:700; margin-bottom:2px;">Hotels in <span style="color:var(--mmt-red);">${destName}</span></p>
            <p style="font-size:12px; color:var(--text-muted);">Showing curated stays matched to this destination</p>
        </div>
        <button onclick="clearHotelDestinationFilter()" style="background:none; border:1px solid rgba(255,255,255,0.2); color:var(--text-secondary); padding:6px 16px; border-radius:8px; cursor:pointer; font-size:12px; font-weight:600; transition:all 0.2s;" onmouseover="this.style.borderColor='rgba(229,57,53,0.5)'" onmouseout="this.style.borderColor='rgba(255,255,255,0.2)'">✕ Show all</button>
    `;
    banner.style.display = 'flex';

    const filtered = (AppState.hotels || []).filter(h => h.destinationId === destId);
    if (filtered.length === 0) {
        Helpers.showNotification('No hotels found for this destination — showing all hotels', 'info');
        activeDestinationFilter = null;
        renderHotels(AppState.hotels || []);
    } else {
        renderHotels(filtered);
    }
}

function clearHotelDestinationFilter() {
    activeDestinationFilter = null;
    const banner = document.getElementById('hotelContextBanner');
    if (banner) banner.style.display = 'none';
    const priceFilter  = document.getElementById('priceFilter');
    const ratingFilter = document.getElementById('ratingFilter');
    if (priceFilter)  priceFilter.value = '';
    if (ratingFilter) ratingFilter.value = '';
    showHotelPrompt();
}

// Used by budget planner to show affordable hotels
function getHotelsForBudgetAndDest(destId, dailyBudget) {
    if (!AppState.hotels) return [];
    return AppState.hotels
        .filter(h => h.destinationId === destId && h.pricePerNight <= dailyBudget)
        .sort((a, b) => b.rating - a.rating);
}

// ──────────────────────────────── EXPORTS ─────────────────────────────────────
window.showHotelDetail          = showHotelDetail;
window.bookHotel                = bookHotel;
window.showAllHotels            = showAllHotels;
window.renderHotels             = renderHotels;
window.filterHotelsByDestination = filterHotelsByDestination;
window.clearHotelDestinationFilter = clearHotelDestinationFilter;
window.getHotelsForBudgetAndDest = getHotelsForBudgetAndDest;
window.loadHotels = () => {
    generateHotelsFromDestinations();
    initHotelFilters();
};
