// Expense Tracker Application
class ExpenseTracker {
    constructor() {
        this.expenses = [];
        this.income = [];
        this.nextId = 1;
        this.nextIncomeId = 1;
        this.currentMonth = this.getCurrentMonth();
        this.editingId = null;
        this.editingIncomeId = null;
        this.currentUser = null;
        this.PASSWORD = 'muthujee'; // Password for authentication
        this.checkLogin();
    }

    checkLogin() {
        // Check if user is already logged in (from sessionStorage)
        const loggedInUser = sessionStorage.getItem('loggedInUser');
        if (loggedInUser) {
            this.currentUser = loggedInUser;
            this.showMainApp();
        } else {
            this.showLoginScreen();
        }
    }

    showLoginScreen() {
        document.getElementById('loginScreen').style.display = 'flex';
        document.getElementById('mainApp').style.display = 'none';
        
        // Set up login form (using once option to prevent duplicates)
        const loginForm = document.getElementById('loginForm');
        // Remove any existing listeners by cloning
        const formClone = loginForm.cloneNode(true);
        loginForm.parentNode.replaceChild(formClone, loginForm);
        
        document.getElementById('loginForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin();
        });
    }

    showMainApp() {
        document.getElementById('loginScreen').style.display = 'none';
        document.getElementById('mainApp').style.display = 'block';
        document.getElementById('currentUser').textContent = this.currentUser;
        this.init();
    }

    handleLogin() {
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;

        const errorDiv = document.getElementById('loginError');

        // Validate username
        if (!username) {
            errorDiv.textContent = 'Please enter a username.';
            errorDiv.style.display = 'block';
            return;
        }

        // Validate password
        if (password !== this.PASSWORD) {
            errorDiv.textContent = 'Incorrect password. Please try again.';
            errorDiv.style.display = 'block';
            document.getElementById('password').value = '';
            document.getElementById('password').focus();
            return;
        }

        // Login successful
        this.currentUser = username;
        sessionStorage.setItem('loggedInUser', username);
        this.showMainApp();
    }

    logout() {
        if (confirm('Are you sure you want to logout?')) {
            sessionStorage.removeItem('loggedInUser');
            this.currentUser = null;
            document.getElementById('loginForm').reset();
            document.getElementById('loginError').style.display = 'none';
            this.showLoginScreen();
        }
    }

    init() {
        // Set today's date as default
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('expenseDate').value = today;
        document.getElementById('incomeDate').value = today;

        // Set current month in filter
        document.getElementById('monthFilter').value = this.currentMonth;

        // Load expenses and income from localStorage
        this.loadExpenses();
        this.loadIncome();

        // Set up income form submission
        document.getElementById('incomeForm').addEventListener('submit', (e) => {
            e.preventDefault();
            if (this.editingIncomeId) {
                this.updateIncome();
            } else {
                this.addIncome();
            }
        });

        // Set up income cancel button
        document.getElementById('incomeCancelBtn').addEventListener('click', () => {
            this.cancelIncomeEdit();
        });

        // Set up clear income button
        document.getElementById('clearIncomeBtn').addEventListener('click', () => {
            this.clearIncome();
        });

        // Set up popup close button
        document.getElementById('closePopupBtn').addEventListener('click', () => {
            this.closeBalancePopup();
        });

        // Close popup when clicking outside
        document.getElementById('balancePopup').addEventListener('click', (e) => {
            if (e.target.id === 'balancePopup') {
                this.closeBalancePopup();
            }
        });

        // Set up expense form submission
        document.getElementById('expenseForm').addEventListener('submit', (e) => {
            e.preventDefault();
            if (this.editingId) {
                this.updateExpense();
            } else {
                this.addExpense();
            }
        });

        // Set up expense cancel button
        document.getElementById('cancelBtn').addEventListener('click', () => {
            this.cancelEdit();
        });

        // Set up month filter
        document.getElementById('monthFilter').addEventListener('change', (e) => {
            this.currentMonth = e.target.value;
            this.renderExpenses();
            this.updateSummary();
        });

        // Set up logout button
        document.getElementById('logoutBtn').addEventListener('click', () => {
            this.logout();
        });

        // Render initial expenses and update summary
        this.renderExpenses();
        this.updateSummary();
    }

    getCurrentMonth() {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        return `${year}-${month}`;
    }

    getMonthFromDate(dateString) {
        return dateString.substring(0, 7); // YYYY-MM format
    }

    // Income Management Methods
    addIncome() {
        const source = document.getElementById('incomeSource').value.trim();
        const amount = parseFloat(document.getElementById('incomeAmount').value);
        const date = document.getElementById('incomeDate').value;

        // Validation
        if (!source || !amount || amount <= 0 || !date) {
            alert('Please fill in all fields with valid values.');
            return;
        }

        // Check if source is "salary" (case-insensitive) and show previous month balance
        if (source.toLowerCase() === 'salary') {
            this.showPreviousMonthBalance(date);
        }

        // Create income object with username
        const income = {
            id: this.nextIncomeId++,
            source: source,
            amount: amount,
            date: date,
            addedBy: this.currentUser
        };

        // Add to income array
        this.income.push(income);

        // Save to localStorage
        this.saveIncome();

        // Update summary
        this.updateSummary();

        // Reset form
        this.resetIncomeForm();
    }

    editIncome(id) {
        const incomeItem = this.income.find(i => i.id === id);
        if (!incomeItem) return;

        // Populate form with income data
        document.getElementById('incomeSource').value = incomeItem.source;
        document.getElementById('incomeAmount').value = incomeItem.amount;
        document.getElementById('incomeDate').value = incomeItem.date;
        document.getElementById('editingIncomeId').value = id;

        // Update form UI
        this.editingIncomeId = id;
        document.getElementById('incomeFormTitle').textContent = 'Edit Income';
        document.getElementById('incomeSubmitBtn').textContent = 'Update Income';
        document.getElementById('incomeCancelBtn').style.display = 'inline-block';

        // Scroll to form
        document.querySelector('.add-income-section').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        document.getElementById('incomeSource').focus();
    }

    updateIncome() {
        const id = parseInt(document.getElementById('editingIncomeId').value);
        const source = document.getElementById('incomeSource').value.trim();
        const amount = parseFloat(document.getElementById('incomeAmount').value);
        const date = document.getElementById('incomeDate').value;

        // Validation
        if (!source || !amount || amount <= 0 || !date) {
            alert('Please fill in all fields with valid values.');
            return;
        }

        // Find and update income
        const incomeIndex = this.income.findIndex(i => i.id === id);
        if (incomeIndex !== -1) {
            const originalIncome = this.income[incomeIndex];
            this.income[incomeIndex] = {
                id: id,
                source: source,
                amount: amount,
                date: date,
                addedBy: originalIncome.addedBy || this.currentUser
            };

            // Save to localStorage
            this.saveIncome();

            // Update summary
            this.updateSummary();

            // Reset form
            this.resetIncomeForm();
        }
    }

    cancelIncomeEdit() {
        this.editingIncomeId = null;
        this.resetIncomeForm();
    }

    resetIncomeForm() {
        document.getElementById('incomeForm').reset();
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('incomeDate').value = today;
        document.getElementById('editingIncomeId').value = '';
        document.getElementById('incomeFormTitle').textContent = 'Add Income';
        document.getElementById('incomeSubmitBtn').textContent = 'Add Income';
        document.getElementById('incomeCancelBtn').style.display = 'none';
        this.editingIncomeId = null;
        document.getElementById('incomeSource').focus();
    }

    deleteIncome(id) {
        if (confirm('Are you sure you want to delete this income?')) {
            this.income = this.income.filter(income => income.id !== id);
            this.saveIncome();
            this.updateSummary();
        }
    }

    clearIncome() {
        if (confirm('Are you sure you want to clear all income? This will remove all income entries and allow you to start fresh for the new month.')) {
            this.income = [];
            this.nextIncomeId = 1;
            this.saveIncome();
            this.updateSummary();
            alert('All income entries have been cleared. You can now start fresh for the new month.');
        }
    }

    getPreviousMonth(dateString) {
        const date = new Date(dateString + 'T00:00:00');
        date.setMonth(date.getMonth() - 1);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        return `${year}-${month}`;
    }

    calculateBalanceForMonth(monthString) {
        // Get all income for the specified month
        const monthIncome = this.income.filter(income => {
            const incomeMonth = this.getMonthFromDate(income.date);
            return incomeMonth === monthString;
        });
        const totalIncome = monthIncome.reduce((total, income) => total + income.amount, 0);

        // Get all expenses for the specified month
        const monthExpenses = this.expenses.filter(expense => {
            const expenseMonth = this.getMonthFromDate(expense.date);
            return expenseMonth === monthString;
        });
        const totalExpenses = monthExpenses.reduce((total, expense) => total + expense.amount, 0);

        return totalIncome - totalExpenses;
    }

    showPreviousMonthBalance(currentDate) {
        const previousMonth = this.getPreviousMonth(currentDate);
        const previousBalance = this.calculateBalanceForMonth(previousMonth);

        // Format month name for display
        const [year, month] = previousMonth.split('-');
        const date = new Date(year, parseInt(month) - 1, 1);
        const monthName = date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long'
        });

        // Update popup content
        document.getElementById('popupMonth').textContent = `Balance for ${monthName}:`;
        const balanceElement = document.getElementById('popupBalance');
        balanceElement.textContent = this.formatCurrency(previousBalance);

        // Color code the balance
        if (previousBalance < 0) {
            balanceElement.style.color = '#c62828';
        } else if (previousBalance > 0) {
            balanceElement.style.color = '#2e7d32';
        } else {
            balanceElement.style.color = '#1565c0';
        }

        // Show popup
        document.getElementById('balancePopup').style.display = 'flex';
    }

    closeBalancePopup() {
        document.getElementById('balancePopup').style.display = 'none';
    }

    getFilteredIncome() {
        if (!this.currentMonth) {
            return this.income;
        }
        return this.income.filter(income => {
            const incomeMonth = this.getMonthFromDate(income.date);
            return incomeMonth === this.currentMonth;
        });
    }

    calculateTotalIncome() {
        const filtered = this.getFilteredIncome();
        return filtered.reduce((total, income) => total + income.amount, 0);
    }

    // Expense Management Methods
    addExpense() {
        const name = document.getElementById('expenseName').value.trim();
        const amount = parseFloat(document.getElementById('expenseAmount').value);
        const category = document.getElementById('expenseCategory').value;
        const date = document.getElementById('expenseDate').value;

        // Validation
        if (!name || !amount || amount <= 0 || !category || !date) {
            alert('Please fill in all fields with valid values.');
            return;
        }

        // Create expense object with username
        const expense = {
            id: this.nextId++,
            name: name,
            amount: amount,
            category: category,
            date: date,
            addedBy: this.currentUser
        };

        // Add to expenses array
        this.expenses.push(expense);

        // Save to localStorage
        this.saveExpenses();

        // Render expenses and update summary
        this.renderExpenses();
        this.updateSummary();

        // Reset form
        this.resetForm();
    }

    editExpense(id) {
        const expense = this.expenses.find(e => e.id === id);
        if (!expense) return;

        // Populate form with expense data
        document.getElementById('expenseName').value = expense.name;
        document.getElementById('expenseAmount').value = expense.amount;
        document.getElementById('expenseCategory').value = expense.category;
        document.getElementById('expenseDate').value = expense.date;
        document.getElementById('editingId').value = id;

        // Update form UI
        this.editingId = id;
        document.getElementById('formTitle').textContent = 'Edit Expense';
        document.getElementById('submitBtn').textContent = 'Update Expense';
        document.getElementById('cancelBtn').style.display = 'inline-block';

        // Scroll to form
        document.querySelector('.add-expense-section').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        document.getElementById('expenseName').focus();
    }

    updateExpense() {
        const id = parseInt(document.getElementById('editingId').value);
        const name = document.getElementById('expenseName').value.trim();
        const amount = parseFloat(document.getElementById('expenseAmount').value);
        const category = document.getElementById('expenseCategory').value;
        const date = document.getElementById('expenseDate').value;

        // Validation
        if (!name || !amount || amount <= 0 || !category || !date) {
            alert('Please fill in all fields with valid values.');
            return;
        }

        // Find and update expense (preserve original addedBy, update with current user for edits)
        const expenseIndex = this.expenses.findIndex(e => e.id === id);
        if (expenseIndex !== -1) {
            const originalExpense = this.expenses[expenseIndex];
            this.expenses[expenseIndex] = {
                id: id,
                name: name,
                amount: amount,
                category: category,
                date: date,
                addedBy: originalExpense.addedBy || this.currentUser // Keep original creator
            };

            // Save to localStorage
            this.saveExpenses();

            // Render expenses and update summary
            this.renderExpenses();
            this.updateSummary();

            // Reset form
            this.resetForm();
        }
    }

    cancelEdit() {
        this.editingId = null;
        this.resetForm();
    }

    resetForm() {
        document.getElementById('expenseForm').reset();
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('expenseDate').value = today;
        document.getElementById('editingId').value = '';
        document.getElementById('formTitle').textContent = 'Add New Expense';
        document.getElementById('submitBtn').textContent = 'Add Expense';
        document.getElementById('cancelBtn').style.display = 'none';
        this.editingId = null;
        document.getElementById('expenseName').focus();
    }

    deleteExpense(id) {
        if (confirm('Are you sure you want to delete this expense?')) {
            this.expenses = this.expenses.filter(expense => expense.id !== id);
            this.saveExpenses();
            this.renderExpenses();
            this.updateSummary();
        }
    }

    getFilteredExpenses() {
        if (!this.currentMonth) {
            return this.expenses;
        }
        return this.expenses.filter(expense => {
            const expenseMonth = this.getMonthFromDate(expense.date);
            return expenseMonth === this.currentMonth;
        });
    }

    calculateTotal() {
        const filtered = this.getFilteredExpenses();
        return filtered.reduce((total, expense) => total + expense.amount, 0);
    }

    updateSummary() {
        const totalIncome = this.calculateTotalIncome();
        const totalExpenses = this.calculateTotal();
        const balance = totalIncome - totalExpenses;

        document.getElementById('totalIncome').textContent = this.formatCurrency(totalIncome);
        document.getElementById('totalExpenses').textContent = this.formatCurrency(totalExpenses);
        
        const balanceElement = document.getElementById('balance');
        balanceElement.textContent = this.formatCurrency(balance);
        
        // Change color based on balance
        if (balance < 0) {
            balanceElement.style.color = '#c62828';
        } else if (balance > 0) {
            balanceElement.style.color = '#2e7d32';
        } else {
            balanceElement.style.color = '#1565c0';
        }
    }

    formatCurrency(amount) {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR'
        }).format(amount);
    }

    formatDate(dateString) {
        const date = new Date(dateString + 'T00:00:00');
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    formatMonth(monthString) {
        const [year, month] = monthString.split('-');
        const date = new Date(year, parseInt(month) - 1, 1);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long'
        });
    }

    renderExpenses() {
        const tbody = document.getElementById('expensesTableBody');
        const emptyState = document.getElementById('emptyState');
        const totalAmount = document.getElementById('totalAmount');

        // Clear existing rows
        tbody.innerHTML = '';

        // Get filtered expenses for current month
        const filteredExpenses = this.getFilteredExpenses();

        // Update total
        const total = this.calculateTotal();
        totalAmount.textContent = this.formatCurrency(total);
        
        // Update summary
        this.updateSummary();

        // Show/hide empty state
        if (filteredExpenses.length === 0) {
            emptyState.classList.add('show');
            document.getElementById('expensesTable').style.display = 'none';
            if (this.currentMonth !== this.getCurrentMonth()) {
                emptyState.innerHTML = `<p>No expenses found for ${this.formatMonth(this.currentMonth)}.</p>`;
            } else {
                emptyState.innerHTML = '<p>No expenses added yet. Add your first expense above!</p>';
            }
        } else {
            emptyState.classList.remove('show');
            document.getElementById('expensesTable').style.display = 'table';

            // Sort expenses by date (newest first)
            const sortedExpenses = [...filteredExpenses].sort((a, b) => {
                return new Date(b.date) - new Date(a.date);
            });

            // Render each expense
            sortedExpenses.forEach(expense => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${this.escapeHtml(expense.name)}</td>
                    <td>${this.formatCurrency(expense.amount)}</td>
                    <td><span class="category-badge">${this.escapeHtml(expense.category)}</span></td>
                    <td>${this.formatDate(expense.date)}</td>
                    <td><span class="user-badge">${this.escapeHtml(expense.addedBy || 'Unknown')}</span></td>
                    <td>
                        <div class="action-buttons">
                            <button class="btn-edit" onclick="expenseTracker.editExpense(${expense.id})">
                                Edit
                            </button>
                            <button class="btn-delete" onclick="expenseTracker.deleteExpense(${expense.id})">
                                Delete
                            </button>
                        </div>
                    </td>
                `;
                tbody.appendChild(row);
            });
        }
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    saveExpenses() {
        const data = {
            expenses: this.expenses,
            nextId: this.nextId
        };
        localStorage.setItem('expenseTracker', JSON.stringify(data));
    }

    loadExpenses() {
        const saved = localStorage.getItem('expenseTracker');
        if (saved) {
            try {
                const data = JSON.parse(saved);
                this.expenses = data.expenses || [];
                this.nextId = data.nextId || (this.expenses.length > 0 ? Math.max(...this.expenses.map(e => e.id)) + 1 : 1);
            } catch (e) {
                console.error('Error loading expenses:', e);
                this.expenses = [];
                this.nextId = 1;
            }
        }
    }

    saveIncome() {
        const data = {
            income: this.income,
            nextIncomeId: this.nextIncomeId
        };
        localStorage.setItem('incomeTracker', JSON.stringify(data));
    }

    loadIncome() {
        const saved = localStorage.getItem('incomeTracker');
        if (saved) {
            try {
                const data = JSON.parse(saved);
                this.income = data.income || [];
                this.nextIncomeId = data.nextIncomeId || (this.income.length > 0 ? Math.max(...this.income.map(i => i.id)) + 1 : 1);
            } catch (e) {
                console.error('Error loading income:', e);
                this.income = [];
                this.nextIncomeId = 1;
            }
        }
    }
}

// Initialize the expense tracker when the page loads
let expenseTracker;
document.addEventListener('DOMContentLoaded', () => {
    expenseTracker = new ExpenseTracker();
});
