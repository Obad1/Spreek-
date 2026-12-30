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
import { playClip } from '../media/audio';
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

  let basket: Record<string, number> = {};
  (state.boardSlots as any).basket = basket;

  container.innerHTML = `
    <section class="market-game" role="region" aria-label="Market Basket">
      <header class="market-header">
        <h2>Market Basket</h2>
        <p class="market-objective">${esc(scenario.orderText)}</p>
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
      renderItemCard(req.dutch, req.id, req.priceCents, true);
    }
    for (const d of scenario.distractors) {
      if (shown.has(d.id)) continue;
      shown.add(d.id);
      renderItemCard(d.dutch, d.id, d.priceCents, false);
    }
  }

  function renderItemCard(dutch: string, id: string, priceCents: number, required: boolean): void {
    const qty = basket[id] || 0;
    const card = document.createElement('div');
    card.className = 'market-item-card';
    card.innerHTML = `
      <div class="market-item-placeholder" aria-label="Image of ${esc(dutch)}"></div>
      <div class="market-item-info">
        <div class="market-item-name">${esc(dutch)}</div>
        <div class="market-item-price">${formatEUR(priceCents)}</div>
        ${required ? '<span class="market-item-required">Ordered</span>' : ''}
      </div>
      <div class="market-item-controls">
        <button class="market-qty-btn" type="button" data-id="${id}" data-dir="-">−</button>
        <span class="market-qty" data-id="${id}">${qty}</span>
        <button class="market-qty-btn" type="button" data-id="${id}" data-dir="+">+</button>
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
          return `<div class="market-basket-entry"><span>${esc(name)} × ${q}</span></div>`;
        })
        .join('');
    }
    const { totalCents } = evaluateBasket(basket, scenario);
    totalEl.textContent = formatEUR(totalCents);

    const res = evaluateBasket(basket, scenario);
    confirmBtn.disabled = !res.ok;
    confirmBtn.title = res.ok ? '' : 'Fix the basket before confirming.';
  }

  function onQtyChange(id: string, dir: '+' | '-'): void {
    const next = (basket[id] || 0) + (dir === '+' ? 1 : -1);
    if (next < 0) return;
    basket[id] = next;
    if (next === 0) delete basket[id];
    renderItems();
    renderBasket();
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
    const cancelled = playClip(scenario.audioId);
    // If no bundled clip exists yet, reading fallback: order text already visible.
    if (!cancelled.ok) {
      announce('Audio not available. Reading the order: ' + scenario.orderText);
    }
  });

  confirmBtn.addEventListener('click', () => {
    const res = evaluateBasket(basket, scenario);
    feedbackEl.innerHTML = res.ok
      ? `<div class="feedback ok"><strong>Correct.</strong> ${res.msg} Total ${formatEUR(res.totalCents)}.</div>`
      : `<div class="feedback miss"><strong>Check your basket.</strong> ${res.discrepancies.join(' ')}</div>`;
    feedbackEl.style.display = 'block';
    if (res.ok) {
      confirmBtn.disabled = true;
      resultEl.innerHTML = `<h3>Order complete</h3><p>You bought: ${scenario.required.map((r) => r.dutch + ' × ' + r.qty).join(', ')}. Total ${formatEUR(res.totalCents)}.</p>`;
      resultEl.style.display = 'block';
      announce('Order complete.');
    }
  });

  document.getElementById('market-back')?.addEventListener('click', () =>
    onComplete({ gameId: 'market-basket', score: 0, completed: false })
  );

  renderItems();
  renderBasket();
}
