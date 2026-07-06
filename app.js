let usersDatabase = JSON.parse(localStorage.getItem('ap_wallet_db')) || [
    { id: 1, name: "Kashmala", phone: "03001234567", pin: "11223", balance: 85000, logs: [] }
];

let currentUser = null;
let activeActionType = "";
let validationRule = "none"; // options: phone, numeric, alphanumeric, ntn, none
let chartInstance = null;

document.addEventListener("DOMContentLoaded", () => {
    document.getElementById('login-screen').style.display = 'flex';
    document.getElementById('signup-screen').style.display = 'none';
    document.getElementById('dashboard-screen').style.display = 'none';
});

function toggleAuthScreens(targetScreen) {
    if (targetScreen === 'signup') {
        document.getElementById('login-screen').style.setProperty('display', 'none', 'important');
        document.getElementById('signup-screen').style.setProperty('display', 'flex', 'important');
    } else {
        document.getElementById('signup-screen').style.setProperty('display', 'none', 'important');
        document.getElementById('login-screen').style.setProperty('display', 'flex', 'important');
    }
}

function showToast(message, type = 'success') {
    const toast = document.getElementById('custom-toast');
    const icon = document.getElementById('toast-icon');
    const msg = document.getElementById('toast-message');

    msg.innerText = message;
    if(type === 'success') {
        toast.className = "fixed top-4 left-1/2 -translate-x-1/2 z-50 transform px-4 py-3 rounded-2xl shadow-2xl flex items-center space-x-3 text-xs font-bold border backdrop-blur-md bg-emerald-950/90 border-emerald-500/30 text-emerald-400";
        icon.innerHTML = `<i class="fa-solid fa-circle-check"></i>`;
    } else {
        toast.className = "fixed top-4 left-1/2 -translate-x-1/2 z-50 transform px-4 py-3 rounded-2xl shadow-2xl flex items-center space-x-3 text-xs font-bold border backdrop-blur-md bg-rose-950/90 border-rose-500/30 text-rose-400";
        icon.innerHTML = `<i class="fa-solid fa-circle-exclamation"></i>`;
    }

    toast.style.transform = "translate(-50%, 0px)";
    toast.style.opacity = "1";

    setTimeout(() => {
        toast.style.transform = "translate(-50%, -80px)";
        toast.style.opacity = "0";
    }, 3500);
}

function saveToStorage() {
    localStorage.setItem('ap_wallet_db', JSON.stringify(usersDatabase));
}

function handleSignUp() {
    const name = document.getElementById('signup-name').value.trim();
    const phone = document.getElementById('signup-phone').value.trim();
    const pin = document.getElementById('signup-pin').value.trim();

    if (!name) {
        showToast("Validation Error: Name field cannot be blank.", "error");
        return;
    }
    if (phone.length !== 11 || isNaN(phone)) {
        showToast("Validation Error: Mobile code requires 11 numeric digits.", "error");
        return;
    }
    if (pin.length !== 5 || isNaN(pin)) {
        showToast("Security Constraint: Secure PIN must be exactly 5 digits.", "error");
        return;
    }

    const userExists = usersDatabase.some(u => u.phone === phone);
    if (userExists) {
        showToast("Routing Conflict: Mobile profile registration already verified.", "error");
        return;
    }

    const newUser = {
        id: Date.now(),
        name: name,
        phone: phone,
        pin: pin,
        balance: 50000,
        logs: []
    };

    usersDatabase.push(newUser);
    saveToStorage();
    
    showToast("Account initialized successfully! Please log in.");
    
    document.getElementById('signup-name').value = '';
    document.getElementById('signup-phone').value = '';
    document.getElementById('signup-pin').value = '';
    toggleAuthScreens('login');
}

function handleLogin() {
    const inputPhone = document.getElementById('login-phone').value.trim();
    const inputPin = document.getElementById('login-pin').value.trim();

    if (inputPhone.length !== 11 || isNaN(inputPhone)) {
        showToast("Input Constraint: System requires an 11-digit mobile code.", "error");
        return;
    }

    const user = usersDatabase.find(u => u.phone === inputPhone && u.pin === inputPin);

    if (user) {
        currentUser = user;
        showDashboard();
        showToast(`Welcome back, ${currentUser.name}! Session initialized.`);
    } else {
        showToast("Access Denied: Invalid security parameters.", "error");
    }
}

function showDashboard() {
    document.getElementById('login-screen').style.setProperty('display', 'none', 'important');
    document.getElementById('signup-screen').style.setProperty('display', 'none', 'important');
    
    document.getElementById('dashboard-screen').style.setProperty('display', 'flex', 'important');
    document.getElementById('dashboard-screen').classList.remove('hidden');
    
    document.getElementById('user-name').innerText = currentUser.name;
    document.getElementById('user-phone').innerText = currentUser.phone;
    document.getElementById('user-avatar').innerText = currentUser.name.charAt(0).toUpperCase();
    
    updateBalanceUI();
    renderLogs();
    switchView('dashboard');
}

