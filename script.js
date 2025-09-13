const title = document.getElementById('title');
const amount = document.getElementById('amount');
const addBtn = document.getElementById('addBtn');
const history = document.getElementById('history');
const totalAmount = document.getElementById('totalAmount');
const calendar = document.getElementById('calendar');
const redoDeletedDayBtn = document.getElementById('redoDeletedDay');

let allData = JSON.parse(localStorage.getItem('expensesData')) || {};
let deletedDayBackup = null;
let redoStacks = {}; // 🔁 store undone items per date

function getTodayKey() {
  const now = new Date();
  return now.toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });
}

function saveData() {
  localStorage.setItem('expensesData', JSON.stringify(allData));
}

function render() {
  history.innerHTML = '';
  let total = 0;

  for (const [date, items] of Object.entries(allData)) {
    if (items.length === 0) continue;

    let dayDiv = document.createElement('div');
    dayDiv.className = 'day';

    let dateHeader = document.createElement('div');
    dateHeader.className = 'date-header';
    dateHeader.innerHTML = `
      <h3>${date}</h3>
      <div>
        <button class="undo" title="Undo last item">↩️</button>
        <button class="redo" title="Redo last undone item">🔁</button>
      </div>
    `;

    let list = document.createElement('ul');
    items.forEach(item => {
      let li = document.createElement('li');
      li.textContent = `${item.title} - ₹${item.amount}`;
      list.appendChild(li);
      total += item.amount;
    });

    dayDiv.appendChild(dateHeader);
    dayDiv.appendChild(list);
    history.appendChild(dayDiv);

    // Undo last item
    dateHeader.querySelector('.undo').onclick = () => {
      if (!items.length) return;
      const lastItem = items.pop();

      if (!redoStacks[date]) redoStacks[date] = [];
      redoStacks[date].push(lastItem);

      if (items.length === 0) {
        deletedDayBackup = { date, data: [lastItem] };
        delete allData[date];
      } else {
        allData[date] = items;
      }

      saveData();
      render();
    };

    // Redo last undone item
    dateHeader.querySelector('.redo').onclick = () => {
      if (redoStacks[date] && redoStacks[date].length > 0) {
        const restoredItem = redoStacks[date].pop();
        if (!allData[date]) allData[date] = [];
        allData[date].push(restoredItem);
        saveData();
        render();
      }
    };
  }

  totalAmount.textContent = total;
}

addBtn.onclick = () => {
  if (!title.value || !amount.value) return;

  const dateKey = getTodayKey();
  if (!allData[dateKey]) allData[dateKey] = [];
  allData[dateKey].push({
    title: title.value,
    amount: parseFloat(amount.value)
  });
  saveData();
  render();

  title.value = '';
  amount.value = '';
};

// Global redo for deleted whole day
redoDeletedDayBtn.onclick = () => {
  if (deletedDayBackup) {
    allData[deletedDayBackup.date] = deletedDayBackup.data;
    deletedDayBackup = null;
    saveData();
    render();
  }
};

render();
