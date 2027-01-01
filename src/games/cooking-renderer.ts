import { roundProgress } from './round-progress';
// src/games/cooking-renderer.ts — Game 07 Cooking Challenge renderer
// §5.7: kitchen simulation with commands, verbs, sequence, real animation

import { GameState } from './engine';
import {
  COOKING_MANIFEST,
  COOKING_RECIPES,
  CookingRecipe,
  CookingStep,
  createCookingState,
  evaluateCookingAction,
  getCurrentStep,
  getRemainingSteps,
} from './cooking';
import { esc } from '../types';
import { speak } from '../media/audio';
import { announce } from '../accessibility/a11y';

export function renderCookingGame(container: HTMLElement, state: GameState, onComplete: (result: any) => void): void {
  const slots = state.boardSlots as any;
  const progress = roundProgress(`cooking:${slots.recipe.recipeId}`, slots, ['currentStepIndex', 'completedSteps', 'potContents', 'bowlContents']);
  let recipe: CookingRecipe = slots.recipe;
  let currentStepIndex: number = slots.currentStepIndex ?? 0;
  let selectedIngredient: string | null = slots.selectedIngredient ?? null;
  let selectedQty: number = slots.selectedQty ?? 0;
  let completedSteps: string[] = slots.completedSteps ?? [];

  const step = getCurrentStep(state);

  container.innerHTML = `
    <div class="cooking-game" role="region" aria-label="Cooking Challenge">
      <div class="cooking-header">
        <h2>Cooking Challenge</h2>
        <div class="cooking-step-info">
          <span id="cook-step-nr">${Math.min(currentStepIndex + 1, recipe.steps.length)}</span> / <span id="cook-step-total">${recipe.steps.length}</span>
        </div>
      </div>

      <div class="cooking-scene" id="cooking-scene">
        <div class="cooking-chef" aria-hidden="true">
          <div class="chef-speech-bubble" id="chef-speech" aria-live="polite"></div>
        </div>
        <div class="cooking-worktop" id="cooking-worktop">
          <div class="cooking-pantry" id="cooking-pantry"></div>
          <div class="cooking-board" id="cooking-board">
            <div class="cooking-item-slot" id="cooking-item-slot" aria-label="Selected ingredient"></div>
          </div>
          <div class="cooking-pot" id="cooking-pot" aria-label="${recipe.recipeId === 'recipe-soup' ? 'Cooking pot' : 'Salad bowl'}"><div class="cook-vessel ${recipe.recipeId === 'recipe-soup' ? 'cook-vessel-pot' : 'cook-vessel-bowl'}" aria-hidden="true">
            <i></i><i></i><i></i>
          </div><p id="cook-contents" role="status"></p></div>
        </div>
      </div>

      <div class="cooking-instructions" id="cooking-instructions">
        <h3 id="cook-instruction-title">Chef instruction</h3>
        <p id="cook-instruction-text" lang="nl"></p>
        <button class="btn btn-outline" id="cook-replay-audio">Replay</button>
      </div>

      <div class="cooking-controls" id="cooking-controls">
        <div class="cooking-ingredient-picker" id="cooking-ingredient-picker"></div>
        <div class="cooking-qty-picker" id="cooking-qty-picker"></div>
        <div class="cooking-action-picker" id="cooking-action-picker">
          <button class="btn btn-outline cook-action" data-action="pakken">Pakken</button>
          <button class="btn btn-outline cook-action" data-action="snijden">Snijden</button>
          <button class="btn btn-outline cook-action" data-action="toevoegen">Toevoegen</button>
          <button class="btn btn-outline cook-action" data-action="roeren">Roeren</button>
          <button class="btn btn-outline cook-action" data-action="serveren">Serveren</button>
        </div>
        <button class="btn btn-primary" id="cook-confirm" disabled>Confirm</button>
        <button class="btn btn-outline" id="cook-hint">Hint</button>
      </div>

      <div id="cooking-feedback" class="feedback" aria-live="polite"></div>

      <div class="cooking-result" id="cooking-result" style="display:none">
        <h2>Dish served!</h2>
        <p id="cook-result-text"></p>
        <button class="btn btn-primary" id="cook-play-again">Play again</button>
        <button class="btn btn-outline" id="cook-back-to-games">Try a new situation</button>
      </div>
    </div>
  `;

  const speechBubble = document.getElementById('chef-speech') as HTMLElement | null;
  const instructionText = document.getElementById('cook-instruction-text') as HTMLElement | null;
  const ingredientPicker = document.getElementById('cooking-ingredient-picker') as HTMLElement | null;
  const qtyPicker = document.getElementById('cooking-qty-picker') as HTMLElement | null;
  const actionPicker = document.getElementById('cooking-action-picker') as HTMLElement | null;
  const confirmBtn = document.getElementById('cook-confirm') as HTMLButtonElement | null;
  const hintBtn = document.getElementById('cook-hint') as HTMLButtonElement | null;
  const feedbackEl = document.getElementById('cooking-feedback')!;
  const resultDiv = document.getElementById('cooking-result') as HTMLElement | null;
  const resultText = document.getElementById('cook-result-text') as HTMLElement | null;
  const itemSlot = document.getElementById('cooking-item-slot') as HTMLElement | null;
  const stepNr = document.getElementById('cook-step-nr') as HTMLElement | null;
  const replayBtn = document.getElementById('cook-replay-audio') as HTMLButtonElement | null;

  const ingredientActions: Record<string, string> = {
    tomato: 'tomaten',
    onion: 'uien',
    carrot: 'wortelen',
    water: 'water',
    lettuce: 'sla',
  };

  const actionLabels: Record<string, string> = {
    pakken: 'pakken (take)',
    snijden: 'snijden (cut)',
    toevoegen: 'toevoegen (add)',
    roeren: 'roeren (stir)',
    serveren: 'serveren (serve)',
  };

  let selectedAction: string | null = null;

  function renderStep(): void {
    const current = getCurrentStep(state);
    if (!current) {
      showResult();
      return;
    }

    if (stepNr) stepNr.textContent = String(currentStepIndex + 1);

    const ingredientText = ingredientActions[current.target] || current.target;
    const qtyText = current.qty > 0 ? `${current.qty} ` : '';
    const instruction = `${current.action} ${qtyText}${ingredientText}`;

    if (instructionText) instructionText.textContent = instruction;
    if (speechBubble) speechBubble.textContent = instruction;

    // Speak the instruction
    speak(instruction, { lang: 'nl-NL', speed: 0.9, onEnd: () => {
      announce('Chef instruction finished.');
    } });

    // Render ingredient picker
    if (ingredientPicker) {
      ingredientPicker.innerHTML = '<strong>Ingredient:</strong>';
      for (const ing of recipe.ingredients) {
        const label = ingredientActions[ing.itemId] || ing.itemId;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `btn btn-outline cook-ing ${selectedIngredient === ing.itemId ? 'selected' : ''}`;
        btn.textContent = `${label}`;
        btn.addEventListener('click', () => {
          selectedIngredient = ing.itemId;
          selectedQty = ing.qty;
          updateSelectionUI();
        });
        ingredientPicker.appendChild(btn);
      }
    }

    // Render qty picker
    if (qtyPicker) {
      qtyPicker.innerHTML = '<strong>Aantal:</strong>';
      const qtyOptions = [1, 2, 3];
      for (const q of qtyOptions) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `btn btn-outline cook-qty ${selectedQty === q ? 'selected' : ''}`;
        btn.textContent = String(q);
        btn.addEventListener('click', () => {
          selectedQty = q;
          updateSelectionUI();
        });
        qtyPicker.appendChild(btn);
      }
    }

    // Render action picker
    if (actionPicker) {
      actionPicker.innerHTML = '';
      for (const [action, label] of Object.entries(actionLabels)) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `btn btn-outline cook-action ${selectedAction === action ? 'selected' : ''}`;
        btn.dataset.action = action;
        btn.textContent = label;
        btn.addEventListener('click', () => {
          selectedAction = action;
          updateSelectionUI();
        });
        actionPicker.appendChild(btn);
      }
    }

    updateConfirmState();
  }

  function updateSelectionUI(): void {
    // Highlight selected ingredient
    document.querySelectorAll('.cook-ing').forEach((el) => {
      el.classList.toggle('selected', el.textContent === (selectedIngredient ? ingredientActions[selectedIngredient] : ''));
    });
    document.querySelectorAll('.cook-qty').forEach((el) => {
      el.classList.toggle('selected', el.textContent === String(selectedQty));
    });
    document.querySelectorAll('.cook-action').forEach((el) => {
      const elem = el as HTMLElement;
      elem.classList.toggle('selected', elem.dataset.action === selectedAction);
    });
    if (itemSlot) {
      itemSlot.textContent = selectedIngredient ? `${ingredientActions[selectedIngredient] || selectedIngredient} × ${selectedQty}` : '—';
    }
    updateConfirmState();
  }

  function updateConfirmState(): void {
    if (!confirmBtn || !step) return;
    const ready = !!selectedIngredient && !!selectedAction && selectedQty > 0;
    confirmBtn.disabled = !ready;
  }

  function showFeedback(msg: string, kind: 'ok' | 'miss'): void {
    feedbackEl.innerHTML = `
      <div class="feedback ${kind}">
        <span class="feedback-tag">${kind === 'ok' ? 'Correct' : 'Not yet'}</span>
        <p>${esc(msg)}</p>
      </div>
    `;
    feedbackEl.className = 'feedback ' + kind;
    feedbackEl.style.display = 'block';
    announce(msg);
  }

  function hideFeedback(): void {
    feedbackEl.style.display = 'none';
    feedbackEl.innerHTML = '';
  }

  function renderContents(): void {
    const contents = recipe.recipeId === 'recipe-soup' ? slots.potContents : slots.bowlContents;
    const list = Object.entries(contents ?? {}).map(([item, count]) => `${count} × ${ingredientActions[item] ?? item}`);
    const label = container.querySelector('#cook-contents');
    if (label) label.textContent = list.length ? list.join(', ') : 'Empty';
    const vessel = container.querySelector<HTMLElement>('.cook-vessel');
    vessel?.classList.toggle('has-ingredients', list.length > 0);
    const stirred = recipe.steps.some(step => step.action === 'roeren' && slots.completedSteps.includes(step.id));
    vessel?.classList.toggle('is-stirred', stirred);
  }

  function showResult(): void {
    if (resultDiv) resultDiv.style.display = 'block';
    if (resultText) resultText.textContent = `Je hebt ${recipe.title} geserveerd. Alle stappen zijn afgerond.`;
    announce(`Dish served. ${recipe.title} complete.`);
  }

  confirmBtn?.addEventListener('click', () => {
    if (!step || !selectedIngredient || !selectedAction || confirmBtn?.disabled) return;

    hideFeedback();
    confirmBtn.disabled = true;

    const result = evaluateCookingAction(state, selectedAction, selectedIngredient, selectedQty);

    if (result.ok) {
      progress.save();
      renderContents();
      showFeedback(result.msg, 'ok');
      completedSteps = (state.boardSlots as any).completedSteps;
      currentStepIndex = (state.boardSlots as any).currentStepIndex;

      if (currentStepIndex >= recipe.steps.length) {
        setTimeout(() => {
          if (!confirmBtn?.isConnected) return;
          showResult();
        }, 1500);
      } else {
        setTimeout(() => {
          if (!confirmBtn?.isConnected) return;
          hideFeedback();
          confirmBtn.disabled = false;
          selectedIngredient = null;
          selectedQty = 0;
          selectedAction = null;
          renderStep();
        }, 1500);
      }
    } else {
      showFeedback(result.msg, 'miss');
      confirmBtn.disabled = false;
    }
  });

  hintBtn?.addEventListener('click', () => {
    if (!step) return;
    const ingredientText = ingredientActions[step.target] || step.target;
    const qtyText = step.qty > 0 ? ` ${step.qty}` : '';
    showFeedback(`Hint: ${step.action}${qtyText} ${ingredientText}.`, 'miss');
  });

  replayBtn?.addEventListener('click', () => {
    if (!step) return;
    const ingredientText = ingredientActions[step.target] || step.target;
    const qtyText = step.qty > 0 ? `${step.qty} ` : '';
    speak(`${step.action} ${qtyText}${ingredientText}`, { lang: 'nl-NL', speed: 0.9 });
  });

  document.getElementById('cook-play-again')?.addEventListener('click', () => {
    progress.reset();
    const newState = createCookingState(recipe.recipeId);
    renderCookingGame(container, newState, onComplete);
  });
  document.getElementById('cook-back-to-games')?.addEventListener('click', () => {
    onComplete({ gameId: 'cooking', score: completedSteps.length, completed: currentStepIndex >= recipe.steps.length });
  });

  renderContents();
  if (currentStepIndex >= recipe.steps.length) showResult();
  else renderStep();
}
