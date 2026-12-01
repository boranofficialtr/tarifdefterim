const grid = document.querySelector('#recipeGrid');
const search = document.querySelector('#searchInput');
const categories = document.querySelector('#categoryList');
const count = document.querySelector('#recipeCount');
const empty = document.querySelector('#emptyState');
const dialog = document.querySelector('#recipeDialog');
const dialogContent = document.querySelector('#dialogContent');

let recipes = [];
let activeCategory = 'Tümü';
let query = '';
const saved = new Set();

const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));

function categoryMarkup() {
  const unique = [...new Set(recipes.map(r => r.category).filter(Boolean))];
  const list = ['Tümü', ...unique];
  categories.innerHTML = list.map(name =>
    `<button class="category-chip ${activeCategory === name ? 'active' : ''}" type="button" data-category="${escapeHtml(name)}">${escapeHtml(name)}</button>`
  ).join('');
}

function filtered() {
  const term = query.trim().toLocaleLowerCase('tr');
  return recipes.filter(r =>
    (activeCategory === 'Tümü' || r.category === activeCategory) &&
    (!term || [
      r.title, r.category, r.description,
      ...(r.ingredients || []),
      ...(r.sections || []).flatMap(s => [s.title, ...(s.ingredients || [])])
    ].join(' ').toLocaleLowerCase('tr').includes(term))
  );
}

function recipePhoto(recipe, extraClass = '') {
  if (!recipe.image) {
    return `<div class="recipe-photo-placeholder ${escapeHtml(extraClass)}" aria-hidden="true">✳</div>`;
  }
  return `<img class="recipe-photo ${escapeHtml(extraClass)}" src="${escapeHtml(recipe.image)}" alt="${escapeHtml(recipe.title)}" loading="lazy">`;
}

function card(recipe, index) {
  const key = recipe.title;
  const isSaved = saved.has(key);
  return `<article class="recipe-card" tabindex="0" role="button" aria-label="${escapeHtml(recipe.title)} tarifini aç" data-index="${index}">
    <div class="card-art">${recipePhoto(recipe)}
      <span class="card-badge">${escapeHtml(recipe.category || 'Tarif')}</span>
      <button class="card-heart ${isSaved ? 'saved' : ''}" aria-label="${isSaved ? 'Kaydedildi' : 'Tarifi kaydet'}" data-save="${escapeHtml(key)}" type="button">${isSaved ? '♥' : '♡'}</button>
    </div>
    <div class="card-body">
      <div class="card-meta"><span>◷ ${escapeHtml(recipe.time || '')}</span><span>${escapeHtml(recipe.servings || '')}</span></div>
      <h3 class="card-title">${escapeHtml(recipe.title)}</h3>
      <p class="card-description">${escapeHtml(recipe.description || '')}</p>
      <div class="card-bottom"><span>${escapeHtml(recipe.difficulty || '')}</span><strong>Tarife bak <span>↗</span></strong></div>
    </div>
  </article>`;
}

function render() {
  const results = filtered();
  count.textContent = `${results.length} tarif`;
  grid.innerHTML = results.map(card).join('');
  empty.hidden = results.length > 0;
  grid.hidden = results.length === 0;
  categoryMarkup();
}

function renderList(title, items, listTag) {
  if (!items?.length) return '';
  const tag = listTag === 'ol' ? 'ol' : 'ul';
  return `<h4>${title}</h4><${tag}>${items.map(item => `<li>${escapeHtml(item)}</li>`).join('')}</${tag}>`;
}

function renderRecipeSections(recipe) {
  const mainIngredients = renderList('Malzemeler', recipe.ingredients, 'ul');
  const mainSteps = renderList('Yapılışı', recipe.steps, 'ol');
  const extra = (recipe.sections || []).map(section =>
    `<section class="recipe-part"><h3>${escapeHtml(section.title || 'Ek bölüm')}</h3>${renderList('Malzemeler', section.ingredients, 'ul')}${renderList('Yapılışı', section.steps, 'ol')}</section>`
  ).join('');
  return `${mainIngredients}${mainSteps}${extra}`;
}

function openRecipe(recipe) {
  if (!recipe) return;
  dialogContent.innerHTML = `<div class="dialog-inner">
    ${recipePhoto(recipe, 'dialog-hero')}
    <div class="eyebrow">${escapeHtml(recipe.category || 'TARİF')}</div>
    <h2>${escapeHtml(recipe.title)}</h2>
    <p>${escapeHtml(recipe.description || '')}</p>
    <div class="dialog-stats"><span>◷ ${escapeHtml(recipe.time || '')}</span><span>♧ ${escapeHtml(recipe.servings || '')}</span><span>${escapeHtml(recipe.difficulty || '')}</span></div>
    ${renderRecipeSections(recipe)}
  </div>`;
  dialog.showModal();
}

search.addEventListener('input', () => { query = search.value; render(); });

categories.addEventListener('click', event => {
  const button = event.target.closest('[data-category]');
  if (button) { activeCategory = button.dataset.category; render(); }
});

grid.addEventListener('click', event => {
  const save = event.target.closest('[data-save]');
  if (save) {
    event.stopPropagation();
    const title = save.dataset.save;
    saved.has(title) ? saved.delete(title) : saved.add(title);
    render();
    return;
  }
  const cardEl = event.target.closest('[data-index]');
  if (cardEl) openRecipe(filtered()[Number(cardEl.dataset.index)]);
});

grid.addEventListener('keydown', event => {
  if ((event.key === 'Enter' || event.key === ' ') && event.target.matches('.recipe-card')) {
    event.preventDefault();
    openRecipe(filtered()[Number(event.target.dataset.index)]);
  }
});

document.querySelector('#clearFilters').addEventListener('click', () => {
  activeCategory = 'Tümü'; query = ''; search.value = ''; render();
});

document.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });

document.addEventListener('keydown', event => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    search.focus();
  }
});

fetch('/content/recipes.json', { cache: 'no-cache' })
  .then(response => {
    if (!response.ok) throw new Error('Tarif dosyası yüklenemedi');
    return response.json();
  })
  .then(data => {
    recipes = Array.isArray(data.recipes) ? data.recipes : [];
    render();
  })
  .catch(error => {
    console.error(error);
    count.textContent = 'Tarifler yüklenemedi';
    empty.hidden = false;
    grid.hidden = true;
    document.querySelector('#emptyState h3').textContent = 'Tarif defteri açılamadı';
    document.querySelector('#emptyState p').textContent = 'Sayfayı bir web sunucusu üzerinden açmayı deneyin.';
  });
