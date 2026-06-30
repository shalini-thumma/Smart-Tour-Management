// ========================================
// REVIEWS & RATINGS MODULE
// User reviews and ratings for destinations/hotels
// ========================================

// This module will be fully implemented in Phase 7
// For now, just basic structure

document.addEventListener('DOMContentLoaded', () => {
    console.log('Reviews module loaded');
});

function addReview(itemId, itemType, rating, review) {
    if (!requireAuth()) return false;

    const newReview = {
        id: Helpers.generateId(),
        itemId,
        itemType, // 'destination' or 'hotel'
        userId: AppState.currentUser.id,
        userName: AppState.currentUser.name,
        rating,
        review,
        createdAt: new Date().toISOString()
    };

    let reviews = StorageService.get('userReviews') || [];
    reviews.push(newReview);
    StorageService.set('userReviews', reviews);
    AppState.reviews = reviews;

    return true;
}

function getReviewsForItem(itemId) {
    const reviews = StorageService.get('userReviews') || [];
    return reviews.filter(r => r.itemId === itemId);
}

function getAverageRating(itemId) {
    const reviews = getReviewsForItem(itemId);
    if (reviews.length === 0) return 0;

    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    return (sum / reviews.length).toFixed(1);
}

function renderReviews(containerId, itemId, itemType) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const reviews = getReviewsForItem(itemId);
    const avgRating = getAverageRating(itemId);

    container.innerHTML = `
        <div class="reviews-section" style="margin-top: 32px; padding-top: 24px; border-top: 1px solid #eee;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                <h3>Reviews & Ratings</h3>
                <div style="text-align: right;">
                    <span style="font-size: 24px; font-weight: bold; color: var(--primary-color);">⭐ ${avgRating}</span>
                    <span style="color: var(--text-secondary); display: block; font-size: 0.9em;">${reviews.length} reviews</span>
                </div>
            </div>

            <div id="reviewsList-${itemId}" style="max-height: 300px; overflow-y: auto; margin-bottom: 24px;">
                ${reviews.length > 0 ? reviews.map(r => `
                    <div class="review-card" style="background: var(--bg-secondary); padding: 16px; border-radius: 8px; margin-bottom: 12px;">
                        <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                            <strong>${r.userName}</strong>
                            <span>⭐ ${r.rating}</span>
                        </div>
                        <p style="color: var(--text-secondary); font-size: 0.95em;">${r.review}</p>
                        <small style="color: var(--text-muted); display: block; margin-top: 8px;">${Helpers.formatDate(r.createdAt)}</small>
                    </div>
                `).join('') : '<p style="color: var(--text-muted); text-align: center;">No reviews yet. Be the first to review!</p>'}
            </div>

            <div class="add-review-form" style="background: var(--bg-card); padding: 20px; border-radius: 12px; border: 1px solid #eee;">
                <h4 style="margin-bottom: 16px;">Write a Review</h4>
                <div class="form-group">
                    <label>Rating</label>
                    <div class="star-rating" style="font-size: 24px; cursor: pointer;">
                        ${[1, 2, 3, 4, 5].map(i => `<span onclick="selectRating('${itemId}', ${i})" id="star-${itemId}-${i}">☆</span>`).join('')}
                    </div>
                    <input type="hidden" id="rating-${itemId}" value="0">
                </div>
                <div class="form-group">
                    <label>Review</label>
                    <textarea id="reviewText-${itemId}" class="form-control" rows="3" placeholder="Share your experience..."></textarea>
                </div>
                <button class="btn btn-primary" onclick="submitReview('${itemId}', '${itemType}')">Submit Review</button>
            </div>
        </div>
    `;

    // Make selectRating global temporarily for the onclick handler
    window.selectRating = (id, rating) => {
        document.getElementById(`rating-${id}`).value = rating;
        for (let i = 1; i <= 5; i++) {
            const star = document.getElementById(`star-${id}-${i}`);
            star.textContent = i <= rating ? '★' : '☆';
            star.style.color = i <= rating ? '#f59e0b' : 'inherit';
        }
    };
}

function submitReview(itemId, itemType) {
    const rating = parseInt(document.getElementById(`rating-${itemId}`).value);
    const review = document.getElementById(`reviewText-${itemId}`).value;

    if (rating === 0) {
        Helpers.showNotification('Please select a rating', 'error');
        return;
    }

    if (!review.trim()) {
        Helpers.showNotification('Please write a review', 'error');
        return;
    }

    if (addReview(itemId, itemType, rating, review)) {
        Helpers.showNotification('Review submitted successfully!', 'success');
        // Re-render reviews
        renderReviews(`reviews-container-${itemId}`, itemId, itemType);
    }
}

// Export functions
window.addReview = addReview;
window.getReviewsForItem = getReviewsForItem;
window.getAverageRating = getAverageRating;
window.renderReviews = renderReviews;
window.submitReview = submitReview;
