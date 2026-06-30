// ========================================
// BUDGET PLANNER MODULE
// AI-powered budget prediction and expense tracking
// ========================================

// ========== INITIALIZATION ==========
document.addEventListener('DOMContentLoaded', () => {
    initBudgetPlanner();
});

function initBudgetPlanner() {
    const budgetForm = document.getElementById('budgetForm');
    if (budgetForm) {
        budgetForm.addEventListener('submit', handleBudgetPrediction);
    }

    const homeBudgetForm = document.getElementById('homeBudgetForm');
    if (homeBudgetForm) {
        homeBudgetForm.addEventListener('submit', handleHomeBudgetPrediction);
    }

    const openFull = document.getElementById('openFullBudgetPlanner');
    if (openFull) {
        openFull.addEventListener('click', (e) => {
            e.preventDefault();
            const hid = document.getElementById('homeBudgetDestination')?.value;
            const days = document.getElementById('homeTripDays')?.value;
            const trav = document.getElementById('homeTravelers')?.value;
            const maxB = document.getElementById('homeMaxBudget')?.value;
            if (hid) {
                const mainDest = document.getElementById('budgetDestination');
                if (mainDest) mainDest.value = hid;
            }
            if (days) {
                const td = document.getElementById('tripDays');
                if (td) td.value = days;
            }
            if (trav) {
                const tv = document.getElementById('travelers');
                if (tv) tv.value = trav;
            }
            const mb = document.getElementById('maxBudget');
            if (mb && maxB !== undefined) mb.value = maxB || '';
            if (window.showSection) window.showSection('budget');
        });
    }
}

async function handleBudgetPrediction(e) {
    e.preventDefault();

    const destinationId = document.getElementById('budgetDestination').value;
    const days = parseInt(document.getElementById('tripDays').value);
    const travelers = parseInt(document.getElementById('travelers').value);

    if (!destinationId || !days || !travelers) {
        Helpers.showNotification('Please fill in all fields', 'error');
        return;
    }

    // Get destination details
    const destination = AppState.destinations.find(d => d.id === destinationId);
    if (!destination) {
        Helpers.showNotification('Destination not found', 'error');
        return;
    }

    // For now, use rule-based prediction (ML model to be implemented later)
    const prediction = predictBudget(destination, days, travelers);

    displayBudgetPrediction(prediction, destination, 'main');

    // Check max budget
    const maxBudget = parseFloat(document.getElementById('maxBudget').value) || 0;
    if (maxBudget > 0 && prediction.total > maxBudget) {
        Helpers.showNotification(`⚠️ Warning: Predicted cost (${Helpers.formatCurrency(prediction.total)}) exceeds your budget of ${Helpers.formatCurrency(maxBudget)}!`, 'error');
    }
}

