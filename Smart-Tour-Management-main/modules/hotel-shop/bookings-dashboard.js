// ========================================
// BOOKINGS DASHBOARD MODULE
// Shows all hotels the user has booked
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    // Re-render whenever the section becomes visible
    window.addEventListener('sectionChanged', (e) => {
        if (e.detail === 'bookings') renderBookingsDashboard();
    });
});

// ──────────────────────────────── MAIN RENDER ─────────────────────────────────
function renderBookingsDashboard() {
    const container = document.getElementById('bookingsDashboard');
    if (!container) return;

    const bookings = StorageService.get('userBookings') || [];
    const hotels   = AppState.hotels || [];

    // ── Stats bar ─────────────────────────────────────────────────────────────
    const totalSpend  = bookings.reduce((s, b) => s + (b.total || 0), 0);
    const confirmed   = bookings.filter(b => b.status === 'confirmed').length;
    const cancelled   = bookings.filter(b => b.status === 'cancelled').length;
    const totalNights = bookings.reduce((s, b) => s + (b.nights || 0), 0);

    if (bookings.length === 0) {
        container.innerHTML = `
            <div class="bdb-empty">
                <div class="bdb-empty-icon">🏨</div>
                <h3>No Bookings Yet</h3>
                <p>You haven't booked any hotel yet. Browse our curated stays and reserve your perfect room!</p>
                <button class="btn btn-mmt" onclick="window.showSection('hotels')">🔍 Explore Hotels</button>
            </div>`;
        return;
    }

    // Sort newest first
    const sorted = [...bookings].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    container.innerHTML = `
        <!-- Stats -->
        <div class="bdb-stats">
            <div class="bdb-stat-card">
                <div class="bdb-stat-icon">🏨</div>
                <div class="bdb-stat-info">
                    <span class="bdb-stat-num">${bookings.length}</span>
                    <span class="bdb-stat-label">Total Bookings</span>
                </div>
            </div>
            <div class="bdb-stat-card">
                <div class="bdb-stat-icon">✅</div>
                <div class="bdb-stat-info">
                    <span class="bdb-stat-num">${confirmed}</span>
                    <span class="bdb-stat-label">Confirmed</span>
                </div>
            </div>
            <div class="bdb-stat-card">
                <div class="bdb-stat-icon">🌙</div>
                <div class="bdb-stat-info">
                    <span class="bdb-stat-num">${totalNights}</span>
                    <span class="bdb-stat-label">Total Nights</span>
                </div>
            </div>
            <div class="bdb-stat-card bdb-stat-highlight">
                <div class="bdb-stat-icon">💳</div>
                <div class="bdb-stat-info">
                    <span class="bdb-stat-num">${Helpers.formatCurrency(totalSpend)}</span>
                    <span class="bdb-stat-label">Total Spent</span>
                </div>
            </div>
        </div>

        <!-- Bookings Grid -->
        <div class="bdb-grid" id="bdbGrid">
            ${sorted.map(b => renderBookingCard(b, hotels)).join('')}
        </div>`;
}

