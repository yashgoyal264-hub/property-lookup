// Obfuscated Sheet URL (Base64 encoded)
const _0x = 'aHR0cHM6Ly9kb2NzLmdvb2dsZS5jb20vc3ByZWFkc2hlZXRzL2QvZS8yUEFDWC0xdlQ1UjhsSGkxRkl4WV9wS1NHaGZyR2R5TjVORjZndjhxZWRNUVlhSHBfLVM0RkhmblNLNzZWTy1MSkVILWZTR0U0eVBGcE5TRzlNNXhaNi9wdWI/b3V0cHV0PWNzdg==';

// Obfuscated credentials (Base64 encoded)
const _0p = 'ZmFiaG90ZWxzQDIwMjY='; // password
const _0d = 'QGZhYmhvdGVscy5jb20='; // domain

// Decode function
function _d(s) {
    return atob(s);
}

// ============================================
// AUTHENTICATION
// ============================================

// DOM Elements - Login
const loginSection = document.getElementById('loginSection');
const appSection = document.getElementById('appSection');
const loginForm = document.getElementById('loginForm');
const emailInput = document.getElementById('emailInput');
const passwordInput = document.getElementById('passwordInput');
const loginError = document.getElementById('loginError');
const userEmail = document.getElementById('userEmail');
const logoutBtn = document.getElementById('logoutBtn');

// Check if user is already logged in
function checkAuth() {
    const session = sessionStorage.getItem('authUser');
    if (session) {
        showApp(session);
    } else {
        showLogin();
    }
}

// Show login page
function showLogin() {
    loginSection.classList.remove('hidden');
    appSection.classList.add('hidden');
}

// Show main app
function showApp(email) {
    loginSection.classList.add('hidden');
    appSection.classList.remove('hidden');
    userEmail.textContent = email;
}

// Validate credentials
function validateLogin(email, password) {
    const requiredDomain = _d(_0d);
    const requiredPassword = _d(_0p);

    // Check email contains @fabhotels.com
    if (!email.toLowerCase().includes(requiredDomain.toLowerCase())) {
        return { valid: false, message: 'Please use your @fabhotels.com email address' };
    }

    // Check password
    if (password !== requiredPassword) {
        return { valid: false, message: 'Invalid password' };
    }

    return { valid: true };
}

// Login form submit
loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    loginError.textContent = '';

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    if (!email || !password) {
        loginError.textContent = 'Please enter both email and password';
        return;
    }

    const result = validateLogin(email, password);

    if (result.valid) {
        sessionStorage.setItem('authUser', email);
        showApp(email);
        // Clear form
        emailInput.value = '';
        passwordInput.value = '';
    } else {
        loginError.textContent = result.message;
    }
});

// Logout
logoutBtn.addEventListener('click', () => {
    sessionStorage.removeItem('authUser');
    cachedData = null; // Clear cached data
    showLogin();
});

// Initialize auth check on page load
checkAuth();

// ============================================
// MAIN APP - PROPERTY SEARCH
// ============================================

// DOM Elements - Search
const propertyInput = document.getElementById('propertyInput');
const searchBtn = document.getElementById('searchBtn');
const errorMsg = document.getElementById('errorMsg');
const loader = document.getElementById('loader');
const results = document.getElementById('results');
const noResults = document.getElementById('noResults');
const tableBody = document.getElementById('tableBody');

// Result elements
const resPropertyId = document.getElementById('resPropertyId');
const resPropertyName = document.getElementById('resPropertyName');
const resDebitMonth = document.getElementById('resDebitMonth');
const resTotalAmount = document.getElementById('resTotalAmount');
const resTotalEntries = document.getElementById('resTotalEntries');

// CSV data cache
let cachedData = null;

// Parse CSV to array of objects
function parseCSV(csv) {
    const lines = csv.trim().split('\n');
    const headers = parseCSVLine(lines[0]);
    const data = [];

    for (let i = 1; i < lines.length; i++) {
        const values = parseCSVLine(lines[i]);
        if (values.length === headers.length) {
            const row = {};
            headers.forEach((header, index) => {
                row[header.trim()] = values[index];
            });
            data.push(row);
        }
    }
    return data;
}

// Parse a single CSV line handling quoted fields
function parseCSVLine(line) {
    const result = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
        const char = line[i];

        if (char === '"') {
            inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
            result.push(current.trim());
            current = '';
        } else {
            current += char;
        }
    }
    result.push(current.trim());
    return result;
}

// Fetch data from Google Sheets
async function fetchData() {
    if (cachedData) return cachedData;

    const url = _d(_0x);
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error('Failed to fetch data');
    }

    const csv = await response.text();
    cachedData = parseCSV(csv);
    return cachedData;
}

// Search for property
async function searchProperty(propertyId) {
    hideAll();
    showLoader(true);
    errorMsg.textContent = '';

    try {
        const data = await fetchData();
        const matches = data.filter(row => row['property_id'] === propertyId);

        showLoader(false);

        if (matches.length === 0) {
            noResults.classList.remove('hidden');
            return;
        }

        displayResults(matches);
    } catch (error) {
        showLoader(false);
        errorMsg.textContent = 'Error fetching data. Please try again.';
        console.error('Search error:', error);
    }
}

// Display results
function displayResults(matches) {
    // Header info (from first match)
    const first = matches[0];
    resPropertyId.textContent = first['property_id'];
    resPropertyName.textContent = first['property_name'];

    // Get unique debit months
    const months = [...new Set(matches.map(m => m['Debit  Month']))];
    resDebitMonth.textContent = months.join(', ');

    // Summary
    const totalAmount = matches.reduce((sum, row) => {
        const amount = parseFloat(row['debit_amount']) || 0;
        return sum + amount;
    }, 0);

    resTotalAmount.textContent = formatCurrency(totalAmount);
    resTotalEntries.textContent = matches.length;

    // Table
    tableBody.innerHTML = '';
    matches.forEach(row => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${escapeHtml(row['booking_id'] || '-')}</td>
            <td>${escapeHtml(row['debit_note_id'] || '-')}</td>
            <td>${escapeHtml(row['issue_id'] || '-')}</td>
            <td>${escapeHtml(row['sub_issue_id'] || '-')}</td>
            <td>${escapeHtml(row['debit_date'] || '-')}</td>
            <td>${formatCurrency(parseFloat(row['debit_amount']) || 0)}</td>
            <td>${escapeHtml(row['created_at'] || '-')}</td>
            <td>${escapeHtml(row['issue_id Name'] || '-')}</td>
            <td>${escapeHtml(row['sub_issue_id Name'] || '-')}</td>
            <td>${escapeHtml(row['SPOC'] || '-')}</td>
        `;
        tableBody.appendChild(tr);
    });

    results.classList.remove('hidden');
}

// Format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(amount);
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// UI Helpers
function hideAll() {
    results.classList.add('hidden');
    noResults.classList.add('hidden');
}

function showLoader(show) {
    if (show) {
        loader.classList.remove('hidden');
    } else {
        loader.classList.add('hidden');
    }
}

// Event Listeners - Search
searchBtn.addEventListener('click', () => {
    const propertyId = propertyInput.value.trim();

    if (!propertyId) {
        errorMsg.textContent = 'Please enter a Property ID';
        return;
    }

    if (!/^\d+$/.test(propertyId)) {
        errorMsg.textContent = 'Property ID must be numeric';
        return;
    }

    searchProperty(propertyId);
});

propertyInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        searchBtn.click();
    }
});

// Clear error on input
propertyInput.addEventListener('input', () => {
    errorMsg.textContent = '';
});
