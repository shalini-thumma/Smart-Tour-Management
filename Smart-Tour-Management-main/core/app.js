// ========================================
// CORE APP INITIALIZATION
// Main app entry point, routing, and initialization
// ========================================

// ========== INITIALIZE APP ==========
document.addEventListener('DOMContentLoaded', () => {
    initApp();
    initNavigation();
    initModals();
    checkAuthStatus();
    loadInitialData();
    initSearchTabs();
    initHeroSearchActions();

    // Populate featured destinations once data is ready
    window.addEventListener('destinationsLoaded', (e) => {
        populateHomeFeaturedDests(e.detail);
    });
});

// ========== INIT FUNCTIONS ==========
function initApp() {
    console.log('🚀 Smart Tour Management App Initialized');

    showSection('home');
    window.addEventListener('scroll', handleNavbarScroll);

    const navToggle = document.getElementById('navToggle');
    const navMenu  = document.getElementById('navMenu');
    if (navToggle) {
        navToggle.addEventListener('click', () => navMenu.classList.toggle('active'));
    }

    const exploreBtn   = document.getElementById('exploreBtn');
    const learnMoreBtn = document.getElementById('learnMoreBtn');
    if (exploreBtn)   exploreBtn.addEventListener('click', () => showSection('destinations'));
    if (learnMoreBtn) learnMoreBtn.addEventListener('click', () => {
        document.getElementById('app-details')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    initHomeHeroShortcuts();
    initFooterSectionLinks();

    // Open full budget planner links
    ['openFullBudgetPlanner','openFullBudgetPlannerLink'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('click', (e) => { e.preventDefault(); showSection('budget'); });
    });
}

const MAIN_SECTION_IDS = ['home', 'destinations', 'hotels', 'budget', 'utilities'];

function initFooterSectionLinks() {
    document.querySelectorAll('.footer a[href^="#"]').forEach(anchor => {
        const href = anchor.getAttribute('href');
        if (!href || href === '#') return;
        const id = href.slice(1);
        anchor.addEventListener('click', e => {
            e.preventDefault();
            if (MAIN_SECTION_IDS.includes(id)) {
                showSection(id);
                return;
            }
            showSection('home');
            requestAnimationFrame(() => {
                document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            });
        });
    });
}

function initHomeHeroShortcuts() {
    document.querySelectorAll('.hero-pill[data-section], .strip-btn[data-section]').forEach(btn => {
        btn.addEventListener('click', () => {
            const sec = btn.getAttribute('data-section');
            if (sec) showSection(sec);
        });
    });

    document.querySelectorAll('.hero-pill[data-scroll], .strip-btn[data-scroll]').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-scroll');
            const el = id ? document.getElementById(id) : null;
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    });
}

function handleNavbarScroll() {
    const navbar = document.getElementById('navbar');
    if (window.scrollY > 50) {
        navbar.style.background = 'rgba(15, 15, 35, 0.95)';
        navbar.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
    } else {
        navbar.style.background = 'rgba(15, 15, 35, 0.8)';
        navbar.style.boxShadow = 'none';
    }
}

// ========== NAVIGATION ==========
function initNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const section = link.getAttribute('data-section');
            showSection(section);

            // Update active state
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            // Close mobile menu if open
            const navMenu = document.getElementById('navMenu');
            if (navMenu) {
                navMenu.classList.remove('active');
            }
        });
    });
}

function showSection(sectionId) {
    // Hide all sections
    const sections = document.querySelectorAll('.section');
    sections.forEach(section => section.classList.remove('active'));

    // Show selected section
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
        updateState({ currentSection: sectionId });

        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

// ========== MODAL MANAGEMENT ==========
function initModals() {
    // Close modals on outside click
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            e.target.classList.remove('active');
        }
    });

    // Destination detail modal
    const closeDestination = document.getElementById('closeDestination');
    if (closeDestination) {
        closeDestination.addEventListener('click', () => {
            document.getElementById('destinationModal').classList.remove('active');
        });
    }

    // Hotel detail modal
    const closeHotel = document.getElementById('closeHotel');
    if (closeHotel) {
        closeHotel.addEventListener('click', () => {
            document.getElementById('hotelModal').classList.remove('active');
        });
    }
}

// ========== AUTH STATUS CHECK ==========
function checkAuthStatus() {
    // Delegated to user-management module
    if (window.UserAuth && window.UserAuth.checkAuthStatus) {
        window.UserAuth.checkAuthStatus();
    }
}

// ========== DATA LOADING ==========
function loadInitialData() {
    // Load user data from localStorage
    const bookings = StorageService.get('userBookings');
    if (bookings) {
        updateState({ bookings });
    }

    const reviews = StorageService.get('userReviews');
    if (reviews) {
        updateState({ reviews });
    }
}

