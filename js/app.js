/**
 * FLOW - Personal Finance Management (PFM)
 * Application Controller & Interactive Logic
 * Fully User-Driven / Blank-Slate Initialization
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize State
  let state = loadState();
  let activeView = 'landing';
  let charts = {};

  // Currency Helper: Indian Number Format (₹)
  function formatINR(amount, includeDecimals = true) {
    const symbol = (state.user && state.user.currencySymbol) || '₹';
    const opts = includeDecimals ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : { maximumFractionDigits: 0 };
    return `${symbol}${Number(amount || 0).toLocaleString('en-IN', opts)}`;
  }

  // 2. DOM Elements
  const headerNetWorthVal = document.getElementById('header-net-worth');
  const userProfileName = document.getElementById('user-profile-name');
  const userAvatarImg = document.getElementById('user-avatar-img');
  const dashWelcomeName = document.getElementById('dash-welcome-name');
  const logoutBtn = document.getElementById('header-logout-btn');
  const headerAddTxBtn = document.getElementById('header-add-tx-btn');
  
  // Navigation Taskbar & View Container
  const taskbar = document.getElementById('ios-bottom-taskbar');
  const navItems = document.querySelectorAll('.nav-item');
  const viewSections = document.querySelectorAll('.view-section');

  // 3. Auth & Session Management
  function getActiveUserSession() {
    const activeUserJSON = localStorage.getItem('FLOW_ACTIVE_USER');
    if (activeUserJSON) {
      try {
        return JSON.parse(activeUserJSON);
      } catch (e) {
        console.error('Failed to parse user session:', e);
      }
    }
    return null;
  }

  function setActiveUserSession(userObj) {
    localStorage.setItem('FLOW_ACTIVE_USER', JSON.stringify(userObj));
    const usersDB = JSON.parse(localStorage.getItem('FLOW_USERS_DB') || '{}');
    usersDB[userObj.email.toLowerCase()] = userObj;
    localStorage.setItem('FLOW_USERS_DB', JSON.stringify(usersDB));
  }

  function loadState() {
    const activeUser = getActiveUserSession();
    const storageKey = activeUser ? `FLOW_APP_STATE_${activeUser.email.toLowerCase()}` : 'FLOW_APP_STATE_GUEST';
    const savedState = localStorage.getItem(storageKey);
    
    let baseData;
    if (savedState) {
      try {
        baseData = JSON.parse(savedState);
      } catch (e) {
        console.error('Failed to parse saved state:', e);
        baseData = JSON.parse(JSON.stringify(BLANK_USER_TEMPLATE));
      }
    } else {
      // Default to Blank Slate for new sessions
      baseData = JSON.parse(JSON.stringify(BLANK_USER_TEMPLATE));
    }

    if (activeUser) {
      baseData.user = {
        ...baseData.user,
        ...activeUser
      };
    }

    return baseData;
  }

  function saveState() {
    const activeUser = getActiveUserSession();
    const storageKey = activeUser ? `FLOW_APP_STATE_${activeUser.email.toLowerCase()}` : 'FLOW_APP_STATE_GUEST';
    localStorage.setItem(storageKey, JSON.stringify(state));
    
    if (state.user && state.user.email) {
      setActiveUserSession(state.user);
    }
    updateGlobalHeader();
    checkWarningAlerts();
  }

  // 4. Calculate Net Worth & Metrics
  function calculateMetrics() {
    const accounts = state.accounts || [];
    const totalAssets = accounts
      .filter(acc => acc.balance > 0)
      .reduce((sum, acc) => sum + acc.balance, 0);

    const totalLiabilities = Math.abs(
      accounts
        .filter(acc => acc.balance < 0)
        .reduce((sum, acc) => sum + acc.balance, 0)
    );

    const netWorth = totalAssets - totalLiabilities;
    const totalAllocated = state.categories.reduce((sum, cat) => sum + cat.allocated, 0);
    const totalSpent = state.categories.reduce((sum, cat) => sum + cat.spent, 0);

    return {
      netWorth,
      totalAssets,
      totalLiabilities,
      totalAllocated,
      totalSpent
    };
  }

  function updateGlobalHeader() {
    const metrics = calculateMetrics();
    const activeUser = getActiveUserSession();

    if (headerNetWorthVal) {
      headerNetWorthVal.textContent = formatINR(metrics.netWorth);
    }
    
    if (userProfileName) {
      userProfileName.textContent = activeUser ? activeUser.name : (state.user.name || "Guest User");
    }
    
    if (dashWelcomeName) {
      dashWelcomeName.textContent = activeUser ? activeUser.name.split(' ')[0] : (state.user.name.split(' ')[0] || "User");
    }

    if (userAvatarImg) {
      if (activeUser && activeUser.avatar) {
        userAvatarImg.src = activeUser.avatar;
      } else {
        userAvatarImg.src = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80";
      }
    }

    if (logoutBtn) {
      logoutBtn.style.display = activeUser ? 'inline-flex' : 'none';
    }

    if (headerAddTxBtn) {
      headerAddTxBtn.style.display = (activeUser && activeView !== 'landing' && activeView !== 'auth') ? 'inline-flex' : 'none';
    }
  }

  // 5. Auth Handlers
  window.toggleAuthTab = function(mode) {
    const loginForm = document.getElementById('form-login');
    const signupForm = document.getElementById('form-signup');
    const loginTabBtn = document.getElementById('tab-btn-login');
    const signupTabBtn = document.getElementById('tab-btn-signup');
    const authTitle = document.getElementById('auth-title');
    const authSubtitle = document.getElementById('auth-subtitle');

    if (mode === 'signup') {
      loginForm.classList.add('hidden');
      signupForm.classList.remove('hidden');
      signupTabBtn.className = 'btn btn-sm btn-primary';
      loginTabBtn.className = 'btn btn-sm btn-outline';
      loginTabBtn.style.border = 'none';
      authTitle.textContent = 'Create Blank Slate Account';
      authSubtitle.textContent = 'Register your user account to build a personalized finance plan';
    } else {
      signupForm.classList.add('hidden');
      loginForm.classList.remove('hidden');
      loginTabBtn.className = 'btn btn-sm btn-primary';
      signupTabBtn.className = 'btn btn-sm btn-outline';
      signupTabBtn.style.border = 'none';
      authTitle.textContent = 'Welcome to Flow';
      authSubtitle.textContent = 'Sign in or create a new user-driven finance account';
    }
  };

  window.handleLoginSubmit = function(e) {
    e.preventDefault();
    const emailInput = document.getElementById('login-email').value.trim();
    const passInput = document.getElementById('login-password').value.trim();

    if (!emailInput || !passInput) {
      showToast('Please enter your email and password');
      return;
    }

    const usersDB = JSON.parse(localStorage.getItem('FLOW_USERS_DB') || '{}');
    const existingUser = usersDB[emailInput.toLowerCase()];

    let userObj;
    if (existingUser) {
      userObj = existingUser;
    } else {
      const derivedName = emailInput.split('@')[0].replace('.', ' ').replace(/\b\w/g, l => l.toUpperCase());
      userObj = {
        name: derivedName,
        email: emailInput,
        monthlyIncome: 150000,
        currency: "INR",
        currencySymbol: "₹",
        joinedDate: "August 2026",
        avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(derivedName)}`
      };
    }

    setActiveUserSession(userObj);
    state = loadState();
    state.user = { ...state.user, ...userObj };
    saveState();

    switchView('dashboard');
    showToast(`Welcome back, ${userObj.name}!`);
  };

  window.handleSignupSubmit = function(e) {
    e.preventDefault();
    const nameInput = document.getElementById('signup-name').value.trim();
    const emailInput = document.getElementById('signup-email').value.trim();
    const incomeInput = parseFloat(document.getElementById('signup-income').value) || 150000;
    const passInput = document.getElementById('signup-password').value.trim();

    if (!nameInput || !emailInput || !passInput) {
      showToast('Please fill in all required registration fields');
      return;
    }

    const newUser = {
      name: nameInput,
      email: emailInput,
      monthlyIncome: incomeInput,
      currency: "INR",
      currencySymbol: "₹",
      joinedDate: "August 2026",
      avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(nameInput)}`
    };

    setActiveUserSession(newUser);
    // Initialize blank slate state for new user
    state = JSON.parse(JSON.stringify(BLANK_USER_TEMPLATE));
    state.user = { ...state.user, ...newUser };
    saveState();

    switchView('dashboard');
    showToast(`Welcome to Flow, ${nameInput}! Add your first account to begin.`);
  };

  window.handleDemoLogin = function() {
    const demoUser = DEMO_USER_DATA.user;
    setActiveUserSession(demoUser);
    state = JSON.parse(JSON.stringify(DEMO_USER_DATA));
    saveState();

    switchView('dashboard');
    showToast('Loaded Demo Mode with pre-filled sample accounts');
  };

  window.handleLogout = function() {
    localStorage.removeItem('FLOW_ACTIVE_USER');
    state = JSON.parse(JSON.stringify(BLANK_USER_TEMPLATE));
    updateGlobalHeader();
    switchView('auth');
    showToast('Signed out successfully.');
  };

  // 6. Modal Controllers
  window.openModal = function(id) {
    const modal = document.getElementById(id);
    if (modal) modal.classList.add('active');
  };

  window.closeModal = function(id) {
    const modal = document.getElementById(id);
    if (modal) modal.classList.remove('active');
  };

  window.openAddAccountModal = function() {
    if (state.accounts.length >= 7) {
      showToast('Maximum limit of 7 bank accounts reached!');
      return;
    }
    openModal('modal-add-account');
  };

  window.openAddTransactionModal = function() {
    if (state.accounts.length === 0) {
      showToast('Please add at least one Bank Account first before logging expenses!');
      openAddAccountModal();
      return;
    }

    // Populate bank accounts dropdown
    const accSelect = document.getElementById('tx-form-account');
    if (accSelect) {
      accSelect.innerHTML = state.accounts.map(acc => `
        <option value="${acc.id}">${acc.name} (${acc.institution}) - ${formatINR(acc.balance, false)}</option>
      `).join('');
    }

    // Default date to today
    document.getElementById('tx-form-date').value = new Date().toISOString().split('T')[0];
    openModal('modal-add-transaction');
  };

  window.openEditBudgetModal = function(catId) {
    const cat = state.categories.find(c => c.id === catId);
    if (!cat) return;

    document.getElementById('bud-form-cat-id').value = cat.id;
    document.getElementById('bud-form-name').value = cat.name;
    document.getElementById('bud-form-allocated').value = cat.allocated;
    document.getElementById('bud-form-priority').value = cat.priority;

    openModal('modal-edit-budget');
  };

  window.openEditTargetModal = function() {
    const target = state.savingsTarget;
    document.getElementById('target-form-title').value = target.name || 'Primary Savings Target';
    document.getElementById('target-form-amount').value = target.targetAmount || 500000;
    document.getElementById('target-form-current').value = target.currentAmount || 0;
    document.getElementById('target-form-monthly').value = target.monthlyContribution || 25000;

    openModal('modal-edit-target');
  };

  // 7. Interactive Form Handlers (Add Account, Add Transaction, Edit Budget, Edit Target)
  window.handleCreateAccountSubmit = function(e) {
    e.preventDefault();
    const name = document.getElementById('acc-form-name').value.trim();
    const institution = document.getElementById('acc-form-institution').value;
    const type = document.getElementById('acc-form-type').value;
    const balance = parseFloat(document.getElementById('acc-form-balance').value) || 0;
    const accNum = document.getElementById('acc-form-number').value.trim();
    const isPrimary = document.getElementById('acc-form-isprimary').checked;

    // Pick visual gradient & icon
    const colorMap = {
      checking: 'gradient-sage',
      savings: 'gradient-emerald',
      investment: 'gradient-forest',
      digital_wallet: 'gradient-dark',
      credit: 'gradient-amber',
      forex: 'gradient-teal',
      crypto: 'gradient-sage-dark'
    };

    const iconMap = {
      checking: 'fa-building-columns',
      savings: 'fa-vault',
      investment: 'fa-chart-line',
      digital_wallet: 'fa-wallet',
      credit: 'fa-credit-card',
      forex: 'fa-globe',
      crypto: 'fa-coins'
    };

    const newAcc = {
      id: `acc-${Date.now()}`,
      name,
      institution,
      type,
      balance,
      accountNumber: accNum.startsWith('•') ? accNum : `•••• ${accNum.slice(-4)}`,
      currency: "INR",
      isPrimary,
      color: colorMap[type] || 'gradient-sage',
      cardType: type.toUpperCase().replace('_', ' '),
      icon: iconMap[type] || 'fa-building-columns'
    };

    state.accounts.push(newAcc);
    saveState();
    closeModal('modal-add-account');
    
    // Refresh view
    if (activeView === 'dashboard') renderDashboard();
    if (activeView === 'accounts') renderAccountsView();

    showToast(`Added ${name} (${formatINR(balance, false)}) successfully!`);
  };

  window.handleCreateTransactionSubmit = function(e) {
    e.preventDefault();
    const title = document.getElementById('tx-form-title').value.trim();
    const amount = parseFloat(document.getElementById('tx-form-amount').value) || 0;
    const type = document.getElementById('tx-form-type').value;
    const categoryName = document.getElementById('tx-form-category').value;
    const accountId = document.getElementById('tx-form-account').value;
    const txDate = document.getElementById('tx-form-date').value;

    const acc = state.accounts.find(a => a.id === accountId);
    if (!acc) {
      showToast('Selected bank account not found!');
      return;
    }

    // Select category icon
    const catObj = state.categories.find(c => c.name === categoryName);
    const txIcon = catObj ? catObj.icon : (type === 'income' ? 'fa-money-bill-trend-up' : 'fa-receipt');

    // Update account balance & category spent
    if (type === 'expense') {
      acc.balance -= amount;
      if (catObj) catObj.spent += amount;
    } else if (type === 'income') {
      acc.balance += amount;
    } else if (type === 'transfer') {
      acc.balance -= amount;
      state.savingsTarget.currentAmount += amount;
    }

    const newTx = {
      id: `tx-${Date.now()}`,
      title,
      amount,
      type,
      category: categoryName,
      accountId: acc.id,
      accountName: acc.name,
      date: txDate,
      icon: txIcon,
      status: 'completed'
    };

    state.transactions.unshift(newTx);
    saveState();
    closeModal('modal-add-transaction');

    // Refresh active view
    switchView(activeView);
    showToast(`Logged ${type === 'income' ? 'income' : 'expense'} of ${formatINR(amount)}: ${title}`);
  };

  window.handleEditBudgetSubmit = function(e) {
    e.preventDefault();
    const catId = document.getElementById('bud-form-cat-id').value;
    const allocated = parseFloat(document.getElementById('bud-form-allocated').value) || 0;
    const priority = document.getElementById('bud-form-priority').value;

    const cat = state.categories.find(c => c.id === catId);
    if (cat) {
      cat.allocated = allocated;
      cat.priority = priority;
      saveState();
      closeModal('modal-edit-budget');
      renderBudgetView();
      showToast(`Updated ${cat.name} budget limit to ${formatINR(allocated, false)} (${priority} Priority)`);
    }
  };

  window.handleEditTargetSubmit = function(e) {
    e.preventDefault();
    const title = document.getElementById('target-form-title').value.trim();
    const amount = parseFloat(document.getElementById('target-form-amount').value) || 500000;
    const current = parseFloat(document.getElementById('target-form-current').value) || 0;
    const monthly = parseFloat(document.getElementById('target-form-monthly').value) || 25000;

    state.savingsTarget.name = title;
    state.savingsTarget.targetAmount = amount;
    state.savingsTarget.currentAmount = current;
    state.savingsTarget.monthlyContribution = monthly;

    saveState();
    closeModal('modal-edit-target');
    if (activeView === 'dashboard') renderDashboard();
    showToast('Updated Savings Goal Target!');
  };

  // 8. View Switcher & Routing
  window.switchView = function(viewId) {
    activeView = viewId;

    if (viewId === 'landing' || viewId === 'auth') {
      taskbar.classList.add('hidden');
    } else {
      taskbar.classList.remove('hidden');
    }

    viewSections.forEach(section => {
      section.classList.remove('active');
    });

    const targetSection = document.getElementById(`view-${viewId}`);
    if (targetSection) {
      targetSection.classList.add('active');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    navItems.forEach(item => {
      if (item.getAttribute('data-target') === viewId) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });

    if (viewId === 'dashboard') renderDashboard();
    if (viewId === 'accounts') renderAccountsView();
    if (viewId === 'budget') renderBudgetView();
    if (viewId === 'analytics') renderAnalyticsView();
    if (viewId === 'ai') renderAIView();
    if (viewId === 'settings') renderSettingsView();
  };

  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const target = item.getAttribute('data-target');
      switchView(target);
    });
  });

  // 9. Automatic Warning Alerts Engine
  function checkWarningAlerts() {
    const alertContainer = document.getElementById('dashboard-alerts-container');
    if (!alertContainer) return;

    alertContainer.innerHTML = '';
    const alerts = [];

    // Check Category Budgets over threshold
    state.categories.forEach(cat => {
      if (cat.allocated > 0) {
        const pct = (cat.spent / cat.allocated) * 100;
        if (pct >= 90) {
          alerts.push({
            type: 'danger',
            icon: 'fa-triangle-exclamation',
            title: `Critical Alert: ${cat.name} Budget Exceeded!`,
            desc: `You have spent ${pct.toFixed(0)}% (${formatINR(cat.spent, false)} of ${formatINR(cat.allocated, false)}) in ${cat.priority} priority category.`
          });
        } else if (pct >= 85) {
          alerts.push({
            type: 'warning',
            icon: 'fa-circle-exclamation',
            title: `Caution: ${cat.name} Near Limit`,
            desc: `${pct.toFixed(0)}% of ${cat.name} budget spent (${formatINR(cat.spent, false)} of ${formatINR(cat.allocated, false)}). Priority: ${cat.priority}.`
          });
        }
      }
    });

    // Check Credit Card Debt ratio
    const creditAccounts = state.accounts.filter(a => a.type === 'credit');
    creditAccounts.forEach(creditAccount => {
      if (creditAccount && creditAccount.creditLimit) {
        const debtRatio = (Math.abs(creditAccount.balance) / creditAccount.creditLimit) * 100;
        if (debtRatio > 70) {
          alerts.push({
            type: 'warning',
            icon: 'fa-credit-card',
            title: `Credit Utilization Warning`,
            desc: `${creditAccount.name} balance is at ${debtRatio.toFixed(0)}% of total credit limit.`
          });
        }
      }
    });

    if (alerts.length > 0) {
      alerts.forEach(alert => {
        const div = document.createElement('div');
        div.className = `alert-banner alert-${alert.type}`;
        div.innerHTML = `
          <div class="alert-content">
            <i class="fa-solid ${alert.icon} alert-icon"></i>
            <div>
              <strong>${alert.title}</strong>
              <p style="margin:2px 0 0 0; font-size:0.85rem; opacity:0.9;">${alert.desc}</p>
            </div>
          </div>
          <button class="btn btn-sm btn-outline" style="white-space:nowrap;" onclick="switchView('budget')">Adjust Budget</button>
        `;
        alertContainer.appendChild(div);
      });
    }
  }

  // 10. Render Dashboard
  function renderDashboard() {
    const metrics = calculateMetrics();
    
    // Target Card Render
    const target = state.savingsTarget;
    const targetPct = target.targetAmount > 0 
      ? Math.min(100, Math.round((target.currentAmount / target.targetAmount) * 100))
      : 0;
    
    const targetCardContainer = document.getElementById('dashboard-target-card');
    if (targetCardContainer) {
      targetCardContainer.innerHTML = `
        <div class="target-card">
          <div class="target-header">
            <div>
              <span class="target-badge"><i class="fa-solid ${target.icon}"></i> ${target.category}</span>
              <h3 style="margin-top:8px;">${target.name}</h3>
            </div>
            <button class="btn btn-sm btn-secondary" onclick="openEditTargetModal()"><i class="fa-solid fa-pen"></i> Edit Goal</button>
          </div>
          
          <div class="target-amount-main">${formatINR(target.currentAmount, false)} <span style="font-size:1.1rem; font-weight:500; opacity:0.8;">/ ${formatINR(target.targetAmount, false)}</span></div>
          
          <div class="progress-track">
            <div class="progress-fill" style="width: ${targetPct}%;"></div>
          </div>

          <div class="target-footer-metrics">
            <span><i class="fa-solid fa-chart-line"></i> ${targetPct}% Reached</span>
            <span><i class="fa-solid fa-calendar-check"></i> Target: Dec 2026</span>
            <span><i class="fa-solid fa-vault"></i> +${formatINR(target.monthlyContribution, false)}/mo Auto-Save</span>
          </div>
        </div>
      `;
    }

    // Render Quick Account Chips or Empty State Onboarding
    const accChipList = document.getElementById('dashboard-acc-chips');
    if (accChipList) {
      if (state.accounts.length === 0) {
        accChipList.innerHTML = `
          <div class="card" style="grid-column: 1 / -1; padding:24px; text-align:center; background:var(--bg-sage-tint); border:1px dashed var(--color-sage-dark);">
            <i class="fa-solid fa-building-columns fa-2xl" style="color:var(--color-sage-dark); margin-bottom:12px;"></i>
            <h3>No Linked Bank Accounts Yet</h3>
            <p style="color:var(--color-text-muted); font-size:0.9rem; margin:6px 0 16px 0;">Add your Checking, Savings, or Credit accounts to begin tracking live net worth and spending.</p>
            <button class="btn btn-primary btn-sm" onclick="openAddAccountModal()"><i class="fa-solid fa-plus"></i> Connect Your First Account</button>
          </div>
        `;
      } else {
        accChipList.innerHTML = state.accounts.map(acc => `
          <div class="card" style="padding:14px; cursor:pointer;" onclick="switchView('accounts')">
            <div style="font-size:0.75rem; color:var(--color-text-muted); text-transform:uppercase;">${acc.institution}</div>
            <div style="font-weight:700; margin:2px 0;">${acc.name}</div>
            <div style="font-size:1.1rem; font-weight:800; color:${acc.balance < 0 ? 'var(--color-danger)' : 'var(--color-sage-deep)'};">
              ${formatINR(acc.balance)}
            </div>
          </div>
        `).join('');
      }
    }

    renderTransactionsTable('dashboard-transactions-body', 6);
    checkWarningAlerts();
  }

  // 11. Render Accounts View
  function renderAccountsView() {
    const container = document.getElementById('accounts-cards-grid');
    if (!container) return;

    if (state.accounts.length === 0) {
      container.innerHTML = `
        <div class="card" style="grid-column: 1 / -1; padding:36px; text-align:center;">
          <i class="fa-solid fa-wallet fa-3x" style="color:var(--color-sage-dark); margin-bottom:16px;"></i>
          <h2>No Accounts Connected</h2>
          <p style="color:var(--color-text-muted); max-width:480px; margin:8px auto 20px auto;">
            Connect your Bank Accounts (up to 6–7) to designate primary checking, dedicated savings, and credit liabilities.
          </p>
          <button class="btn btn-primary btn-lg" onclick="openAddAccountModal()"><i class="fa-solid fa-plus"></i> Connect Bank Account</button>
        </div>
      `;
    } else {
      container.innerHTML = state.accounts.map(acc => `
        <div class="account-card ${acc.color}">
          <div class="acc-header">
            <div>
              <div class="acc-institution">${acc.institution}</div>
              <div class="acc-name">${acc.name}</div>
            </div>
            <i class="fa-solid ${acc.icon} fa-xl"></i>
          </div>
          
          <div class="acc-balance">
            ${formatINR(acc.balance)}
          </div>
          
          <div class="acc-footer">
            <span>${acc.accountNumber}</span>
            <span>${acc.isPrimary ? 'Primary Account' : acc.cardType}</span>
          </div>
        </div>
      `).join('');
    }

    const metrics = calculateMetrics();
    document.getElementById('acc-stat-total-assets').textContent = formatINR(metrics.totalAssets);
    document.getElementById('acc-stat-total-liabilities').textContent = formatINR(metrics.totalLiabilities);
    document.getElementById('acc-stat-count').textContent = `${state.accounts.length} Accounts`;
  }

  // 12. Render Budget View
  function renderBudgetView(filterPriority = 'All') {
    const container = document.getElementById('categories-grid');
    if (!container) return;

    const filtered = filterPriority === 'All' 
      ? state.categories 
      : state.categories.filter(c => c.priority === filterPriority);

    container.innerHTML = filtered.map(cat => {
      const pct = cat.allocated > 0 ? Math.min(100, Math.round((cat.spent / cat.allocated) * 100)) : 0;
      let barColor = 'var(--color-sage)';
      if (pct >= 90) barColor = 'var(--color-danger)';
      else if (pct >= 80) barColor = 'var(--color-warning)';

      return `
        <div class="category-card">
          <div class="category-head">
            <div class="cat-title-group">
              <div class="cat-icon-box" style="background:${cat.color}20; color:${cat.color};">
                <i class="fa-solid ${cat.icon}"></i>
              </div>
              <div>
                <h4 style="margin:0;">${cat.name}</h4>
                <div style="font-size:0.78rem; color:var(--color-text-muted);">${cat.description}</div>
              </div>
            </div>
            <span class="priority-badge ${cat.priority}">${cat.priority} Priority</span>
          </div>

          <div style="margin:16px 0 6px 0;" class="flex-between">
            <span style="font-size:0.88rem; font-weight:700;">${formatINR(cat.spent, false)} spent</span>
            <span style="font-size:0.85rem; color:var(--color-text-muted);">Budget: ${formatINR(cat.allocated, false)}</span>
          </div>

          <div class="progress-track" style="height:8px; margin:4px 0 12px 0;">
            <div class="progress-fill" style="width:${pct}%; background:${barColor};"></div>
          </div>

          <div class="flex-between" style="font-size:0.8rem; opacity:0.85;">
            <span>${pct}% Utilized</span>
            <button class="btn btn-sm btn-outline" onclick="openEditBudgetModal('${cat.id}')">Edit Limit</button>
          </div>
        </div>
      `;
    }).join('');
  }

  window.filterCategoryPriority = function(priority, el) {
    document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
    if (el) el.classList.add('active');
    renderBudgetView(priority);
  };

  // 13. Render Analytics View
  function renderAnalyticsView() {
    const cashflowCtx = document.getElementById('chart-cashflow')?.getContext('2d');
    if (cashflowCtx) {
      if (charts.cashflow) charts.cashflow.destroy();
      charts.cashflow = new Chart(cashflowCtx, {
        type: 'bar',
        data: {
          labels: state.monthlyAnalytics.labels,
          datasets: [
            {
              label: 'Income (₹)',
              data: state.monthlyAnalytics.income,
              backgroundColor: '#6B7C67',
              borderRadius: 6
            },
            {
              label: 'Expenses (₹)',
              data: state.monthlyAnalytics.expense,
              backgroundColor: '#E57373',
              borderRadius: 6
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { 
            legend: { position: 'top' }
          }
        }
      });
    }

    const catCtx = document.getElementById('chart-category-doughnut')?.getContext('2d');
    if (catCtx) {
      if (charts.category) charts.category.destroy();
      charts.category = new Chart(catCtx, {
        type: 'doughnut',
        data: {
          labels: state.categories.map(c => c.name),
          datasets: [{
            data: state.categories.map(c => c.spent),
            backgroundColor: state.categories.map(c => c.color)
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { position: 'right' } }
        }
      });
    }
  }

  // 14. AI What-If Engine
  function renderAIView() {
    const scenarioGrid = document.getElementById('ai-scenarios-grid');
    if (!scenarioGrid) return;

    scenarioGrid.innerHTML = state.whatIfScenarios.map(scen => `
      <div class="scenario-btn" onclick="runWhatIfScenario('${scen.id}')">
        <div class="scenario-title">
          <i class="fa-solid ${scen.icon}" style="color:var(--color-sage-dark);"></i>
          ${scen.title}
        </div>
        <div class="scenario-desc">${scen.query}</div>
        <div style="font-size:0.75rem; font-weight:700; color:var(--color-sage-dark); margin-top:4px;">
          <span style="background:var(--bg-sage-tint); padding:2px 8px; border-radius:10px;">${scen.tag}</span>
        </div>
      </div>
    `).join('');
  }

  window.runWhatIfScenario = function(scenId) {
    const scen = state.whatIfScenarios.find(s => s.id === scenId);
    if (!scen) return;

    const responseBox = document.getElementById('ai-response-box');
    if (!responseBox) return;

    const metrics = calculateMetrics();
    const currentMonthlySavings = (state.user.monthlyIncome || 150000) - metrics.totalSpent;
    const projectedSavings = currentMonthlySavings + scen.impactMonthly;

    responseBox.classList.add('active');
    responseBox.innerHTML = `
      <div class="ai-header-tag"><i class="fa-solid fa-wand-magic-sparkles"></i> AI Financial Simulation Active</div>
      <h4 style="margin:8px 0 12px 0;">${scen.query}</h4>
      <p style="color:var(--color-text-muted); font-size:0.95rem; line-height:1.6;">${scen.insightText}</p>

      <div class="simulation-metrics-grid">
        <div class="sim-metric-card">
          <div style="font-size:0.8rem; color:var(--color-text-muted);">Current Monthly Surplus</div>
          <div class="sim-val-before">${formatINR(currentMonthlySavings, false)}</div>
        </div>
        <div class="sim-metric-card" style="border-color:var(--color-sage-dark); background:var(--bg-sage-tint);">
          <div style="font-size:0.8rem; font-weight:700; color:var(--color-sage-deep);">Projected Monthly Surplus</div>
          <div class="sim-val-after">${formatINR(projectedSavings, false)}</div>
        </div>
      </div>
    `;
  };

  window.handleCustomAIQuery = function() {
    const input = document.getElementById('ai-custom-input');
    if (!input || !input.value.trim()) return;

    const query = input.value.trim();
    const responseBox = document.getElementById('ai-response-box');
    
    responseBox.classList.add('active');
    responseBox.innerHTML = `
      <div class="ai-header-tag"><i class="fa-solid fa-robot"></i> Flow Intelligence Processing</div>
      <h4 style="margin:8px 0 12px 0;">"${query}"</h4>
      <p style="color:var(--color-text-muted); font-size:0.95rem; line-height:1.6;">
        Based on your <strong>${state.accounts.length} linked accounts</strong> (${formatINR(calculateMetrics().netWorth, false)} net worth) and <strong>${formatINR(state.user.monthlyIncome || 150000, false)}/mo income</strong>, 
        evaluating this scenario preserves your primary savings goal target for Dec 2026.
      </p>
    `;
    input.value = '';
  };

  // 15. Transactions Table Renderer
  function renderTransactionsTable(containerId, limit = 10) {
    const container = document.getElementById(containerId);
    if (!container) return;

    if (state.transactions.length === 0) {
      container.innerHTML = `
        <tr>
          <td colspan="3" style="padding:24px; text-align:center; color:var(--color-text-muted);">
            <i class="fa-solid fa-receipt fa-xl" style="display:block; margin-bottom:8px; color:var(--color-sage-dark);"></i>
            No logged transactions yet. Click "+ Log Spending" to add an expense or income.
          </td>
        </tr>
      `;
      return;
    }

    const items = limit ? state.transactions.slice(0, limit) : state.transactions;

    container.innerHTML = items.map(tx => `
      <tr style="border-bottom:1px solid rgba(138, 154, 134, 0.15);">
        <td style="padding:12px 14px;">
          <div style="display:flex; align-items:center; gap:12px;">
            <div style="width:36px; height:36px; border-radius:10px; background:var(--bg-sage-tint); color:var(--color-sage-dark); display:flex; align-items:center; justify-content:center;">
              <i class="fa-solid ${tx.icon}"></i>
            </div>
            <div>
              <strong style="font-size:0.92rem;">${tx.title}</strong>
              <div style="font-size:0.78rem; color:var(--color-text-muted);">${tx.accountName} • ${tx.date}</div>
            </div>
          </div>
        </td>
        <td style="padding:12px 14px;">
          <span style="background:var(--bg-sage-tint); padding:3px 10px; border-radius:12px; font-size:0.78rem; font-weight:600;">${tx.category}</span>
        </td>
        <td style="padding:12px 14px; text-align:right; font-weight:700; color:${tx.type === 'income' ? 'var(--color-success)' : 'var(--color-text-main)'};">
          ${tx.type === 'income' ? '+' : '-'}${formatINR(tx.amount)}
        </td>
      </tr>
    `).join('');
  }

  // 16. Settings Controller
  function renderSettingsView() {
    const activeUser = getActiveUserSession() || state.user;
    document.getElementById('set-name-input').value = activeUser.name || '';
    document.getElementById('set-email-input').value = activeUser.email || '';
    document.getElementById('set-income-input').value = activeUser.monthlyIncome || 150000;
  }

  window.saveUserSettings = function() {
    const newName = document.getElementById('set-name-input').value.trim();
    const newEmail = document.getElementById('set-email-input').value.trim();
    const newIncome = parseFloat(document.getElementById('set-income-input').value) || 150000;

    if (!newName || !newEmail) {
      showToast('Name and email cannot be empty');
      return;
    }

    state.user.name = newName;
    state.user.email = newEmail;
    state.user.monthlyIncome = newIncome;

    saveState();
    showToast('Profile settings saved successfully!');
  };

  window.clearUserData = function() {
    if (confirm('Clear all your accounts, transactions, and category spendings to start with 0 data?')) {
      const currentUser = state.user;
      state = JSON.parse(JSON.stringify(BLANK_USER_TEMPLATE));
      state.user = currentUser;
      saveState();
      switchView('dashboard');
      showToast('Cleared all data! You now have a clean blank slate.');
    }
  };

  window.loadDemoDataset = function() {
    if (confirm('Load sample pre-filled demo accounts & transactions?')) {
      const currentUser = state.user;
      state = JSON.parse(JSON.stringify(DEMO_USER_DATA));
      if (currentUser && currentUser.name) {
        state.user = { ...state.user, ...currentUser };
      }
      saveState();
      switchView('dashboard');
      showToast('Loaded sample demo dataset!');
    }
  };

  // Toast Notification System
  window.showToast = function(msg) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `
      <i class="fa-solid fa-circle-check" style="color:var(--color-sage-dark);"></i>
      <span style="font-size:0.9rem; font-weight:600;">${msg}</span>
    `;
    container.appendChild(toast);

    setTimeout(() => {
      toast.remove();
    }, 3000);
  };

  // Init App Session
  updateGlobalHeader();
  const initialSession = getActiveUserSession();
  if (initialSession) {
    switchView('dashboard');
  } else {
    switchView('auth');
  }
});