// ──────────────────────────────── CARD RENDER ─────────────────────────────────
function renderBookingCard(booking, hotels) {
    const hotel      = hotels.find(h => h.id === booking.hotelId);
    const isCancelled = booking.status === 'cancelled';
    const checkIn    = new Date(booking.checkIn);
    const checkOut   = new Date(booking.checkOut);
    const now        = new Date();
    const isUpcoming = checkIn > now && !isCancelled;
    const isPast     = checkOut < now && !isCancelled;
    const isActive   = checkIn <= now && checkOut >= now && !isCancelled;

    const statusLabel = isCancelled ? 'Cancelled'
                      : isActive    ? 'Active Stay'
                      : isUpcoming  ? 'Upcoming'
                      : 'Completed';

    const statusColor = isCancelled ? '#ef4444'
                      : isActive    ? '#22c55e'
                      : isUpcoming  ? '#3b82f6'
                      : '#a855f7';

    const catColor = hotel
        ? (hotel.category === 'luxury' ? '#a855f7' : hotel.category === 'moderate' ? '#f59e0b' : '#22c55e')
        : '#667eea';

    const hotelImg = hotel?.image || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=700&auto=format';
    const hotelName = booking.hotelName || (hotel?.name) || 'Hotel';
    const location  = hotel ? `${hotel.city}, ${hotel.location}` : '';
    const category  = hotel?.category || '';
    const catLabel  = category ? (category.charAt(0).toUpperCase() + category.slice(1)) : '';
    const rating    = hotel?.rating || '';

    const fmtDate = d => d.toLocaleDateString('en-GB', { day:'2-digit', month:'short', year:'numeric' });

    return `
    <div class="bdb-card ${isCancelled ? 'bdb-card--cancelled' : ''}">
        <div class="bdb-card-img-wrap">
            <img src="${hotelImg}" alt="${hotelName}" class="bdb-card-img"
                 onerror="this.src='https://images.unsplash.com/photo-1566073771259-6a8506099945?w=700&auto=format'">
            <div class="bdb-card-badges">
                <span class="bdb-badge" style="background:${statusColor}22; color:${statusColor}; border-color:${statusColor}44;">${statusLabel}</span>
                ${catLabel ? `<span class="bdb-badge" style="background:${catColor}22; color:${catColor}; border-color:${catColor}44;">${catLabel}</span>` : ''}
            </div>
            ${isCancelled ? '<div class="bdb-cancelled-overlay"><span>❌ Cancelled</span></div>' : ''}
        </div>

        <div class="bdb-card-body">
            <h3 class="bdb-hotel-name">${hotelName}</h3>
            ${location ? `<p class="bdb-location">📍 ${location}</p>` : ''}
            ${rating ? `<p class="bdb-rating">⭐ ${rating}</p>` : ''}

            <div class="bdb-dates">
                <div class="bdb-date-item">
                    <span class="bdb-date-label">Check-in</span>
                    <span class="bdb-date-val">📅 ${fmtDate(checkIn)}</span>
                </div>
                <div class="bdb-date-sep">→</div>
                <div class="bdb-date-item">
                    <span class="bdb-date-label">Check-out</span>
                    <span class="bdb-date-val">📅 ${fmtDate(checkOut)}</span>
                </div>
            </div>

            <div class="bdb-details-row">
                <span class="bdb-detail-pill">🌙 ${booking.nights} night${booking.nights > 1 ? 's' : ''}</span>
                <span class="bdb-detail-pill">👥 ${booking.guests} guest${booking.guests > 1 ? 's' : ''}</span>
            </div>

            <div class="bdb-footer">
                <div class="bdb-total">
                    <span class="bdb-total-label">Total Paid</span>
                    <span class="bdb-total-amount">${Helpers.formatCurrency(booking.total)}</span>
                </div>
                <div class="bdb-actions">
                    ${hotel ? `<button class="btn btn-mmt-outline bdb-btn-sm" onclick="showHotelDetail('${hotel.id}')">👁️ View Hotel</button>` : ''}
                    ${!isCancelled ? `<button class="btn bdb-btn-cancel bdb-btn-sm" onclick="cancelBooking('${booking.id}')">✕ Cancel</button>` : ''}
                </div>
            </div>

            <div class="bdb-booking-id">Booking ID: <code>${booking.id}</code></div>
        </div>
    </div>`;
}

// ──────────────────────────────── CANCEL BOOKING ──────────────────────────────
function cancelBooking(bookingId) {
    if (!confirm('Are you sure you want to cancel this booking?')) return;

    let bookings = StorageService.get('userBookings') || [];
    const idx    = bookings.findIndex(b => b.id === bookingId);
    if (idx === -1) return;

    bookings[idx].status = 'cancelled';
    StorageService.set('userBookings', bookings);
    AppState.bookings = bookings;

    Helpers.showNotification('Booking cancelled successfully.', 'info');
    renderBookingsDashboard();
}

// ──────────────────────────────── EXPORTS ─────────────────────────────────────
window.renderBookingsDashboard = renderBookingsDashboard;
window.cancelBooking           = cancelBooking;
