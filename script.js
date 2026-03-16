class BudgetTracker {
    constructor() {
        this.transactions = JSON.parse(localStorage.getItem('transactions')) || [];
        this.init();
    }

    init() {
        this.bindEvents();
        this.updateBalance();
        this.renderHistory();
        this.registerSW();
        this.handleInstall();
    }

    bindEvents() {
        const form = document.getElementById('transactionForm');
        const clearBtn = document.getElementById('clearBtn');

        form.addEventListener('submit', (e) => this.addTransaction(e));
        clearBtn.addEventListener('click', () => this.clearAll());
    }

    addTransaction(e) {
        e.preventDefault();

        const description = document.getElementById('description').value;
        const amount = parseFloat(document.getElementById('amount').value);
        const type = document.querySelector('input[name="type"]:checked').value;

        const transaction = {
            id: Date.now(),
            description,
            amount: type === 'income' ? amount : -amount,
            type,
            date: new Date().toLocaleDateString()
        };

        this.transactions.unshift(transaction);
        this.saveTransactions();
        this.updateBalance();
        this.renderHistory();
        this.resetForm();

        // Add animation
        this.showNotification(`${type === 'income' ? 'Income' : 'Expense'} added!`);
    }

    updateBalance() {
        const balance = this.transactions.reduce((sum, t) => sum + t.amount, 0);
        document.getElementById('balance').textContent = balance.toFixed(2);

        // Color balance based on value
        const balanceEl = document.getElementById('balance');
        balanceEl.style.color = balance >= 0 ? '#4CAF50' : '#f44336';
    }

    renderHistory() {
        const historyList = document.getElementById('historyList');

        if (this.transactions.length === 0) {
            historyList.innerHTML = '<p class="empty-state">No transactions yet. Add one above!</p>';
            return;
        }

        historyList.innerHTML = this.transactions.map(t => `
            <div class="history-item ${t.type}" data-id="${t.id}">
                <div class="desc">${t.description}</div>
                <div class="amount">${t.amount >= 0 ? '+' : ''}$${Math.abs(t.amount).toFixed(2)}</div>
            </div>
        `).join('');
    }

    resetForm() {
        document.getElementById('transactionForm').reset();
        document.querySelector('input[name="type"][value="income"]').checked = true;
    }

    clearAll() {
        if (confirm('Are you sure you want to delete all transactions?')) {
            this.transactions = [];
            this.saveTransactions();
            this.updateBalance();
            this.renderHistory();
            this.showNotification('All transactions cleared!');
        }
    }

    saveTransactions() {
        localStorage.setItem('transactions', JSON.stringify(this.transactions));
    }

    showNotification(message) {
        // Create toast notification
        const toast = document.createElement('div');
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #4CAF50;
            color: white;
            padding: 15px 25px;
            border-radius: 10px;
            box-shadow: 0 5px 15px rgba(0,0,0,0.3);
            z-index: 10000;
            transform: translateX(400px);
            transition: transform 0.3s ease;
        `;
        toast.textContent = message;
        document.body.appendChild(toast);

        setTimeout(() => toast.style.transform = 'translateX(0)', 100);
        setTimeout(() => {
            toast.style.transform = 'translateX(400px)';
            setTimeout(() => document.body.removeChild(toast), 300);
        }, 3000);
    }

    // PWA Features
    registerSW() {
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('sw.js')
                .then(reg => console.log('SW registered', reg))
                .catch(err => console.log('SW registration failed', err));
        }
    }

    handleInstall() {
        let deferredPrompt;

        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            deferredPrompt = e;
            document.getElementById('installPrompt').style.display = 'block';
        });

        document.getElementById('installBtn').addEventListener('click', async() => {
            if (deferredPrompt) {
                deferredPrompt.prompt();
                const { outcome } = await deferredPrompt.userChoice;
                if (outcome === 'accepted') {
                    document.getElementById('installPrompt').style.display = 'none';
                    deferredPrompt = null;
                }
            }
        });

        window.addEventListener('appinstalled', () => {
            document.getElementById('installPrompt').style.display = 'none';
        });
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new BudgetTracker();
});