// ========== SEARCH TABS ==========
function initSearchTabs() {
    const tabs = document.querySelectorAll('.search-tab');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            const panelId = 'panel-' + tab.getAttribute('data-tab');
            document.querySelectorAll('.search-panel').forEach(p => p.classList.remove('active'));
            const target = document.getElementById(panelId);
            if (target) target.classList.add('active');
        });
    });
}

// ========== HERO SEARCH ACTIONS ==========
function initHeroSearchActions() {
    // Destinations search
    const heroSearchBtn = document.getElementById('heroSearchBtn');
    if (heroSearchBtn) {
        heroSearchBtn.addEventListener('click', () => {
            const q = document.getElementById('heroDestSearch')?.value.trim();
            const cat = document.getElementById('heroCategorySelect')?.value;
            showSection('destinations');
            setTimeout(() => {
                const si = document.getElementById('destinationSearch');
                const cf = document.getElementById('categoryFilter');
                if (si && q)  { si.value = q; si.dispatchEvent(new Event('input')); }
                if (cf && cat) { cf.value = cat; cf.dispatchEvent(new Event('change')); }
            }, 100);
        });
    }

    // Hotels search
    const heroHotelBtn = document.getElementById('heroHotelBtn');
    if (heroHotelBtn) {
        heroHotelBtn.addEventListener('click', () => {
            const q   = document.getElementById('heroHotelSearch')?.value.trim();
            const cat = document.getElementById('heroHotelPrice')?.value;
            showSection('hotels');
            setTimeout(() => {
                const si = document.getElementById('hotelSearch');
                const pf = document.getElementById('priceFilter');
                if (si && q)   { si.value = q;   si.dispatchEvent(new Event('input')); }
                if (pf && cat) { pf.value = cat; pf.dispatchEvent(new Event('change')); }
            }, 100);
        });
    }

    // Budget
    const heroBudgetBtn = document.getElementById('heroBudgetBtn');
    if (heroBudgetBtn) {
        heroBudgetBtn.addEventListener('click', () => {
            const dest = document.getElementById('heroBudgetDest')?.value;
            const days = document.getElementById('heroBudgetDays')?.value;
            showSection('budget');
            setTimeout(() => {
                const bd = document.getElementById('budgetDestination');
                const td = document.getElementById('tripDays');
                if (bd && dest) bd.value = dest;
                if (td && days) td.value = days;
            }, 100);
        });
    }

    // SIM
    const heroSimBtn = document.getElementById('heroSimBtn');
    if (heroSimBtn) {
        heroSimBtn.addEventListener('click', () => {
            const dest = document.getElementById('heroSimDest')?.value;
            if (!dest) { Helpers.showNotification('Please select a destination first', 'error'); return; }
            // Sync to home-sim panel and scroll there
            showSection('home');
            setTimeout(() => {
                const sd = document.getElementById('homeSimDestination');
                if (sd) { sd.value = dest; }
                document.getElementById('home-sim')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                if (window.showHomeSimMap) showHomeSimMap();
            }, 200);
        });
    }
}

// ========== FEATURED DESTINATIONS ON HOME ==========
function populateHomeFeaturedDests(destinations) {
    const grid = document.getElementById('homeFeaturedDests');
    if (!grid || !destinations || destinations.length === 0) return;

    // Pick top 8 by rating
    const top = [...destinations].sort((a, b) => b.rating - a.rating).slice(0, 8);

    // Also populate hero budget/SIM selects
    ['heroBudgetDest', 'heroSimDest'].forEach(id => {
        const sel = document.getElementById(id);
        if (!sel) return;
        const topDests = [...destinations].sort((a, b) => b.reviews - a.reviews).slice(0, 100);
        topDests.forEach(d => {
            const opt = document.createElement('option');
            opt.value = d.id;
            opt.textContent = `${d.name}, ${d.location}`;
            sel.appendChild(opt);
        });
    });

    grid.innerHTML = top.map(dest => `
        <div class="featured-dest-card fade-in-up" onclick="showDestinationDetail('${dest.id}')">
            <div class="card-image-wrap">
                <img src="${dest.image}" alt="${dest.name}" class="featured-dest-card .feat-img feat-img" loading="lazy"
                    style="width:100%;height:200px;object-fit:cover;background:linear-gradient(135deg,#e53935,#667eea);">
            </div>
            <span class="feat-badge">${dest.category}</span>
            <div class="feat-body">
                <div class="feat-name">${dest.name}</div>
                <div class="feat-location">📍 ${dest.location}</div>
                <div class="feat-footer">
                    <span class="feat-price">${Helpers.formatCurrency(dest.avgCost)}<small style="font-size:11px;font-weight:500;color:var(--text-muted);-webkit-text-fill-color:var(--text-muted)">/person</small></span>
                    <span class="feat-rating">⭐ ${dest.rating}</span>
                </div>
            </div>
        </div>
    `).join('');
}

// ========== EXPORT FUNCTIONS ==========
window.showSection = showSection;
