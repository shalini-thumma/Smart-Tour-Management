// ========================================
// STATE MANAGEMENT
// Global application state
// ========================================

const AppState = {
    currentUser: null,
    destinations: [],
    hotels: [],
    bookings: [],
    favorites: [],
    budgetPlans: [],
    currentPage: 'home',
    searchQuery: '',
    filters: {
        location: '',
        category: '',
        priceRange: '',
        rating: 0
    }
};

// State update function with event emission
function updateState(updates) {
    Object.assign(AppState, updates);
    window.dispatchEvent(new CustomEvent('stateChanged', { detail: updates }));
}

// Export
window.AppState = AppState;
window.updateState = updateState;
