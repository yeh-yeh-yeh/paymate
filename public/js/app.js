/**
 * Paymate 프론트엔드 앱
 */

(function () {
  'use strict';

  // ===== State =====
  let currentView = 'home';
  let todos = [];
  let budget = null;

  // ===== DOM 유틸 =====
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  function formatWon(amount) {
    return amount.toLocaleString('ko-KR') + '원';
  }

  // ===== API 호출 =====
  async function api(method, path, body) {
    const opts = {
      method,
      headers: { 'Content-Type': 'application/json' },
    };
    if (body) opts.body = JSON.stringify(body);
    const res = await fetch('/api' + path, opts);
    return res.json();
  }

  // ===== 네비게이션 =====
  function initNav() {
    $$('.nav-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const view = btn.dataset.view;
        switchView(view);
      });
    });
  }

  function switchView(view) {
    currentView = view;
    $$('.view').forEach((v) => v.classList.remove('active'));
    $(`#view-${view}`).classList.add('active');
    $$('.nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === view);
    });

    if (view === 'home') loadHome();
    if (view === 'coach') initCoach();
    if (view === 'report') loadReport();
  }

  // ===== 홈 화면 =====
  async function loadHome() {
    const [budgetRes, todosRes] = await Promise.all([
      api('GET', '/budget'),
      api('GET', '/todos'),
    ]);

    budget = budgetRes.data;
    todos = todosRes.data;

    renderBudget();
    renderTodos();
  }

  function renderBudget() {
    if (!budget) return;

    const remaining = budget.freeBudget - budget.spent;
    const usageRate = budget.freeBudget > 0
      ? Math.round((budget.spent / budget.freeBudget) * 100) : 0;
    const projectedRate = budget.freeBudget > 0
      ? Math.min(100, Math.round(((budget.spent + budget.pendingTodos) / budget.freeBudget) * 100)) : 0;

    $('#remaining-budget').textContent = formatWon(remaining);
    $('#budget-sub-text').textContent =
      `예정 포함 시 ${formatWon(Math.max(0, remaining - budget.pendingTodos))} 남음`;

    $('#budget-bar-spent').style.width = usageRate + '%';
    $('#budget-bar-projected').style.width = projectedRate + '%';
    $('#usage-label').textContent = `사용 ${usageRate}%`;
    $('#projected-label').textContent = `예상 포함 ${projectedRate}%`;

    $('#spent-amount').textContent = formatWon(budget.spent);
    $('#pending-amount').textContent = formatWon(budget.pendingTodos);
  }

  function renderTodos() {
    const list = $('#todo-list');
    list.innerHTML = todos
      .map(
        (t) => `
      <li class="todo-item ${t.completed ? 'completed' : ''}" data-id="${t.id}">
        <div class="todo-checkbox ${t.completed ? 'checked' : ''}" data-action="toggle" data-id="${t.id}"></div>
        <div class="todo-info">
          <div class="todo-name">${escapeHtml(t.name)}</div>
          <div class="todo-amount">${formatWon(t.amount)}</div>
        </div>
        <button class="todo-delete" data-action="delete" data-id="${t.id}" aria-label="삭제">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="3 6 5 6 21 6"/>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
          </svg>
        </button>
      </li>
    `
      )
      .join('');

    // 이벤트 위임
    list.onclick = async (e) => {
      const target = e.target.closest('[data-action]');
      if (!target) return;

      const id = target.dataset.id;
      const action = target.dataset.action;

      if (action === 'toggle') {
        await api('PATCH', `/todos/${id}/toggle`);
        await loadHome();
      } else if (action === 'delete') {
        await api('DELETE', `/todos/${id}`);
        await loadHome();
      }
    };
  }

  // To-Do 추가 모달
  function initAddTodo() {
    const modal = $('#add-modal');
    const form = $('#add-todo-form');

    $('#add-todo-btn').addEventListener('click', () => {
      modal.hidden = false;
    });

    $('#cancel-modal').addEventListener('click', () => {
      modal.hidden = true;
      form.reset();
    });

    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.hidden = true;
        form.reset();
      }
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = $('#todo-name').value.trim();
      const amount = parseInt($('#todo-amount').value, 10);
      const category = $('#todo-category').value;

      if (!name || !amount) return;

      await api('POST', '/todos', { name, amount, category });
      modal.hidden = true;
      form.reset();
      await loadHome();
    });
  }

  // ===== AI 코치 화면 =====
  let coachInitialized = false;

  function initCoach() {
    if (coachInitialized) return;
    coachInitialized = true;

    const input = $('#chat-input');
    const sendBtn = $('#send-btn');
    const messages = $('#chat-messages');

    // 초기 예시 메시지
    addUserBubble('맥북 프로 M4 280만원 살까요?');
    analyzeItem('맥북 프로 M4', 2800000);

    function send() {
      const text = input.value.trim();
      if (!text) return;
      input.value = '';

      addUserBubble(text);

      // 간단한 파싱: "상품명 금액" 형태 감지
      const match = text.match(/(.+?)\s+(\d[\d,]*)만?\s*원?/);
      if (match) {
        const itemName = match[1].trim();
        let price = parseInt(match[2].replace(/,/g, ''), 10);
        if (text.includes('만')) price *= 10000;
        if (price < 1000) price *= 10000; // "280만원" → 2800000
        analyzeItem(itemName, price);
      } else {
        addAssistantBubble('품목명과 가격을 함께 알려주세요!\n예: "에어팟 프로 35만원"');
      }
    }

    sendBtn.addEventListener('click', send);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') send();
    });
  }

  function addUserBubble(text) {
    const messages = $('#chat-messages');
    const div = document.createElement('div');
    div.className = 'chat-bubble user';
    div.textContent = text;
    messages.appendChild(div);
    scrollChat();
  }

  function addAssistantBubble(text) {
    const messages = $('#chat-messages');
    const div = document.createElement('div');
    div.className = 'chat-bubble assistant';
    div.textContent = text;
    messages.appendChild(div);
    scrollChat();
  }

  async function analyzeItem(itemName, itemPrice) {
    const res = await api('POST', '/coach/analyze', { itemName, itemPrice });
    if (!res.success) return;

    const a = res.data;
    const messages = $('#chat-messages');

    const card = document.createElement('div');
    card.className = 'analysis-card';
    card.innerHTML = `
      <div class="analysis-card-header">
        <div>
          <div class="analysis-item-name">${escapeHtml(a.itemName)}</div>
          <div class="analysis-item-price">${formatWon(a.itemPrice)}</div>
        </div>
        <span class="analysis-badge ${a.budgetStatus}">${a.budgetStatus === 'over' ? '예산 초과' : '예산 이내'}</span>
      </div>
      <div class="analysis-details">
        <div class="analysis-detail-item">
          <div class="analysis-detail-icon" style="background:#FEE2E2">💰</div>
          <div>
            <span class="label">예산 초과</span>
            <span class="value danger">${escapeHtml(a.budgetImpact)}</span>
          </div>
        </div>
        <div class="analysis-detail-item">
          <div class="analysis-detail-icon" style="background:#FEF3C7">🎯</div>
          <div>
            <span class="label">목표 영향</span>
            <span class="value">${escapeHtml(a.goalImpact)}</span>
          </div>
        </div>
        <div class="analysis-detail-item">
          <div class="analysis-detail-icon" style="background:#D1FAE5">💡</div>
          <div>
            <span class="label">절약 팁</span>
            <span class="value">${escapeHtml(a.tip)}</span>
          </div>
        </div>
        <div class="analysis-detail-item">
          <div class="analysis-detail-icon" style="background:#DBEAFE">🏦</div>
          <div>
            <span class="label">대안 제안</span>
            <span class="value">${escapeHtml(a.alternative)}</span>
          </div>
        </div>
      </div>
      <div class="analysis-actions">
        <button class="btn btn-skip" onclick="this.closest('.analysis-card').style.opacity='0.5'">그냥 살래요</button>
        <button class="btn btn-wishlist" onclick="addToWishlist('${escapeHtml(a.itemName)}', ${a.itemPrice})">위시리스트에 담기 ✓</button>
      </div>
    `;
    messages.appendChild(card);
    scrollChat();
  }

  // 위시리스트에 담기 (To-Do에 추가)
  window.addToWishlist = async function (name, amount) {
    await api('POST', '/todos', { name, amount, category: '기타' });
    addAssistantBubble(`✅ "${name}"을(를) 소비 To-Do에 추가했어요!`);
  };

  function scrollChat() {
    const container = $('#chat-container');
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }

  // ===== 리포트 화면 =====
  async function loadReport() {
    const res = await api('GET', '/report');
    if (!res.success) return;

    const report = res.data;

    $('#report-period').textContent = report.month;
    renderCategories(report.categoryBreakdown);
    renderGoals(report.goals);
    renderChallenges(report.challenges);
  }

  function renderCategories(categories) {
    const list = $('#category-list');
    if (categories.length === 0) {
      list.innerHTML = '<p style="color:var(--gray-400);font-size:0.875rem">아직 지출 데이터가 없습니다.</p>';
      return;
    }
    list.innerHTML = categories
      .map(
        (c) => `
      <div class="category-item">
        <div class="category-dot" style="background:${c.color}"></div>
        <span class="category-name">${c.category}</span>
        <span class="category-percent">${c.percentage}%</span>
        <span class="category-amount">${formatWon(c.amount)}</span>
      </div>
    `
      )
      .join('');
  }

  function renderGoals(goals) {
    const list = $('#goals-list');
    list.innerHTML = goals
      .map(
        (g) => `
      <div class="goal-item">
        <div class="goal-top">
          <span class="goal-name">${g.goal.icon} ${escapeHtml(g.goal.name)}</span>
          <span class="goal-percent">${g.progressPercent}%</span>
        </div>
        <div class="goal-bar">
          <div class="goal-bar-fill" style="width:${g.progressPercent}%"></div>
        </div>
        <div class="goal-detail">
          <span>${formatWon(g.goal.currentAmount)} / ${formatWon(g.goal.targetAmount)}</span>
          <span>약 ${g.estimatedMonths}개월 후 달성</span>
        </div>
      </div>
    `
      )
      .join('');
  }

  function renderChallenges(challenges) {
    const list = $('#challenges-list');
    list.innerHTML = challenges
      .map(
        (c) => {
          const pct = Math.min(100, Math.round((c.progress / c.target) * 100));
          return `
        <div class="challenge-item">
          <div class="challenge-title">${escapeHtml(c.title)}</div>
          <div class="challenge-bar">
            <div class="challenge-bar-fill" style="width:${pct}%"></div>
          </div>
          <div class="challenge-detail">${c.progress.toLocaleString()}${c.unit} / ${c.target.toLocaleString()}${c.unit}</div>
        </div>
      `;
        }
      )
      .join('');
  }

  // ===== 유틸 =====
  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // ===== 초기화 =====
  document.addEventListener('DOMContentLoaded', () => {
    initNav();
    initAddTodo();
    loadHome();
  });
})();
