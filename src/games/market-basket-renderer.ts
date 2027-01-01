// src/games/market-basket-renderer.ts — §5.5 Game 05 Market Shopping / Market Basket renderer
import { GameState } from './engine';
import {
  MARKET_BASKET_MANIFEST,
  evaluateBasket,
  formatEUR,
  MARKET_ITEMS,
  type MarketScenario,
} from './market-basket';
import { esc } from '../types';
import { profileKey } from '../data/profile';
import { speak } from '../media/audio';
import { FIRST_FOOD_SCENES } from '../content/first-food';
import { announce } from '../accessibility/a11y';

export function renderMarketBasketGame(
  container: HTMLElement,
  state: GameState,
  onComplete: (result: any) => void
): void {
  const scenarioRaw = (state.boardSlots as any)?.scenario;
  if (!scenarioRaw) {
    container.innerHTML = `
      <section class="market-game" role="region" aria-label="Market Basket">
        <h2>Market Basket</h2>
        <p class="error">No order loaded.</p>
        <button class="btn btn-outline" id="market-back" type="button">Back to games</button>
      </section>
    `;
    document.getElementById('market-back')?.addEventListener('click', () =>
      onComplete({ gameId: 'market-basket', score: 0, completed: false })
    );
    return;
  }
  const scenario = scenarioRaw as MarketScenario;
  const objectPictures: Record<string, string> = { water: 'water', melk: 'milk', brood: 'bread' };
  const artwork = (id: string) => {
    const picture = objectPictures[id];
    return Object.values(FIRST_FOOD_SCENES).some((scene) => scene.picture === picture)
      ? `<span class="first-food-picture picture-${picture}" aria-hidden="true"></span>` : '';
  };

  const key = profileKey(`market-basket:${scenario.id}`);
  const items = [...scenario.required, ...scenario.distractors];
  const basket: Record<string, number> = {};
  let completed = false;
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? 'null');
    for (const item of items) {
      const quantity = saved?.basket?.[item.id];
      if (Number.isInteger(quantity) && quantity > 0 && quantity <= item.stock) basket[item.id] = quantity;
    }
    completed = Boolean(saved?.completed && evaluateBasket(basket, scenario).ok);
  } catch {
    // Empty basket is the fallback.
  }
  (state.boardSlots as any).basket = basket;

  container.innerHTML = `
    <section class="market-game" role="region" aria-label="Market Basket">
      <header class="market-header">
        <h2>Market Basket</h2>
        <p class="market-objective" lang="nl">${esc(scenario.orderText)}</p>
        ${scenario.budgetCents !== undefined ? `<p>Budget: ${formatEUR(scenario.budgetCents)}</p>` : ''}
        <div class="market-actions">
          <button class="btn btn-outline" id="market-listen" type="button">Listen</button>
          <button class="btn btn-outline" id="market-back" type="button">Back to games</button>
        </div>
      </header>

      <div class="market-body">
        <div class="market-shop" aria-label="Shop items">
          <h3>Shop</h3>
          <div class="market-item-grid" id="market-item-grid"></div>
        </div>

        <div class="market-basket" aria-label="Your basket">
          <h3>Your basket</h3>
          <div id="market-basket-list"><p class="market-empty">(empty)</p></div>
          <div class="market-total">Total: <span id="market-total">€0.00</span></div>
        </div>
      </div>

      <div class="market-controls">
        <button class="btn btn-primary" id="market-confirm" type="button" disabled>Confirm order</button>
        <div id="market-feedback" class="market-feedback" aria-live="polite"></div>
      </div>

      <p id="market-receipt" hidden></p>
      <div id="market-result" class="market-result" style="display:none" aria-live="polite"></div>
    </section>
  `;

  const itemGrid = document.getElementById('market-item-grid')!;
  const basketList = document.getElementById('market-basket-list')!;
  const totalEl = document.getElementById('market-total')!;
  const confirmBtn = document.getElementById('market-confirm') as HTMLButtonElement;
  const feedbackEl = document.getElementById('market-feedback')!;
  const resultEl = document.getElementById('market-result')!;
  const listenBtn = document.getElementById('market-listen')!;

  function renderItems(): void {
    itemGrid.innerHTML = '';
    const shown = new Set<string>();
    for (const req of scenario.required) {
      shown.add(req.id);
      renderItemCard(req.dutch, req.id, req.priceCents, req.stock);
    }
    for (const d of scenario.distractors) {
      if (shown.has(d.id)) continue;
      shown.add(d.id);
      renderItemCard(d.dutch, d.id, d.priceCents, d.stock);
    }
  }

  function renderItemCard(dutch: string, id: string, priceCents: number, stock: number): void {
    const qty = basket[id] || 0;
    const card = document.createElement('div');
    card.className = 'market-item-card';
    card.innerHTML = `
      ${artwork(id)}
      <div class="market-item-info">
        <div class="market-item-name">${esc(dutch)}</div>
        <div class="market-item-price">${formatEUR(priceCents)}</div>
        ${stock === 0 ? '<span>Sold out</span>' : ''}
      </div>
      <div class="market-item-controls">
        <button class="market-qty-btn" type="button" data-id="${id}" data-dir="-" aria-label="Remove ${esc(dutch)}" ${qty === 0 || completed ? 'disabled' : ''}>−</button>
        <span class="market-qty" data-id="${id}">${qty}</span>
        <button class="market-qty-btn" type="button" data-id="${id}" data-dir="+" aria-label="Add ${esc(dutch)}" ${qty >= stock || completed ? 'disabled' : ''}>+</button>
      </div>
    `;
    itemGrid.appendChild(card);
  }

  function renderBasket(): void {
    const entries = Object.entries(basket).filter(([_, q]) => q > 0);
    if (entries.length === 0) {
      basketList.innerHTML = '<p class="market-empty">(empty)</p>';
    } else {
      basketList.innerHTML = entries
        .map(([id, q]) => {
          const item = MARKET_ITEMS[id];
          const name = item ? item.dutch : id;
          return `<div class="market-basket-entry" data-basket-item="${esc(id)}">${artwork(id)}<span>${esc(name)} × ${q}</span></div>`;
        })
        .join('');
    }
    const { totalCents } = evaluateBasket(basket, scenario);
    totalEl.textContent = formatEUR(totalCents);

    confirmBtn.disabled = completed || entries.length === 0;
  }

  function onQtyChange(id: string, dir: '+' | '-'): void {
    const next = (basket[id] || 0) + (dir === '+' ? 1 : -1);
    const stock = items.find((item) => item.id === id)?.stock ?? 0;
    if (completed || next < 0 || next > stock) return;
    const previous = basket[id] || 0;
    const start = itemGrid.querySelector(`[data-id="${id}"][data-dir="+"]`)?.getBoundingClientRect();
    basket[id] = next;
    if (next === 0) delete basket[id];
    if (!save()) {
      if (previous) basket[id] = previous;
      else delete basket[id];
      return;
    }
    renderItems();
    renderBasket();
    const target = basketList.querySelector<HTMLElement>(`[data-basket-item="${id}"] .first-food-picture`);
    if (dir === '+' && start && target && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const end = target.getBoundingClientRect();
      const x = start.left + start.width / 2 - end.left - end.width / 2;
      const y = start.top + start.height / 2 - end.top - end.height / 2;
      target.animate([{ transform: `translate(${x}px,${y}px) scale(.8)` },
        { transform: `translate(${x * .45}px,${y * .45 - 18}px)` }, { transform: 'none' }],
      { duration: 380, easing: 'ease-out' });
    }
    itemGrid.querySelector<HTMLButtonElement>(`[data-id="${id}"][data-dir="${dir}"]:not(:disabled)`)?.focus();
    announce(`Updated ${esc(id)} to ${next === 0 ? 'removed' : next}`);
  }

  itemGrid.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLElement>('.market-qty-btn');
    if (!btn) return;
    const id = btn.dataset.id!;
    const dir = (btn.dataset.dir === '+' ? '+' : '-') as '+' | '-';
    onQtyChange(id, dir);
  });

  listenBtn.addEventListener('click', () => {
    speak(scenario.orderText, { onError: () => announce('Audio unavailable. The Dutch order is written above.') });
  });

  function save(): boolean {
    try {
      localStorage.setItem(key, JSON.stringify({ basket, completed }));
      return true;
    } catch {
      announce('This basket could not be saved on the device.');
      return false;
    }
  }

  function renderResult(): void {
    if (!completed) return;
    resultEl.textContent = 'Order complete.';
    const receipt = container.querySelector<HTMLElement>('#market-receipt')!;
    receipt.textContent = `Receipt total: ${formatEUR(evaluateBasket(basket, scenario).totalCents)}.`;
    receipt.hidden = false;
    const back = container.querySelector('#market-back');
    if (back) back.textContent = 'Try a new situation';
    resultEl.style.display = 'block';
    confirmBtn.disabled = true;
  }

  confirmBtn.addEventListener('click', () => {
    const res = evaluateBasket(basket, scenario);
    feedbackEl.innerHTML = res.ok
      ? `<div class="feedback ok"><strong>Correct.</strong> ${res.msg} Total ${formatEUR(res.totalCents)}.</div>`
      : `<div class="feedback miss"><strong>Check your basket.</strong> ${esc(res.discrepancies.join(' '))}</div>`;
    feedbackEl.style.display = 'block';
    if (res.ok) {
      completed = true;
      if (!save()) { completed = false; return; }
      renderItems();
      renderResult();
      announce('Order complete.');
    }
  });

  document.getElementById('market-back')?.addEventListener('click', () =>
    onComplete({ gameId: 'market-basket', score: completed ? scenario.required.length : 0, completed })
  );

  renderItems();
  renderBasket();
  renderResult();
}
