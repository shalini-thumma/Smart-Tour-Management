// ========================================
// CURRENCY CONVERTER MODULE
// Real-time currency conversion
// ========================================

let exchangeRates = {};
let lastUpdate = null;

// ========== INITIALIZATION ==========
document.addEventListener('DOMContentLoaded', () => {
    initCurrencyConverter();
    loadExchangeRates();
});

function initCurrencyConverter() {
    const convertBtn = document.getElementById('convertBtn');
    const amount = document.getElementById('amount');
    const fromCurrency = document.getElementById('fromCurrency');
    const toCurrency = document.getElementById('toCurrency');

    if (convertBtn) {
        convertBtn.addEventListener('click', convertCurrency);
    }

    // Auto-convert on input change
    if (amount) {
        amount.addEventListener('input', convertCurrency);
    }

    if (fromCurrency) {
        fromCurrency.addEventListener('change', convertCurrency);
    }

    if (toCurrency) {
        toCurrency.addEventListener('change', convertCurrency);
    }
}

async function loadExchangeRates() {
    try {
        // Using exchangerate-api.com (free tier)
        const response = await fetch('https://api.exchangerate-api.com/v4/latest/USD');
        const data = await response.json();

        exchangeRates = data.rates;
        lastUpdate = new Date(data.time_last_updated);

        console.log('Exchange rates loaded successfully');
    } catch (error) {
        console.error('Error loading exchange rates:', error);

        // Fallback rates (approximate)
        exchangeRates = {
            USD: 1.00,
            EUR: 0.92,
            GBP: 0.79,
            INR: 83.12,
            JPY: 149.50,
            AUD: 1.52,
            CAD: 1.36,
            CHF: 0.88,
            CNY: 7.24,
        };

        Helpers.showNotification('Using cached exchange rates', 'info');
    }
}

function convertCurrency() {
    const amount = parseFloat(document.getElementById('amount')?.value) || 0;
    const fromCurrency = document.getElementById('fromCurrency')?.value || 'USD';
    const toCurrency = document.getElementById('toCurrency')?.value || 'EUR';
    const resultDiv = document.getElementById('conversionResult');

    if (!resultDiv) return;

    if (amount <= 0) {
        resultDiv.classList.remove('active');
        return;
    }

    try {
        // Convert to USD first, then to target currency
        const amountInUSD = amount / (exchangeRates[fromCurrency] || 1);
        const convertedAmount = amountInUSD * (exchangeRates[toCurrency] || 1);

        // Format result
        const formatted = new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: toCurrency
        }).format(convertedAmount);

        resultDiv.textContent = formatted;
        resultDiv.classList.add('active');

        // Show exchange rate
        const rate = exchangeRates[toCurrency] / exchangeRates[fromCurrency];
        const rateText = `1 ${fromCurrency} = ${rate.toFixed(4)} ${toCurrency}`;

        // Add rate info if not already present
        let rateInfo = document.getElementById('rateInfo');
        if (!rateInfo) {
            rateInfo = document.createElement('p');
            rateInfo.id = 'rateInfo';
            rateInfo.style.cssText = 'text-align: center; color: var(--text-muted); font-size: 14px; margin-top: 8px;';
            resultDiv.parentNode.appendChild(rateInfo);
        }
        rateInfo.textContent = rateText;

    } catch (error) {
        console.error('Conversion error:', error);
        resultDiv.textContent = 'Error converting currency';
        resultDiv.classList.add('active');
    }
}

// Refresh rates periodically (every hour)
setInterval(() => {
    loadExchangeRates();
}, 3600000);

// Export functions
window.convertCurrency = convertCurrency;
window.loadExchangeRates = loadExchangeRates;
