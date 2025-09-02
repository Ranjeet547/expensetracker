let expenses = JSON.parse(localStorage.getItem('expenses')) || [];
let sortAscending = true;

const categorySelect = document.getElementById('category-select');
const amountInput = document.getElementById('amount-input');
const dateInput = document.getElementById('date-input');
const addBtn = document.getElementById('add-btn');
const expensesTableBody = document.getElementById('expense-table-body');
const totalAmountCell = document.getElementById('total-amount');
const filterCategory = document.getElementById('filter-category');
const sortBtn = document.getElementById('sort-btn');
const themeToggle = document.getElementById('theme-toggle');
const themeIcon = document.getElementById('theme-icon');

dateInput.value = new Date().toISOString().split('T')[0];

const updateLocalStorage = () => {
    localStorage.setItem('expenses', JSON.stringify(expenses));
};

const updateTotal = () => {
    const filteredExpenses = filterCategory.value === 'All' 
        ? expenses 
        : expenses.filter(exp => exp.category === filterCategory.value);
    const total = filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);
    totalAmountCell.textContent = `$${total.toFixed(2)}`;
};

const updateChart = () => {
    const ctx = document.getElementById('expenseChart').getContext('2d');
    const categorySums = ['Food & Beverage', 'Rent', 'Transport', 'Relaxing', 'Utilities', 'Entertainment'].reduce((acc, cat) => {
        acc[cat] = expenses.filter(exp => exp.category === cat).reduce((sum, exp) => sum + exp.amount, 0);
        return acc;
    }, {});

    if (window.expenseChart) window.expenseChart.destroy();
    window.expenseChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: ['Food & Beverage', 'Rent', 'Transport', 'Relaxing', 'Utilities', 'Entertainment'],
            datasets: [{
                data: Object.values(categorySums),
                backgroundColor: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'],
            }]
        },
        options: {
            responsive: true,
            plugins: { legend: { position: 'bottom' } }
        }
    });
};

const renderExpenses = () => {
    expensesTableBody.innerHTML = '';
    const filteredExpenses = filterCategory.value === 'All' 
        ? expenses 
        : expenses.filter(exp => exp.category === filterCategory.value);

    filteredExpenses.forEach(exp => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td class="p-3">${exp.category}</td>
            <td class="p-3">$${exp.amount.toFixed(2)}</td>
            <td class="p-3">${exp.date}</td>
            <td class  ="p-3">
                <button class="edit-btn p-2 bg-yellow-500 text-white rounded-md hover:bg-yellow-600 transition mr-2" data-id="${exp.id}">Edit</button>
                <button class="delete-btn p-2 bg-red-500 text-white rounded-md hover:bg-red-600 transition" data-id="${exp.id}">Delete</button>
            </td>
        `;
        expensesTableBody.appendChild(row);
    });
    updateTotal();
    updateChart();
};

const addExpense = () => {
    const category = categorySelect.value;
    const amount = parseFloat(amountInput.value);
    const date = dateInput.value;

    if (!category) {
        alert('Please select a category');
        return;
    }
    if (isNaN(amount) || amount <= 0) {
        alert('Please enter a valid amount');
        return;
    }
    if (!date) {
        alert('Please select a date');
        return;
    }

    expenses.push({ id: Date.now(), category, amount, date });
    updateLocalStorage();
    renderExpenses();
    amountInput.value = '';
    dateInput.value = new Date().toISOString().split('T')[0];
};

const editExpense = (id) => {
    const expense = expenses.find(exp => exp.id === id);
    if (!expense) return;

    categorySelect.value = expense.category;
    amountInput.value = expense.amount;
    dateInput.value = expense.date;

    addBtn.textContent = 'Update';
    addBtn.classList.add('bg-blue-500', 'hover:bg-blue-600');
    addBtn.classList.remove('from-green-400', 'to-green-600', 'hover:from-green-500', 'hover:to-green-700');

    addBtn.onclick = () => {
        expense.category = categorySelect.value;
        expense.amount = parseFloat(amountInput.value);
        expense.date = dateInput.value;

        if (!expense.category || isNaN(expense.amount) || expense.amount <= 0 || !expense.date) {
            alert('Please fill all fields correctly');
            return;
        }

        updateLocalStorage();
        renderExpenses();
        resetForm();
    };
};

const resetForm = () => {
    amountInput.value = '';
    dateInput.value = new Date().toISOString().split('T')[0];
    categorySelect.value = 'Food & Beverage';
    addBtn.textContent = 'Add Expense';
    addBtn.classList.remove('bg-blue-500', 'hover:bg-blue-600');
    addBtn.classList.add('from-green-400', 'to-green-600', 'hover:from-green-500', 'hover:to-green-700');
    addBtn.onclick = addExpense;
};

addBtn.addEventListener('click', addExpense);

expensesTableBody.addEventListener('click', (e) => {
    const id = parseInt(e.target.dataset.id);
    if (e.target.classList.contains('delete-btn')) {
        expenses = expenses.filter(exp => exp.id !== id);
        updateLocalStorage();
        renderExpenses();
    } else if (e.target.classList.contains('edit-btn')) {
        editExpense(id);
    }
});

filterCategory.addEventListener('change', renderExpenses);

sortBtn.addEventListener('click', () => {
    expenses.sort((a, b) => sortAscending ? a.amount - b.amount : b.amount - a.amount);
    sortAscending = !sortAscending;
    sortBtn.textContent = `Sort by Amount (${sortAscending ? 'Asc' : 'Desc'})`;
    renderExpenses();
});

themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark');
    themeIcon.innerHTML = document.body.classList.contains('dark') 
        ? '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />'
        : '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />';
    localStorage.setItem('theme', document.body.classList.contains('dark') ? 'dark' : 'light');
});

if (localStorage.getItem('theme') === 'dark') {
    document.body.classList.add('dark');
    themeIcon.innerHTML = '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />';
}

renderExpenses();