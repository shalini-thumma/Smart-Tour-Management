// ========================================
// API SERVICE
// API calls wrapper
// ========================================

const APIService = {
    // Nominatim Geocoding API
    async searchLocation(query) {
        try {
            const response = await fetch(
                `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}`
            );
            if (!response.ok) throw new Error('Location search failed');
            return await response.json();
        } catch (error) {
            console.error('Location search error:', error);
            throw error;
        }
    },

    // OSRM Routing API
    async getRoute(start, end) {
        try {
            const response = await fetch(
                `https://router.project-osrm.org/route/v1/driving/${start[1]},${start[0]};${end[1]},${end[0]}?overview=full&geometries=geojson`
            );
            if (!response.ok) throw new Error('Route calculation failed');
            return await response.json();
        } catch (error) {
            console.error('Route calculation error:', error);
            throw error;
        }
    },

    // Exchange Rate API
    async getExchangeRates(baseCurrency = 'USD') {
        try {
            const response = await fetch(
                `https://api.exchangerate-api.com/v4/latest/${baseCurrency}`
            );
            if (!response.ok) throw new Error('Exchange rate fetch failed');
            return await response.json();
        } catch (error) {
            console.error('Exchange rate error:', error);
            // Return fallback rates
            return {
                base: baseCurrency,
                rates: {
                    USD: 1, EUR: 0.85, GBP: 0.73, INR: 83, JPY: 110,
                    AUD: 1.35, CAD: 1.25, CNY: 6.45
                }
            };
        }
    }
};

// Export
window.APIService = APIService;
