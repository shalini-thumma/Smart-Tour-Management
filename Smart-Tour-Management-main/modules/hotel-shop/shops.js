// ========================================
// SHOPS MODULE
// Local shopping recommendations
// ========================================

const ShopService = {
    // Generate shop listings for a destination
    getShopsForDestination(destinationId) {
        const dest = AppState.destinations.find(d => d.id === destinationId);
        if (!dest) return [];

        // Generate mock shops based on destination
        return [
            {
                id: `shop-${dest.id}-1`,
                name: `${dest.name} Souvenirs`,
                type: 'Souvenir Shop',
                location: 'City Center',
                rating: 4.5,
                description: `Best place to buy traditional ${dest.name} keepsakes.`
            },
            {
                id: `shop-${dest.id}-2`,
                name: 'Local Artisan Market',
                type: 'Market',
                location: 'Old Town',
                rating: 4.8,
                description: 'Handmade crafts and local delicacies.'
            },
            {
                id: `shop-${dest.id}-3`,
                name: 'Fashion Boutique',
                type: 'Clothing',
                location: 'Shopping District',
                rating: 4.2,
                description: 'Trendy local fashion and accessories.'
            }
        ];
    },

    renderShops(destinationId) {
        const shops = this.getShopsForDestination(destinationId);
        const container = document.getElementById('shopsList'); // Needs to be added to UI

        if (container && shops.length > 0) {
            container.innerHTML = shops.map(shop => `
                <div class="shop-card">
                    <h4>${shop.name}</h4>
                    <p class="shop-type">${shop.type}</p>
                    <p class="shop-rating">⭐ ${shop.rating}</p>
                    <p>${shop.description}</p>
                </div>
            `).join('');
        }
    }
};

window.ShopService = ShopService;