function handleHomeBudgetPrediction(e) {
    e.preventDefault();

    const destinationId = document.getElementById('homeBudgetDestination').value;
    const days = parseInt(document.getElementById('homeTripDays').value, 10);
    const travelers = parseInt(document.getElementById('homeTravelers').value, 10);

    if (!destinationId || !days || !travelers) {
        Helpers.showNotification('Please fill in destination, days, and travelers', 'error');
        return;
    }

    const destination = AppState.destinations.find(d => d.id === destinationId);
    if (!destination) {
        Helpers.showNotification('Destination not found', 'error');
        return;
    }

    const prediction = predictBudget(destination, days, travelers);
    displayBudgetPrediction(prediction, destination, 'home');

    const maxBudget = parseFloat(document.getElementById('homeMaxBudget').value) || 0;
    if (maxBudget > 0 && prediction.total > maxBudget) {
        Helpers.showNotification(
            `⚠️ Estimate (${Helpers.formatCurrency(prediction.total)}) exceeds your max of ${Helpers.formatCurrency(maxBudget)}.`,
            'error'
        );
    }

    document.getElementById('home-budget')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function predictBudget(destination, days, travelers) {
    // Rule-based prediction algorithm
    // This will be replaced with ML model later

    const baseDaily = destination.avgCost / 7; // Avg cost divided by typical week

    // Category multipliers
    const categoryMultipliers = {
        'beach': 1.0,
        'mountain': 1.2,
        'city': 1.3,
        'cultural': 0.9,
        'adventure': 1.4
    };

    const multiplier = categoryMultipliers[destination.category] || 1.0;

    // Calculate components
    const accommodationPerDay = baseDaily * 0.35 * multiplier;
    const foodPerDay = baseDaily * 0.25;
    const transportPerDay = baseDaily * 0.15;
    const activitiesPerDay = baseDaily * 0.20 * multiplier;
    const miscPerDay = baseDaily * 0.05;

    // Total per person
    const totalPerPerson = (accommodationPerDay + foodPerDay + transportPerDay + activitiesPerDay + miscPerDay) * days;

    // Adjust for group size (small discount for multiple travelers)
    const groupDiscount = travelers > 1 ? 0.9 : 1.0;
    const grandTotal = totalPerPerson * travelers * groupDiscount;

    return {
        total: Math.round(grandTotal),
        perPerson: Math.round(totalPerPerson * groupDiscount),
        breakdown: {
            accommodation: Math.round(accommodationPerDay * days * travelers * groupDiscount),
            food: Math.round(foodPerDay * days * travelers),
            transport: Math.round(transportPerDay * days * travelers * groupDiscount),
            activities: Math.round(activitiesPerDay * days * travelers),
            misc: Math.round(miscPerDay * days * travelers)
        },
        days,
        travelers,
        destination: destination.name
    };
}

function displayBudgetPrediction(prediction, destination, panel = 'main') {
    const ids =
        panel === 'home'
            ? {
                  results: 'homeBudgetResults',
                  amount: 'homePredictedBudget',
                  breakdown: 'homeExpenseBreakdown'
              }
            : {
                  results: 'budgetResults',
                  amount: 'predictedBudget',
                  breakdown: 'expenseBreakdown'
              };

    const resultsDiv = document.getElementById(ids.results);
    const predictedBudgetDiv = document.getElementById(ids.amount);
    const breakdownDiv = document.getElementById(ids.breakdown);

    if (!resultsDiv || !predictedBudgetDiv || !breakdownDiv) return;

    resultsDiv.style.display = 'flex';
    predictedBudgetDiv.textContent = Helpers.formatCurrency(prediction.total);

    const categories = Object.keys(prediction.breakdown);
    const total = prediction.total;

    // ── Enhanced coverage details per category ───────────────────────────────
    const coverageDetails = {
        accommodation: {
            emoji: '🏨',
            label: 'Accommodation',
            covers: ['Hotel stay (room, taxes, resort fees)', 'Free WiFi & basic amenities', 'Daily housekeeping service', '24/7 front desk support'],
            tips: 'Budget includes mid-range hotels with good ratings. Luxury upgrades cost extra.'
        },
        food: {
            emoji: '🍽️',
            label: 'Food & Dining',
            covers: ['3 meals per day (local cuisine)', 'Street food experiences', 'Restaurant dining (mid-range)', 'Coffee, tea & soft drinks'],
            tips: 'Mix of local restaurants and popular eateries. Fine dining costs extra.'
        },
        transport: {
            emoji: '🚗',
            label: 'Local Transport',
            covers: ['Airport transfers', 'Public transit (metro/bus)', 'Taxi/ride-sharing within city', 'Day trip transportation'],
            tips: 'Includes daily travel within destination. Private tours cost extra.'
        },
        activities: {
            emoji: '🎭',
            label: 'Activities & Sightseeing',
            covers: ['Entry fees to major attractions', 'Guided city tours', 'Museum & monument tickets', 'Cultural experiences'],
            tips: 'Covers main tourist attractions. Adventure sports and special events cost extra.'
        },
        misc: {
            emoji: '🎒',
            label: 'Miscellaneous',
            covers: ['Local shopping & souvenirs', 'Travel guidebooks/maps', 'Emergency buffer fund', 'Tips for good service'],
            tips: 'Flexible spending for unexpected needs and small purchases.'
        }
    };

    breakdownDiv.innerHTML = `
        <h3 style="margin-bottom: 18px; font-size:18px;">💸 Expense Breakdown</h3>
        <div style="margin-bottom: 28px;">
            ${categories
                .map(category => {
                    const amount = prediction.breakdown[category];
                    const percentage = ((amount / total) * 100).toFixed(1);
                    const info = coverageDetails[category] || { emoji: '📌', label: category, covers: [] };
                    return `
                    <div style="margin-bottom: 16px;">
                        <div style="display: flex; justify-content: space-between; margin-bottom: 5px; align-items:center;">
                            <span style="font-size:14px; display:flex; align-items:center; gap:6px; font-weight:600;">${info.emoji} ${info.label}</span>
                            <span style="font-weight: 700; color:var(--text-primary);">${Helpers.formatCurrency(amount)}</span>
                        </div>
                        <div style="background: var(--bg-tertiary); height: 8px; border-radius: 4px; overflow: hidden; margin-bottom:4px;">
                            <div style="background: var(--primary-gradient); height: 100%; width: ${percentage}%; border-radius:4px; transition: width 0.8s ease;"></div>
                        </div>
                        <small style="color: var(--text-muted);">${percentage}% of total</small>
                    </div>
                `;
                })
                .join('')}
        </div>

        <!-- What's Covered in Your Trip -->
        <div style="background: linear-gradient(135deg, rgba(229,57,53,0.06) 0%, rgba(102,126,234,0.06) 100%); border:1px solid rgba(229,57,53,0.18); border-radius:14px; padding:20px 22px; margin-bottom:20px;">
            <h4 style="margin-bottom:14px; font-size:16px; display:flex; align-items:center; gap:8px;">
                <span style="font-size:20px;">✅</span> What's Covered in Your ${prediction.days}-Day ${destination.name} Trip
            </h4>
            <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(220px, 1fr)); gap:12px;">
                ${categories.map(cat => {
                    const info = coverageDetails[cat] || { emoji: '📌', label: cat, covers: [], tips: '' };
                    return `
                    <div style="background:var(--bg-card); border:1px solid var(--border-color); border-radius:12px; padding:16px; position:relative;">
                        <div style="display:flex; align-items:center; gap:8px; margin-bottom:10px;">
                            <span style="font-size:20px; background:rgba(229,57,53,0.1); border-radius:8px; width:36px; height:36px; display:flex; align-items:center; justify-content:center;">${info.emoji}</span>
                            <div>
                                <p style="font-size:14px; font-weight:700; margin:0; line-height:1.2;">${info.label}</p>
                                <p style="font-size:12px; color:var(--mmt-red); font-weight:600;">${Helpers.formatCurrency(prediction.breakdown[cat])}</p>
                            </div>
                        </div>
                        <ul style="margin:0 0 8px 0; padding-left:0; list-style:none;">
                            ${info.covers.map(c => `<li style="font-size:11px; color:var(--text-secondary); margin-bottom:3px; display:flex; align-items:flex-start; gap:4px;"><span style="color:#43e97b; flex-shrink:0; font-size:10px;">✓</span>${c}</li>`).join('')}
                        </ul>
                        ${info.tips ? `<div style="background:rgba(102,126,234,0.08); border-left:2px solid #667eea; padding:6px 8px; border-radius:4px; margin-top:8px;"><p style="font-size:10px; color:var(--text-muted); margin:0; line-height:1.4;">💡 ${info.tips}</p></div>` : ''}
                    </div>
                    `;
                }).join('')}
            </div>
        </div>

        <!-- What's NOT Covered -->
        <div style="background:rgba(255,193,7,0.08); border:1px solid rgba(255,193,7,0.25); border-radius:14px; padding:18px 20px; margin-bottom:20px;">
            <h4 style="margin-bottom:12px; font-size:15px; display:flex; align-items:center; gap:8px; color:var(--mmt-red);">
                <span style="font-size:18px;">⚠️</span> What's NOT Included
            </h4>
            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(200px,1fr)); gap:8px;">
                <div style="display:flex; align-items:flex-start; gap:6px;">
                    <span style="color:var(--mmt-red); font-size:12px; flex-shrink:0;">✈️</span>
                    <p style="font-size:12px; color:var(--text-secondary); margin:0;">International flights to/from ${destination.location}</p>
                </div>
                <div style="display:flex; align-items:flex-start; gap:6px;">
                    <span style="color:var(--mmt-red); font-size:12px; flex-shrink:0;">🛂</span>
                    <p style="font-size:12px; color:var(--text-secondary); margin:0;">Visa fees & travel insurance</p>
                </div>
                <div style="display:flex; align-items:flex-start; gap:6px;">
                    <span style="color:var(--mmt-red); font-size:12px; flex-shrink:0;">🍷</span>
                    <p style="font-size:12px; color:var(--text-secondary); margin:0;">Alcohol & premium dining</p>
                </div>
                <div style="display:flex; align-items:flex-start; gap:6px;">
                    <span style="color:var(--mmt-red); font-size:12px; flex-shrink:0;">🛍️</span>
                    <p style="font-size:12px; color:var(--text-secondary); margin:0;">Luxury shopping & personal items</p>
                </div>
                <div style="display:flex; align-items:flex-start; gap:6px;">
                    <span style="color:var(--mmt-red); font-size:12px; flex-shrink:0;">🎯</span>
                    <p style="font-size:12px; color:var(--text-secondary); margin:0;">Adventure sports & special activities</p>
                </div>
                <div style="display:flex; align-items:flex-start; gap:6px;">
                    <span style="color:var(--mmt-red); font-size:12px; flex-shrink:0;">📱</span>
                    <p style="font-size:12px; color:var(--text-secondary); margin:0;">International SIM cards & roaming</p>
                </div>
            </div>
        </div>

        <div style="background: var(--bg-tertiary); padding: 18px; border-radius: 12px; border:1px solid var(--border-color); margin-bottom:12px;">
            <h4 style="margin-bottom: 12px; font-size:15px;">📋 Trip Summary</h4>
            <p style="color: var(--text-secondary); line-height: 2.1; font-size:14px;">
                <strong>Destination:</strong> ${destination.name}, ${destination.location}<br>
                <strong>Category:</strong> ${destination.category.charAt(0).toUpperCase() + destination.category.slice(1)} destination<br>
                <strong>Duration:</strong> ${prediction.days} days<br>
                <strong>Travelers:</strong> ${prediction.travelers} ${prediction.travelers > 1 ? 'people' : 'person'}${prediction.travelers > 1 ? ' <span style="color:#43e97b; font-size:12px;">(10% group discount applied)</span>' : ''}<br>
                <strong>Per Person:</strong> ${Helpers.formatCurrency(prediction.perPerson)}<br>
                <strong>Suggested Hotel Budget:</strong> ~${Helpers.formatCurrency(Math.round(prediction.breakdown.accommodation / prediction.days))}/night
            </p>
        </div>

        <div style="margin-top: 8px; padding: 13px 16px; background: rgba(67, 233, 123, 0.08); border-left: 3px solid #43e97b; border-radius: 6px;">
            <p style="font-size: 13px; color: var(--text-secondary);">
                💡 <strong>Note:</strong> International flights are <strong>not included</strong> in this estimate. Costs are based on typical on-ground expenses for ${destination.name}. Actual spend may vary.
            </p>
        </div>
    `;

    // ── Affordable Hotels Section ──────────────────────────────
    const nightlyBudget = Math.round(prediction.breakdown.accommodation / prediction.days);
    const destIdField = panel === 'home' ? 'homeBudgetDestination' : 'budgetDestination';
    const destId = document.getElementById(destIdField)?.value;

    const affordableContainerId = panel === 'home' ? 'homeAffordableHotels' : 'affordableHotels';
    let affordableContainer = document.getElementById(affordableContainerId);
    if (!affordableContainer) {
        affordableContainer = document.createElement('div');
        affordableContainer.id = affordableContainerId;
        breakdownDiv.after(affordableContainer);
    }

    if (destId && window.getHotelsForBudgetAndDest) {
        const hotels = window.getHotelsForBudgetAndDest(destId, nightlyBudget);
        if (hotels.length > 0) {
            affordableContainer.innerHTML = `
                <div style="margin-top:28px;">
                    <h3 style="margin-bottom:6px; font-size:17px;">🏨 Hotels You Can Afford in ${destination.name}</h3>
                    <p style="color:var(--text-muted); font-size:13px; margin-bottom:16px;">Based on your nightly accommodation budget of <strong>${Helpers.formatCurrency(nightlyBudget)}/night</strong></p>
                    <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(240px,1fr)); gap:14px;">
                        ${hotels.slice(0, 6).map(h => `
                            <div onclick="window.showSection('hotels'); setTimeout(()=>{ if(window.filterHotelsByDestination) window.filterHotelsByDestination('${destId}', '${destination.name}'); window.showHotelDetail('${h.id}');}, 200);" 
                                style="background:var(--bg-card); border:1px solid var(--border-color); border-radius:12px; overflow:hidden; cursor:pointer; transition:all 0.2s;"
                                onmouseover="this.style.transform='translateY(-4px)'; this.style.boxShadow='var(--shadow-md)';" onmouseout="this.style.transform=''; this.style.boxShadow=''">
                                <img src="${h.image}" alt="${h.name}" style="width:100%; height:130px; object-fit:cover;">
                                <div style="padding:12px 14px;">
                                    <p style="font-weight:700; font-size:14px; margin-bottom:4px;">${h.name}</p>
                                    <p style="color:var(--text-muted); font-size:12px; margin-bottom:8px;">⭐ ${h.rating} · ${h.category}</p>
                                    <p style="background:var(--primary-gradient); -webkit-background-clip:text; -webkit-text-fill-color:transparent; font-weight:800; font-size:15px;">${Helpers.formatCurrency(h.pricePerNight)}<small style="-webkit-text-fill-color:var(--text-muted); font-size:11px; font-weight:400">/night</small></p>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                    ${ hotels.length > 6 ? `<p style="text-align:center; margin-top:16px;"><button class="btn btn-mmt-outline" onclick="window.showSection('hotels'); setTimeout(()=>window.filterHotelsByDestination('${destId}','${destination.name}'),200)">View all ${hotels.length} affordable hotels →</button></p>` : '' }
                </div>
            `;
        } else {
            affordableContainer.innerHTML = `<p style="margin-top:20px; color:var(--text-muted); font-size:14px;">💡 No hotels match your nightly budget (<strong>${Helpers.formatCurrency(nightlyBudget)}/night</strong>) for this destination. Try increasing your max budget or reducing trip days.</p>`;
        }
    } else {
        affordableContainer.innerHTML = '';
    }

    if (AppState.currentUser && panel === 'main') {
        saveBudgetPlan(prediction);
    }

    Helpers.showNotification(panel === 'home' ? 'Estimate ready!' : 'Budget prediction generated!', 'success');
}

function saveBudgetPlan(prediction) {
    let budgetPlans = StorageService.get('budgetPlans') || [];

    const plan = {
        id: Helpers.generateId(),
        userId: AppState.currentUser.id,
        ...prediction,
        createdAt: new Date().toISOString()
    };

    budgetPlans.push(plan);
    StorageService.set('budgetPlans', budgetPlans);
}

// ========== ML MODEL INTEGRATION (PLACEHOLDER) ==========
// This function will be implemented when ML backend is ready
async function getPredictionFromMLModel(destination, days, travelers) {
    try {
        const response = await fetch('http://localhost:5000/predict', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                destination: destination.name,
                location: destination.location,
                category: destination.category,
                days: days,
                travelers: travelers
            })
        });

        if (!response.ok) {
            throw new Error('ML API not available');
        }

        const data = await response.json();
        return data.prediction;
    } catch (error) {
        console.log('ML API not available, using rule-based prediction');
        return null;
    }
}

// Export functions
window.predictBudget = predictBudget;
window.saveBudgetPlan = saveBudgetPlan;
