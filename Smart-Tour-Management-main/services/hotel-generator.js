// Hotels Module - Updated to load from comprehensive database
// This file will be replaced with async loading from all-hotels.json

// Temporary: Generate hotels matching top destinations
const generateHotelsForDestinations = (destinations) => {
    const hotels = [];
    let hotelId = 1;

    // Hotel name templates
    const templates = {
        budget: ['Comfort Inn', 'City Budget Hotel', 'Traveler Lodge', 'Economy Stay'],
        midrange: ['Grand Hotel', 'Plaza Inn', 'Royal Suites', 'Central Hotel'],
        luxury: ['Imperial Palace', 'Ritz', 'Four Seasons', 'Royal Grand']
    };

    destinations.forEach(dest => {
        const basePrice = dest.avgCost * 0.35;

        // Budget hotel
        hotels.push({
            id: `hotel-${String(hotelId++).padStart(3, '0')}`,
            name: `${templates.budget[hotelId % 4]} ${dest.name}`,
            location: dest.location,
            city: dest.name,
            destinationId: dest.id,
            rating: 3.5 + Math.random() * 0.5,
            pricePerNight: Math.round(basePrice * 0.6),
            category: 'budget',
            amenities: ['WiFi', 'Breakfast', 'Air Conditioning'],
            image: `https://images.unsplash.com/photo-${1566073771259 + (hotelId * 100)}?w=800`,
            reviews: Math.floor(80 + Math.random() * 200),
            description: `Affordable and comfortable accommodation in ${dest.name}.`
        });

        // Mid-range hotel  
        hotels.push({
            id: `hotel-${String(hotelId++).padStart(3, '0')}`,
            name: `${templates.midrange[hotelId % 4]} ${dest.name}`,
            location: dest.location,
            city: dest.name,
            destinationId: dest.id,
            rating: 4.0 + Math.random() * 0.5,
            pricePerNight: Math.round(basePrice),
            category: 'moderate',
            amenities: ['WiFi', 'Breakfast', 'Pool', 'Gym', 'Room Service'],
            image: `https://images.unsplash.com/photo-${1566073771259 + (hotelId * 100)}?w=800`,
            reviews: Math.floor(120 + Math.random() * 300),
            description: `Experience premium comfort at ${dest.name} with excellent amenities.`
        });

        // Luxury hotel (for higher-end destinations)
        if (dest.avgCost > 1200) {
            hotels.push({
                id: `hotel-${String(hotelId++).padStart(3, '0')}`,
                name: `${templates.luxury[hotelId % 4]} ${dest.name}`,
                location: dest.location,
                city: dest.name,
                destinationId: dest.id,
                rating: 4.5 + Math.random() * 0.4,
                pricePerNight: Math.round(basePrice * 1.8),
                category: 'luxury',
                amenities: ['WiFi', 'Breakfast', 'Pool', 'Spa', 'Gym', 'Concierge', 'Airport Transfer', 'Fine Dining'],
                image: `https://images.unsplash.com/photo-${1566073771259 + (hotelId * 100)}?w=800`,
                reviews: Math.floor(200 + Math.random() * 500),
                description: `Luxury redefined in ${dest.name}. World-class service and amenities.`
            });
        }
    });

    return hotels;
};

// This will be called after destinations load
let allHotels = [];

// Export for use by other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { generateHotelsForDestinations };
}
