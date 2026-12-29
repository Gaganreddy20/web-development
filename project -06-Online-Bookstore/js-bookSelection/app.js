const $ = (s) => document.querySelector(s);
const rupees = (n) => `₹${n.toLocaleString('en-IN')}`;
let books = [];
let cart = loadCart(); // shape: { bookId: quantity }

function loadCart() {
  try { return JSON.parse(localStorage.getItem('cart')) || {}; }
  catch { return {}; }
}

function saveCart() {
  localStorage.setItem('cart', JSON.stringify(cart));
}

function renderBooks() {
  const q = $('#search').value.trim().toLowerCase();
  const genre = $('#genre').value;
  const sort = $('#sort').value;

  const list = books
    .filter((b) => (!genre || b.genre === genre) &&
      `${b.title} ${b.author}`.toLowerCase().includes(q))
    .sort((a, b) => sort === 'low' ? a.price - b.price
      : sort === 'high' ? b.price - a.price
      : a.title.localeCompare(b.title));

  $('#status').textContent = list.length ? '' : 'No books match. Try another search or genre.';
  // Safe only because books.json is our own trusted data
  $('#books').innerHTML = list.map((b) => `
    <article class="book">
      <h3>${b.title}</h3>
      <p>${b.author}<br>${b.genre}<br><strong>${rupees(b.price)}</strong></p>
      <button data-id="${b.id}">Add to cart</button>
    </article>`).join('');
}

function renderCart() {
  let total = 0, count = 0;
  const rows = Object.entries(cart).map(([id, qty]) => {
    const book = books.find((b) => b.id === Number(id));
    if (!book) return ''; // saved book no longer in catalog
    total += book.price * qty;
    count += qty;
    return `<li>${book.title}: ${qty} × ${rupees(book.price)}<br>
      <button data-id="${id}" data-change="-1" aria-label="One less">−</button>
      <button data-id="${id}" data-change="1" aria-label="One more">+</button>
      <button data-id="${id}" data-change="${-qty}">Remove</button></li>`;
  }).join('');
  $('#items').innerHTML = rows || '<li>Your cart is empty. Add a book to start.</li>';
  $('#total').textContent = rupees(total);
  $('#count').textContent = count;
}

function changeQty(id, change) {
  cart[id] = (cart[id] || 0) + change;
  if (cart[id] <= 0) delete cart[id];
  saveCart();
  renderCart();
  $('#message').textContent = '';
}

$('#search').addEventListener('input', renderBooks);
$('#genre').addEventListener('change', renderBooks);
$('#sort').addEventListener('change', renderBooks);

$('#books').addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (btn) changeQty(btn.dataset.id, 1);
});

$('#items').addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (btn) changeQty(btn.dataset.id, Number(btn.dataset.change));
});

$('#checkout').addEventListener('submit', (e) => {
  e.preventDefault();
  if ($('#count').textContent === '0') {
    $('#message').textContent = 'Add a book before placing an order.';
    return;
  }
  const name = new FormData(e.target).get('name');
  const total = $('#total').textContent;
  cart = {};
  saveCart();
  renderCart();
  e.target.reset();
  $('#message').textContent = `Thanks ${name}! Demo order of ${total} placed.`;
});

async function init() {
  try {
    const res = await fetch('data-bookSelection/books.json');
    if (!res.ok) throw new Error(res.status);
    books = await res.json();
  } catch {
    $('#status').textContent = 'Could not load books. Run the project with Live Server.';
    return;
  }
  [...new Set(books.map((b) => b.genre))].forEach((g) => $('#genre').add(new Option(g)));
  renderBooks();
  renderCart();
}
init();
