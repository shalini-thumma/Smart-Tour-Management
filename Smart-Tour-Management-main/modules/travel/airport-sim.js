// ========================================
// AIRPORT SIM LOCATIONS (home page map)
// Premium, user-friendly SIM shop finder
// ========================================

let airportSimByDest = {};
let homeSimMapInstance = null;
let homeSimMarkerLayer = null;

document.addEventListener('DOMContentLoaded', () => {
    loadAirportSimData();
    const btn = document.getElementById('homeSimShowMap');
    if (btn) {
        btn.addEventListener('click', showHomeSimMap);
    }
    renderSimStepGuide();
});

async function loadAirportSimData() {
    try {
        const res = await fetch('data/airport-sim.json');
        if (!res.ok) throw new Error('airport-sim load failed');
        airportSimByDest = await res.json();
        console.log('Airport SIM data loaded:', Object.keys(airportSimByDest).length, 'destinations');
    } catch (e) {
        console.warn('airport-sim.json:', e);
        airportSimByDest = {};
    }
}

// ─── Enhanced step guide ─────────────────────────────────────────────────────────
function renderSimStepGuide() {
    const guideEl = document.getElementById('simStepGuide');
    if (!guideEl) return;

    const steps = [
        { 
            icon: '🌍', 
            label: 'Choose Destination', 
            desc: 'Select where you\'re traveling from the dropdown',
            tip: 'Popular destinations have mapped SIM shops'
        },
        { 
            icon: '📍', 
            label: 'Find Shops', 
            desc: 'Click to see SIM retailers near the airport',
            tip: 'Shops are within walking distance of arrivals'
        },
        { 
            icon: '📱', 
            label: 'Buy SIM Card', 
            desc: 'Purchase prepaid SIM on arrival',
            tip: 'Bring passport for activation'
        },
        { 
            icon: '🌐', 
            label: 'Stay Connected', 
            desc: 'Enjoy data, calls & local number',
            tip: 'Typical setup takes 10-15 minutes'
        }
    ];

    guideEl.innerHTML = `
        <div style="background:linear-gradient(135deg, rgba(229,57,53,0.03) 0%, rgba(102,126,234,0.03) 100%); border:1px solid rgba(229,57,53,0.1); border-radius:16px; padding:20px; margin-bottom:20px;">
            <h4 style="font-size:16px; font-weight:700; margin-bottom:16px; text-align:center; color:var(--text-primary);">📱 How to Get Your Travel SIM Card</h4>
            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(200px,1fr)); gap:14px;">
                ${steps.map((s, i) => `
                    <div style="background:var(--bg-card); border:1px solid var(--border-color); border-radius:14px; padding:18px 16px; text-align:center; position:relative; transition:all 0.2s; cursor:default;"
                         onmouseover="this.style.borderColor='rgba(229,57,53,0.3)'; this.style.transform='translateY(-2px)';"
                         onmouseout="this.style.borderColor=''; this.style.transform='';">
                        <div style="position:absolute; top:8px; right:12px; background:var(--primary-gradient); color:white; font-size:10px; font-weight:700; padding:2px 8px; border-radius:12px; letter-spacing:0.05em;">${i + 1}</div>
                        <div style="font-size:32px; margin-bottom:12px; filter:drop-shadow(0 2px 4px rgba(0,0,0,0.1));">${s.icon}</div>
                        <p style="font-size:13px; font-weight:700; color:var(--mmt-red); margin-bottom:6px; text-transform:uppercase; letter-spacing:0.04em;">${s.label}</p>
                        <p style="font-size:12px; color:var(--text-secondary); line-height:1.5; margin-bottom:8px;">${s.desc}</p>
                        <div style="background:rgba(102,126,234,0.08); border-radius:8px; padding:6px 8px;">
                            <p style="font-size:11px; color:var(--text-muted); margin:0; line-height:1.4;">💡 ${s.tip}</p>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

// ─── SIM plan data per carrier (generic plans) ───────────────────────────────
const SIM_PLANS = {
    tourist_standard: { name: 'Tourist Standard', data: '5 GB', calls: '100 min', validity: '15 days', price_range: '$8–$15' },
    tourist_plus: { name: 'Tourist Plus', data: '15 GB', calls: 'Unlimited', validity: '30 days', price_range: '$15–$28' },
    data_only: { name: 'Data Only', data: '3 GB', calls: 'None', validity: '7 days', price_range: '$5–$10' }
};

// ─── Main function: show SIM shop map ────────────────────────────────────────
function showHomeSimMap() {
    const destId = document.getElementById('homeSimDestination')?.value;
    const listEl = document.getElementById('homeSimShopList');
    const mapEl  = document.getElementById('homeSimMap');

    if (!destId) {
        Helpers.showNotification('Please select a destination first', 'error');
        return;
    }

    const dest = (AppState.destinations || []).find(d => d.id === destId);
    const destName = dest ? dest.name : 'your destination';
    const data = airportSimByDest[destId];

    if (!data || !data.airport) {
        // No mapped data — show friendly fallback
        if (listEl) {
            listEl.innerHTML = `
                <div style="background:var(--bg-card); border:1px solid var(--border-color); border-radius:14px; padding:22px 20px; margin-top:10px;">
                    <div style="text-align:center; margin-bottom:18px;">
                        <div style="font-size:42px; margin-bottom:10px;">📡</div>
                        <p style="font-size:16px; font-weight:700; margin-bottom:6px;">SIM Data Not Mapped for ${destName}</p>
                        <p style="color:var(--text-secondary); font-size:13px; line-height:1.65;">We're still mapping SIM retailers for this city. Here's what you can do:</p>
                    </div>
                    <div style="display:flex; flex-direction:column; gap:10px; margin-bottom:16px;">
                        <div style="background:var(--bg-tertiary); border-radius:10px; padding:12px 14px; display:flex; align-items:flex-start; gap:10px;">
                            <span style="font-size:18px; flex-shrink:0;">🗺️</span>
                            <div>
                                <p style="font-size:13px; font-weight:600; margin-bottom:2px;">Use the Map</p>
                                <p style="font-size:12px; color:var(--text-secondary);">Search "SIM card" or "mobile shop" near the airport in Utilities → Map.</p>
                            </div>
                        </div>
                        <div style="background:var(--bg-tertiary); border-radius:10px; padding:12px 14px; display:flex; align-items:flex-start; gap:10px;">
                            <span style="font-size:18px; flex-shrink:0;">🏢</span>
                            <div>
                                <p style="font-size:13px; font-weight:600; margin-bottom:2px;">Check the Airport Website</p>
                                <p style="font-size:12px; color:var(--text-secondary);">Most international airports list shops and services on their official site.</p>
                            </div>
                        </div>
                        <div style="background:var(--bg-tertiary); border-radius:10px; padding:12px 14px; display:flex; align-items:flex-start; gap:10px;">
                            <span style="font-size:18px; flex-shrink:0;">📦</span>
                            <div>
                                <p style="font-size:13px; font-weight:600; margin-bottom:2px;">Buy at Arrivals</p>
                                <p style="font-size:12px; color:var(--text-secondary);">Look for local carrier kiosks in the baggage claim or arrivals hall.</p>
                            </div>
                        </div>
                    </div>
                    <button class="btn btn-mmt-outline btn-block" onclick="if(window.showSection) window.showSection('utilities');">
                        Open Utilities Map →
                    </button>
                </div>
            `;
        }

        if (typeof L !== 'undefined' && mapEl) {
            if (!homeSimMapInstance) {
                homeSimMapInstance = L.map('homeSimMap').setView([20, 0], 2);
                L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                    attribution: '© OpenStreetMap', maxZoom: 19
                }).addTo(homeSimMapInstance);
            } else {
                homeSimMapInstance.setView([20, 0], 2);
            }
            homeSimMapInstance.invalidateSize();
        }
        return;
    }

    // ─── Render SIM shop list ──────────────────────────────────────────────────
    if (listEl) {
        const shopCount = (data.simShops || []).length;
        listEl.innerHTML = `
            <div style="margin-top:12px;">
                <!-- Airport Info -->
                <div style="background:linear-gradient(135deg, rgba(229,57,53,0.08) 0%, rgba(102,126,234,0.08) 100%); border:1px solid rgba(229,57,53,0.2); border-radius:12px; padding:14px 16px; margin-bottom:14px; display:flex; align-items:center; gap:12px;">
                    <span style="font-size:28px;">✈️</span>
                    <div>
                        <p style="font-size:11px; font-weight:700; color:var(--mmt-red); text-transform:uppercase; letter-spacing:0.06em; margin-bottom:2px;">Nearest Airport</p>
                        <p style="font-size:15px; font-weight:700;">${data.airport.name}</p>
                    </div>
                </div>

                <!-- SIM Plans Overview -->
                <div style="margin-bottom:14px;">
                    <p style="font-size:12px; font-weight:700; color:var(--text-secondary); text-transform:uppercase; letter-spacing:0.05em; margin-bottom:8px;">💰 Typical SIM Plans Available</p>
                    <div style="display:flex; flex-direction:column; gap:6px;">
                        ${Object.values(SIM_PLANS).map(plan => `
                            <div style="background:var(--bg-card); border:1px solid var(--border-color); border-radius:10px; padding:10px 13px; display:flex; align-items:center; gap:8px;">
                                <div style="flex:1;">
                                    <p style="font-size:13px; font-weight:700; margin-bottom:1px;">${plan.name}</p>
                                    <p style="font-size:11px; color:var(--text-secondary);">${plan.data} data · ${plan.calls} calls · ${plan.validity}</p>
                                </div>
                                <span style="font-size:13px; font-weight:800; color:#43e97b; white-space:nowrap;">${plan.price_range}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <!-- Enhanced SIM Shops List -->
                <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:10px;">
                    <p style="font-size:12px; font-weight:700; color:var(--text-secondary); text-transform:uppercase; letter-spacing:0.05em;">📱 SIM Shops Near Airport (${shopCount})</p>
                    <button onclick="window.print()" style="background:none; border:1px solid var(--border-color); color:var(--text-secondary); padding:4px 10px; border-radius:6px; font-size:11px; cursor:pointer;" onmouseover="this.style.borderColor='var(--mmt-red)';" onmouseout="this.style.borderColor='';">
                        🖨️ Print List
                    </button>
                </div>
                <div style="display:flex; flex-direction:column; gap:10px; margin-bottom:14px;">
                    ${(data.simShops || []).map((s, i) => `
                        <div style="background:var(--bg-card); border:1px solid var(--border-color); border-radius:12px; padding:16px; display:flex; align-items:flex-start; gap:12px; transition:all 0.2s; position:relative;"
                             onmouseover="this.style.borderColor='rgba(229,57,53,0.4)'; this.style.backgroundColor='rgba(229,57,53,0.04)'; this.style.transform='translateY(-1px)'"
                             onmouseout="this.style.borderColor=''; this.style.backgroundColor=''; this.style.transform='';">
                            <div style="position:absolute; top:10px; right:10px;">
                                <span style="background:var(--primary-gradient); color:white; font-size:10px; font-weight:800; padding:2px 8px; border-radius:12px;">${i + 1}</span>
                            </div>
                            <div style="background:rgba(229,57,53,0.1); border-radius:10px; width:40px; height:40px; display:flex; align-items:center; justify-content:center; flex-shrink:0; margin-top:2px;">
                                <span style="font-size:20px;">📱</span>
                            </div>
                            <div style="flex:1;">
                                <div style="display:flex; align-items:center; gap:8px; margin-bottom:4px;">
                                    <p style="font-weight:700; font-size:14px; margin:0;">${s.name}</p>
                                    <span style="font-size:10px; background:rgba(67,233,123,0.12); color:#43e97b; padding:2px 6px; border-radius:6px; font-weight:600;">Available</span>
                                </div>
                                <p style="color:var(--text-muted); font-size:12px; line-height:1.5; margin-bottom:8px;">${s.note || 'Located in airport terminal - easy to find after baggage claim'}</p>
                                <div style="display:flex; gap:6px; margin-top:8px; flex-wrap:wrap;">
                                    <span style="font-size:10px; background:rgba(67,233,123,0.12); color:#43e97b; padding:3px 8px; border-radius:6px; font-weight:600;">✓ Prepaid SIM</span>
                                    <span style="font-size:10px; background:rgba(102,126,234,0.12); color:#8b9cf7; padding:3px 8px; border-radius:6px; font-weight:600;">📶 Data Plans</span>
                                    <span style="font-size:10px; background:rgba(229,57,53,0.12); color:var(--mmt-red); padding:3px 8px; border-radius:6px; font-weight:600;">🪪 ID Required</span>
                                    <span style="font-size:10px; background:rgba(255,193,7,0.12); color:#ffc107; padding:3px 8px; border-radius:6px; font-weight:600;">⏰ Quick Setup</span>
                                </div>
                            </div>
                        </div>
                    `).join('')}
                </div>

                <!-- Enhanced Pro Tips -->
                <div style="background:linear-gradient(135deg, rgba(67,233,123,0.08) 0%, rgba(56,249,215,0.08) 100%); border:1px solid rgba(67,233,123,0.25); border-radius:12px; padding:16px 18px;">
                    <div style="display:flex; align-items:center; gap:8px; margin-bottom:12px;">
                        <span style="font-size:20px; background:rgba(67,233,123,0.15); border-radius:8px; width:32px; height:32px; display:flex; align-items:center; justify-content:center;">💡</span>
                        <p style="font-size:13px; font-weight:700; color:#43e97b; margin:0; text-transform:uppercase; letter-spacing:0.04em;">Expert Tips for Buying SIM Cards</p>
                    </div>
                    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(200px,1fr)); gap:10px;">
                        <div style="display:flex; gap:8px; align-items:flex-start;">
                            <span style="font-size:16px; flex-shrink:0; margin-top:2px;">🪪</span>
                            <div>
                                <p style="font-size:12px; font-weight:600; color:var(--text-primary); margin-bottom:2px;">Bring Your Passport</p>
                                <p style="font-size:11px; color:var(--text-secondary); margin:0; line-height:1.5;">Required for SIM activation in most countries</p>
                            </div>
                        </div>
                        <div style="display:flex; gap:8px; align-items:flex-start;">
                            <span style="font-size:16px; flex-shrink:0; margin-top:2px;">📶</span>
                            <div>
                                <p style="font-size:12px; font-weight:600; color:var(--text-primary); margin-bottom:2px;">Unlock Your Phone</p>
                                <p style="font-size:11px; color:var(--text-secondary); margin:0; line-height:1.5;">Contact your carrier before traveling</p>
                            </div>
                        </div>
                        <div style="display:flex; gap:8px; align-items:flex-start;">
                            <span style="font-size:16px; flex-shrink:0; margin-top:2px;">💰</span>
                            <div>
                                <p style="font-size:12px; font-weight:600; color:var(--text-primary); margin-bottom:2px;">Compare Prices</p>
                                <p style="font-size:11px; color:var(--text-secondary); margin:0; line-height:1.5;">Check multiple shops for best deals</p>
                            </div>
                        </div>
                        <div style="display:flex; gap:8px; align-items:flex-start;">
                            <span style="font-size:16px; flex-shrink:0; margin-top:2px;">⏰</span>
                            <div>
                                <p style="font-size:12px; font-weight:600; color:var(--text-primary); margin-bottom:2px;">Buy Early</p>
                                <p style="font-size:11px; color:var(--text-secondary); margin:0; line-height:1.5;">Airport shops have better stock & service</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    // ─── Render Leaflet map ────────────────────────────────────────────────────
    if (typeof L === 'undefined' || !mapEl) return;

    if (!homeSimMapInstance) {
        homeSimMapInstance = L.map('homeSimMap');
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap', maxZoom: 19
        }).addTo(homeSimMapInstance);
    }

    if (homeSimMarkerLayer) {
        homeSimMapInstance.removeLayer(homeSimMarkerLayer);
    }
    homeSimMarkerLayer = L.layerGroup().addTo(homeSimMapInstance);

    const a = data.airport;

    // Airport marker
    const airportIcon = L.divIcon({
        className: 'home-sim-marker-airport',
        html: '<span class="home-sim-pin">✈</span>',
        iconSize: [32, 32],
        iconAnchor: [16, 32]
    });
    L.marker([a.lat, a.lng], { icon: airportIcon })
        .bindPopup(`<strong>✈️ ${a.name}</strong><br><span style="font-size:12px; color:#666;">Main Airport Terminal</span>`)
        .addTo(homeSimMarkerLayer);

    // SIM shop markers
    const shopIcon = L.divIcon({
        className: 'home-sim-marker-shop',
        html: '<span class="home-sim-pin">📱</span>',
        iconSize: [28, 28],
        iconAnchor: [14, 28]
    });
    (data.simShops || []).forEach((shop, i) => {
        L.marker([shop.lat, shop.lng], { icon: shopIcon })
            .bindPopup(`<strong>📱 ${shop.name}</strong><br><span style="font-size:12px; color:#666;">${shop.note || 'Airport SIM Retailer'}</span>`)
            .addTo(homeSimMarkerLayer);
    });

    const bounds = L.latLngBounds([[a.lat, a.lng]]);
    (data.simShops || []).forEach(s => bounds.extend([s.lat, s.lng]));
    homeSimMapInstance.fitBounds(bounds, { padding: [40, 40], maxZoom: 15 });

    setTimeout(() => homeSimMapInstance.invalidateSize(), 200);
    Helpers.showNotification(`Found ${(data.simShops || []).length} SIM shops near ${a.name} 📱`, 'success');
}

window.showHomeSimMap = showHomeSimMap;
