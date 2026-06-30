// ========================================
// TRIP PLANNER MODULE
// Generates day-by-day itineraries
// ========================================

const TripPlanner = {
    // Generate an automated itinerary
    generateItinerary(destinationId, days, travelers, budget) {
        const dest = AppState.destinations.find(d => d.id === destinationId);
        if (!dest) return null;

        const itinerary = {
            destination: dest,
            days: [],
            totalDays: days,
            travelers: travelers,
            estimatedBudget: budget
        };

        const activities = [
            { time: '09:00 AM', type: 'Breakfast', title: 'Local Breakfast' },
            { time: '10:30 AM', type: 'Sightseeing', title: 'Major Landmark Visit' },
            { time: '01:00 PM', type: 'Lunch', title: 'Lunch at Popular Spot' },
            { time: '02:30 PM', type: 'Activity', title: 'Cultural Experience / Museum' },
            { time: '05:00 PM', type: 'Relax', title: 'Sunset Views / Cafe' },
            { time: '07:30 PM', type: 'Dinner', title: 'Dinner at Top Rated Restaurant' },
            { time: '09:30 PM', type: 'Nightlife', title: 'Emergency / Leisure Time' }
        ];

        for (let i = 1; i <= days; i++) {
            const dayPlan = {
                day: i,
                activities: activities.map(act => ({
                    ...act,
                    description: this.getActivityDescription(act.type, dest, i)
                }))
            };
            itinerary.days.push(dayPlan);
        }

        return itinerary;
    },

    getActivityDescription(type, dest, day) {
        const highlights = dest.highlights || ['City Center', 'Old Town', 'Local Market'];
        const highlight = highlights[(day - 1) % highlights.length];

        switch (type) {
            case 'Breakfast': return `Enjoy traditional ${dest.name} breakfast near ${highlight}.`;
            case 'Sightseeing': return `Visit ${highlight} and explore the surrounding area.`;
            case 'Lunch': return `Try local delicacies at a restaurant near ${highlight}.`;
            case 'Activity': return `Guided tour of historical sites or ${dest.category} experiences.`;
            case 'Relax': return `Relax at a scenic spot overlooking the city.`;
            case 'Dinner': return `Fine dining experience featuring regional cuisine.`;
            case 'Nightlife': return `Explore the local nightlife or take a peaceful evening walk.`;
            default: return 'Free time to explore on your own.';
        }
    },

    // Save plan to user profile
    savePlan(plan) {
        let plans = StorageService.get('userTripPlans') || [];
        plans.push({
            id: Helpers.generateId(),
            createdAt: new Date().toISOString(),
            ...plan
        });
        StorageService.set('userTripPlans', plans);
        updateState({ tripPlans: plans });
        return true;
    }
};

// Export
window.TripPlanner = TripPlanner;
