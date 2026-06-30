// Quick script to generate hotels JSON based on destinations
// Run this with: node generate-hotels.js

const fs = require('fs');

// Read destinations
const destinations = JSON.parse(fs.readFileSync('all-destinations.json', 'utf8'));

const hotelTypes = [
    { type: 'Budget', priceMultiplier: 0.3, amenities: ['WiFi', 'Breakfast', 'Air Conditioning'] },
    { type: 'Mid-Range', priceMultiplier: 0.5, amenities: ['WiFi', 'Breakfast', 'Pool', 'Gym', 'Room Service'] },
    { type: 'Luxury', priceMultiplier: 0.8, amenities: ['WiFi', 'Breakfast', 'Pool', 'Spa', 'Gym', 'Concierge', 'Airport Transfer'] }
];

const hotelNames = {
    Budget: ['Comfort Inn', 'City Budget Hotel', 'Traveler\'s Rest', 'Economy Lodge'],
    'Mid-Range': ['Grand Hotel', 'Plaza Inn', 'Royal Suites', 'Riverside Resort'],
    Luxury: ['Imperial Palace', 'Ritz Carlton', 'Four Seasons', 'St. Regis', 'Waldorf Astoria']
};

let hotels = [];
let hotelId = 1;

destinations.forEach(dest => {
    // Create 2-3 hotels per destination
    const numHotels = dest.avgCost > 2000 ? 3 : 2;

    for (let i = 0; i < numHotels; i++) {
        const hotelType = i === 0 ? hotelTypes[0] : (i === 1 ? hotelTypes[1] : hotelTypes[2]);
        const typeName = i === 0 ? 'Budget' : (i === 1 ? 'Mid-Range' : 'Luxury');

        const nameIndex = Math.floor(Math.random() * hotelNames[typeName].length);
        const hotelName = `${hotelNames[typeName][nameIndex]} ${dest.name}`;

        const pricePerNight = Math.round(dest.avgCost * hotelType.priceMultiplier);
        const rating = 3.5 + (i * 0.5) + (Math.random() * 0.4);

        hotels.push({
            id: `hotel-${String(hotelId).padStart(3, '0')}`,
            name: hotelName,
            location: dest.location,
            city: dest.name,
            destination_id: dest.id,
            rating: Math.round(rating * 10) / 10,
            pricePerNight: pricePerNight,
            category: typeName.toLowerCase().replace('-', ''),
            amenities: hotelType.amenities,
            image: `https://images.unsplash.com/photo-${1566073771259 + hotelId}?w=800`,
            reviews: Math.floor(100 + Math.random() * 500),
            description: `Experience comfort and hospitality at ${hotelName}. Perfect for travelers exploring ${dest.name}.`
        });

        hotelId++;
    }
});

fs.writeFileSync('all-hotels.json', JSON.stringify(hotels, null, 2));
console.log(`Generated ${hotels.length} hotels for ${destinations.length} destinations!`);
