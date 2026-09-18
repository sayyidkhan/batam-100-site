const days = [
  {n: 'Day 01', title: 'Arrive & ignite', items: [['08:00', 'Meet at HarbourFront; morning ferry to Batam.', 'Travel'], ['10:30', 'Check in around Nagoya / Harbour Bay.', 'Settle in'], ['12:00', 'Welcome lunch and trip briefing.', 'Gather'], ['14:00', '100-minute mini-hackathon: build something useful.', 'Main quest'], ['18:00', 'Sayyid’s “100 hacks” retrospective.', 'Story'], ['19:30', 'Celebration dinner, cake and awards. Supper at Warkop Agem Mie Bangladesh Spesial 22.', 'Celebrate'], ['21:30', 'Optional KTV for adults; inclusive alternatives available.', 'Optional']]},
  {n: 'Day 02', title: 'Explore & celebrate', items: [['08:00', 'Breakfast and private minibus departure.', 'Fuel'], ['09:30', 'Welcome to Batam photo stop.', 'Side quest'], ['10:30', 'Barelang Bridge group photo and gratitude moment.', 'Side quest'], ['12:30', 'Waterfront seafood lunch.', 'Eat'], ['14:30', 'Maha Vihara Duta Maitreya; respectful cultural visit.', 'Culture'], ['19:30', 'Main 100th-hackathon gala, demos, awards and “101” announcement. Supper at Warkop Agem Mie Bangladesh Spesial 22.', 'Headline'], ['22:00', 'Final activity: Dream Massage deep-tissue treatment; Eska Spa backup. Then rest.', 'Wind down']]},
  {n: 'Day 03', title: 'Reflect & return', items: [['08:00', 'Breakfast and checkout preparation.', 'Reset'], ['09:30', 'Spa, pool, café or shopping — keep it light.', 'Leisure'], ['12:30', 'Final lunch: one insight, one action.', 'Reflect'], ['13:30', 'Transfer to Batam Centre with ferry buffer.', 'Travel'], ['15:00', 'Afternoon ferry home; final “100 → 101” photo.', 'Close'], ['19:00', 'Supper at Warkop Agem Mie Bangladesh Spesial 22 if timing allows after return; otherwise make this the next Batam visit promise.', 'Tradition']]}
];
const checks = ['Confirm travellers and emergency contacts', 'Book ferry and hotel', 'Arrange minibus and restaurants', 'Prepare cake, awards and hackathon materials', 'Confirm Allan as trip lead; assign safeguarding and finance leads', 'Confirm KTV age policy and optional plan', 'Book Dream Massage; keep Eska Spa as backup', 'Check entry requirements and SG Arrival Card', 'Share final itinerary and emergency plan'];
const quests = ['Complete the 100-minute mini-hackathon', 'Take a group photo at Barelang Bridge', 'Record Sayyid’s 100-hackathon story', 'Give Sayyid a surprise award or video montage', 'Eat local seafood', 'Sing one group song at KTV', 'Exchange one useful AI prompt', 'Share one lesson from the trip', 'Define the first goal for Hackathon 101', 'Take the final “100 → 101” photo'];
const el = id => document.getElementById(id);

function loadState() {
  try {
    const state = JSON.parse(localStorage.getItem('batam100') || '{}');
    return state && typeof state === 'object' ? state : {};
  } catch {
    return {};
  }
}

const saved = loadState();
let people = Array.isArray(saved.people) && saved.people.length ? saved.people.filter(person => typeof person === 'string') : ['Sayyid'];
let expenses = Array.isArray(saved.expenses) ? saved.expenses.filter(expense => expense && typeof expense.label === 'string' && Number.isFinite(expense.amount) && people.includes(expense.payer) && Array.isArray(expense.shared)) : [];

function save() {
  saved.people = people;
  saved.expenses = expenses;
  localStorage.setItem('batam100', JSON.stringify(saved));
}

function renderDays() {
  el('days').innerHTML = days.map(day => `<article class="day-card"><div class="day-number">${day.n}</div><div><h3>${day.title}</h3>${day.items.map(item => `<div class="timeline"><time>${item[0]}</time><p>${item[1]}<br><span class="tag">${item[2]}</span></p></div>`).join('')}</div></article>`).join('');
}

function renderTasks(id, items, key) {
  el(id).innerHTML = items.map((item, index) => `<label class="task ${saved[key]?.[index] ? 'done' : ''}"><input type="checkbox" ${saved[key]?.[index] ? 'checked' : ''} data-key="${key}" data-index="${index}"><span>${item}</span></label>`).join('');
}

function renderPeople() {
  el('people').replaceChildren(...people.map(person => {
    const chip = document.createElement('span');
    chip.className = 'chip';
    chip.textContent = person;
    return chip;
  }));
  el('payer').replaceChildren(...people.map(person => new Option(person, person)));
  renderBalances();
}

function renderBalances() {
  const balances = Object.fromEntries(people.map(person => [person, 0]));
  expenses.forEach(expense => {
    const shared = expense.shared.filter(person => person in balances);
    if (!shared.length || !(expense.payer in balances)) return;
    balances[expense.payer] += expense.amount;
    shared.forEach(person => { balances[person] -= expense.amount / shared.length; });
  });
  const container = el('balances');
  if (!expenses.length) {
    container.innerHTML = '<p class="muted">Add participants and expenses to see who owes whom.</p>';
    return;
  }
  container.replaceChildren(...Object.entries(balances).map(([person, amount]) => {
    const balance = document.createElement('div');
    balance.className = 'balance';
    const name = document.createElement('span');
    name.textContent = person;
    const total = document.createElement('strong');
    total.className = amount >= 0 ? 'positive' : 'negative';
    total.textContent = `${amount >= 0 ? '+' : ''}${amount.toFixed(2)}`;
    balance.append(name, total);
    return balance;
  }));
}

renderDays();
renderTasks('checklist', checks, 'checks');
renderTasks('bucketlist', quests, 'quests');
renderPeople();

document.addEventListener('change', event => {
  const {key, index} = event.target.dataset;
  if (!key) return;
  saved[key] ??= {};
  saved[key][index] = event.target.checked;
  localStorage.setItem('batam100', JSON.stringify(saved));
  event.target.closest('.task').classList.toggle('done', event.target.checked);
});

el('person').addEventListener('input', () => el('person').setCustomValidity(''));
el('expense').addEventListener('input', () => el('expense').setCustomValidity(''));

el('person-form').addEventListener('submit', event => {
  event.preventDefault();
  const input = el('person');
  const person = input.value.trim();
  if (!person) { input.setCustomValidity('Enter a participant name.'); return input.reportValidity(); }
  if (people.includes(person)) { input.setCustomValidity(`${person} is already included.`); return input.reportValidity(); }
  input.setCustomValidity('');
  people.push(person);
  input.value = '';
  save();
  renderPeople();
});

el('expense-form').addEventListener('submit', event => {
  event.preventDefault();
  const input = el('expense');
  const separator = input.value.lastIndexOf('·') > input.value.lastIndexOf(',') ? '·' : ',';
  const [label, rawAmount] = input.value.split(separator).map(part => part.trim());
  const amount = Number(rawAmount);
  if (!label || !Number.isFinite(amount) || amount <= 0) { input.setCustomValidity('Enter an expense as “Dinner · 120”.'); return input.reportValidity(); }
  input.setCustomValidity('');
  expenses.push({label, amount, payer: el('payer').value, shared: [...people]});
  input.value = '';
  save();
  renderBalances();
});