function updateBalanceUI() {
    document.getElementById('user-balance').innerText = `Rs. ${currentUser.balance.toLocaleString()}.00`;
    
    let totalExpense = currentUser.logs.reduce((sum, log) => sum + log.amount, 0);
    document.getElementById('metrics-total-expense').innerText = `Rs. ${totalExpense.toLocaleString()}.00`;
    document.getElementById('metrics-total-count').innerText = `${currentUser.logs.length} Nodes`;
}

function renderLogs() {
    const logsContainer = document.getElementById('transaction-logs');
    logsContainer.innerHTML = '';

    if (currentUser.logs.length === 0) {
        logsContainer.innerHTML = `<p class="text-slate-600 text-xs text-center py-4">No structural logs recorded.</p>`;
        return;
    }

    currentUser.logs.forEach(log => {
        const logHTML = `
            <div class="glass-card p-3 rounded-xl border-l-2 border-emerald-400 flex justify-between items-center">
                        <div>
                            <p class="text-xs font-bold text-slate-300">${log.title}</p>
                            <p class="text-[9px] text-slate-500 mt-0.5">ID: ${log.ref} • ${log.date}</p>
                        </div>
                        <span style="color: var(--neon-mint)" class="text-xs font-black">- Rs. ${log.amount.toLocaleString()}</span>
                    </div>
        `;
        logsContainer.insertAdjacentHTML('afterbegin', logHTML);
    });
}

function switchView(viewName) {
    document.getElementById('view-dashboard').style.setProperty('display', 'none', 'important');
      document.getElementById('view-scan').style.setProperty('display', 'none', 'important');
    document.getElementById('view-metrics').style.setProperty('display', 'none', 'important');
    
    document.getElementById(`view-${viewName}`).style.setProperty('display', viewName === 'scan' ? 'flex' : 'block', 'important');

    document.getElementById('tab-dashboard').className = "cursor-pointer text-slate-500 hover:text-slate-300 transition transform active:scale-95";
    document.getElementById('tab-scan').className = "cursor-pointer text-slate-500 hover:text-slate-300 transition transform active:scale-95";
    document.getElementById('tab-metrics').className = "cursor-pointer text-slate-500 hover:text-slate-300 transition transform active:scale-95";

    if(viewName === 'dashboard') document.getElementById('tab-dashboard').className = "cursor-pointer text-cyan-400";
    if(viewName === 'scan') document.getElementById('tab-scan').className = "cursor-pointer text-emerald-400";
    if(viewName === 'metrics') {
        document.getElementById('tab-metrics').className = "cursor-pointer text-amber-400";
        initChart();
    }
}

function simulateQRScan() {
    openActionModal('QR Matrix Payment', 'Merchant Encryption Node Code', 'alphanumeric');
}

function initChart() {
    const ctx = document.getElementById('metricsChart').getContext('2d');
    if(chartInstance) chartInstance.destroy();
    
    const traceAmounts = currentUser.logs.map(log => log.amount).reverse();
    const traceLabels = currentUser.logs.map((_, i) => `Txn ${i + 1}`).reverse();

    const finalData = traceAmounts.length ? traceAmounts : [0, 0, 0, 0];
    const finalLabels = traceLabels.length ? traceLabels : ['Node 1', 'Node 2', 'Node 3', 'Node 4'];

    chartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: finalLabels,
            datasets: [{
                data: finalData,
                borderColor: '#e2b659',
                backgroundColor: 'rgba(226, 182, 89, 0.02)',
                borderWidth: 2,
                tension: 0.4,
                pointBackgroundColor: '#00ffaa',
                pointRadius: 3
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                x: { grid: { display: false }, ticks: { color: '#475569', font: { size: 9 } } },
                y: { grid: { color: 'rgba(255,255,255,0.02)' }, ticks: { color: '#475569', font: { size: 9 } } }
            }
        }
    });
}

