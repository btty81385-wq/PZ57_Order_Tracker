const list = document.querySelector('#list');
const status = document.querySelector('#status');
const total = document.querySelector('#total');
const pageLabel = document.querySelector('#pageLabel');
const prev = document.querySelector('#prev');
const next = document.querySelector('#next');
const reload = document.querySelector('#reload');
const pageSizeSelect = document.querySelector('#pageSize');

let currentPage = 1;
let totalPages = 1;
let pageSize = 6;

function renderOrders(items) {
  list.replaceChildren();
  for (const item of items) {
    const card = document.createElement('article');
    card.className = 'item';
    const badge = document.createElement('span');
    badge.className = 'pill';
    badge.textContent = item.status;
    const title = document.createElement('h3');
    title.textContent = '#' + item.id + ' · ' + item.customer;
    const details = document.createElement('p');
    details.textContent = item.item + ' · ' + item.date;
    card.append(badge, title, details);
    list.append(card);
  }
}

function updatePagination() {
  pageLabel.textContent = `Страница ${currentPage} из ${totalPages}`;

  prev.disabled = currentPage <= 1;
  next.disabled = currentPage >= totalPages;
}

async function loadPage(page) {
  status.textContent = 'Загружаем страницу…';
  status.classList.remove('error');
  prev.disabled = true;
  next.disabled = true;
  reload.disabled = true;

  try {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(pageSize),
    });
    const url = '/api/orders?' + params.toString();

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error('HTTP ' + response.status);
    }
    const data = await response.json();

    currentPage = data.page;
    totalPages = data.totalPages;
    total.textContent = data.total;
    renderOrders(data.items);
    updatePagination();
    status.textContent = `Показано ${data.items.length} заказов (страница ${currentPage} из ${totalPages}).`;
  } catch (error) {
    status.textContent = 'Ошибка загрузки: ' + error.message;
    status.classList.add('error');
    updatePagination();
  } finally {
    reload.disabled = false;
  }
}

prev.addEventListener('click', () => {
  if (currentPage > 1) {
    loadPage(currentPage - 1);
  }
});

next.addEventListener('click', () => {
  if (currentPage < totalPages) {
    loadPage(currentPage + 1);
  }
});

reload.addEventListener('click', () => {
  loadPage(currentPage);
});

if (pageSizeSelect) {
  pageSizeSelect.addEventListener('change', () => {
    pageSize = Number(pageSizeSelect.value);
    loadPage(1);
  });
}

loadPage(1);