function openActionModal(type, placeholderLabel, validationType) {
    activeActionType = type;
    validationRule = validationType;
    
    document.getElementById('modal-title').innerText = type;
    document.getElementById('input-label-text').innerText = placeholderLabel;
    document.getElementById('modal-target').value = '';
    document.getElementById('modal-amount').value = '';
    
    if(validationType === 'phone') {
        document.getElementById('modal-target').placeholder = "e.g., 03001234567 (11 digits)";
        document.getElementById('modal-target').setAttribute('maxlength', '11');
    } else if(validationType === 'numeric') {
        document.getElementById('modal-target').placeholder = "e.g., 48392015 (Digits only)";
        document.getElementById('modal-target').removeAttribute('maxlength');
    } else if(validationType === 'alphanumeric') {
        document.getElementById('modal-target').placeholder = "e.g., ABC-123 or LE-9942";
        document.getElementById('modal-target').removeAttribute('maxlength');
    } else if(validationType === 'ntn') {
        document.getElementById('modal-target').placeholder = "e.g., 1234567-8";
        document.getElementById('modal-target').setAttribute('maxlength', '15');
    } else {
        document.getElementById('modal-target').placeholder = "Enter details";
        document.getElementById('modal-target').removeAttribute('maxlength');
    }
    
    document.getElementById('action-modal').style.setProperty('display', 'flex', 'important');
    document.getElementById('action-modal').classList.remove('hidden');
}

function closeActionModal() {
    document.getElementById('action-modal').style.setProperty('display', 'none', 'important');
    document.getElementById('action-modal').classList.add('hidden');
}

function executeTransaction() {
    const target = document.getElementById('modal-target').value.trim();
    const amountInput = document.getElementById('modal-amount').value;
    const amount = parseInt(amountInput);

    if (!target) {
        showToast("Error: Target credential field is required.", "error");
        return;
    }
    if (!amountInput || isNaN(amount) || amount <= 0) {
        showToast("Validation Error: Amount must be a positive number.", "error");
        return;
    }
    if (amount > currentUser.balance) {
        showToast("Ledger Exception: Insufficient wallet liquidity.", "error");
        return;
    }

    if (validationRule === 'phone') {
        if (target.length !== 11 || isNaN(target)) {
            showToast("Format Policy Error: Mobile number must be exactly 11 digits.", "error");
            return;
        }
    } 
    else if (validationRule === 'numeric') {
        const numericRegex = /^[0-9]+$/;
        if (!numericRegex.test(target)) {
            showToast("Policy Violation: System expects a purely Numeric ID/Challan.", "error");
            return;
        }
        if (target.length < 4) {
            showToast("Validation Error: ID length is too short.", "error");
            return;
        }
    } 
    else if (validationRule === 'alphanumeric') {
        const alphaNumericRegex = /^[A-Za-z0-9\s-]+$/;
        const hasLetter = /[A-Za-z]/.test(target);
        const hasDigit = /[0-9]/.test(target);
        
        if (!alphaNumericRegex.test(target) || !hasLetter || !hasDigit) {
            showToast("Vehicle Policy Error: Requires valid registration format (Letters & Numbers).", "error");
            return;
        }
    } 
    else if (validationRule === 'ntn') {
        const ntnRegex = /^[0-9]{7}-[0-9]{1}$/;
        if (!ntnRegex.test(target)) {
            showToast("SRB Tax Policy: Invalid NTN format. Use '1234567-8' structure.", "error");
            return;
        }
    }

    currentUser.balance -= amount;
    
    const newLog = {
        title: `${activeActionType} (${target.toUpperCase()})`,
        amount: amount,
        ref: Math.floor(100000 + Math.random() * 900000),
        date: new Date().toLocaleString('en-US', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' })
    };

    currentUser.logs.push(newLog);
    
    const databaseIndex = usersDatabase.findIndex(u => u.phone === currentUser.phone);
    if (databaseIndex !== -1) {
        usersDatabase[databaseIndex] = currentUser;
    }

    saveToStorage(); 
    updateBalanceUI();
    renderLogs();
    closeActionModal();
    switchView('dashboard');
    
    showToast(`Transaction Authorized! PKR ${amount.toLocaleString()} processed successfully.`);
}

function handleClearHistory() {
    if(confirm("Are you sure you want to completely erase your sovereign transaction ledger history?")) {
        currentUser.logs = []; 
        
        const index = usersDatabase.findIndex(u => u.phone === currentUser.phone);
        if(index !== -1) usersDatabase[index].logs = [];
        
        saveToStorage();
        updateBalanceUI();
        renderLogs();
        if(document.getElementById('view-metrics').style.display !== 'none') {
            initChart(); 
        }
        showToast("Audit ledger logs purged successfully.");
    }
}

function handleLogout() {
    currentUser = null;
    document.getElementById('dashboard-screen').style.setProperty('display', 'none', 'important');
    document.getElementById('dashboard-screen').classList.add('hidden');
    
    document.getElementById('login-screen').style.setProperty('display', 'flex', 'important');
    document.getElementById('login-screen').classList.remove('hidden');
    document.getElementById('login-pin').value = '';
    showToast("Session disconnected securely.");
}