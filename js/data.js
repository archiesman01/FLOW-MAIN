/**
 * FLOW - Personal Finance Management (PFM)
 * Data Store Schema & Blank-Slate User Templates (INR ₹)
 */

// Blank Slate Template for New Registered Users
const BLANK_USER_TEMPLATE = {
  user: {
    name: "",
    email: "",
    avatar: "",
    monthlyIncome: 0,
    currency: "INR",
    currencySymbol: "₹",
    joinedDate: "August 2026",
    theme: "sage-light",
    notifications: {
      budgetAlerts: true,
      savingsVelocityAlerts: true,
      weeklySummary: true,
      aiTips: true
    }
  },

  savingsTarget: {
    id: "target-1",
    name: "Primary Savings Target",
    targetAmount: 500000,
    currentAmount: 0,
    monthlyContribution: 25000,
    targetDate: "2026-12-31",
    category: "Emergency & Future Fund",
    icon: "fa-shield-halved",
    color: "#8A9A86"
  },

  // Empty initially for new users
  accounts: [],

  // 8 Customizable Criteria Categories with default priorities & 0 spent
  categories: [
    {
      id: "cat-1",
      name: "Food",
      slug: "food",
      allocated: 20000,
      spent: 0,
      priority: "High",
      icon: "fa-utensils",
      color: "#E28743",
      description: "Dining out, cafes, delivery & meals"
    },
    {
      id: "cat-2",
      name: "Grocery",
      slug: "grocery",
      allocated: 25000,
      spent: 0,
      priority: "High",
      icon: "fa-basket-shopping",
      color: "#5B8C5A",
      description: "Supermarkets, fresh produce & daily household needs"
    },
    {
      id: "cat-3",
      name: "Travel",
      slug: "travel",
      allocated: 15000,
      spent: 0,
      priority: "Moderate",
      icon: "fa-plane",
      color: "#3B82F6",
      description: "Fuel, rideshare, transit & flights"
    },
    {
      id: "cat-4",
      name: "Stationery",
      slug: "stationery",
      allocated: 3000,
      spent: 0,
      priority: "Low",
      icon: "fa-pen-ruler",
      color: "#8B5CF6",
      description: "Books, office supplies & stationery"
    },
    {
      id: "cat-5",
      name: "Entertainment",
      slug: "entertainment",
      allocated: 10000,
      spent: 0,
      priority: "Low",
      icon: "fa-gamepad",
      color: "#EC4899",
      description: "Movies, events, concerts & hobbies"
    },
    {
      id: "cat-6",
      name: "Personal Use",
      slug: "personal",
      allocated: 12000,
      spent: 0,
      priority: "Moderate",
      icon: "fa-user-tag",
      color: "#F59E0B",
      description: "Apparel, grooming & personal care"
    },
    {
      id: "cat-7",
      name: "Utilities",
      slug: "utilities",
      allocated: 15000,
      spent: 0,
      priority: "High",
      icon: "fa-bolt",
      color: "#10B981",
      description: "Electricity, water, broadband & gas"
    },
    {
      id: "cat-8",
      name: "Subscriptions",
      slug: "subscriptions",
      allocated: 5000,
      spent: 0,
      priority: "Moderate",
      icon: "fa-arrows-rotate",
      color: "#06B6D4",
      description: "Streaming services, cloud & memberships"
    }
  ],

  // Empty initially for new users
  transactions: [],

  // Analytics structure
  monthlyAnalytics: {
    labels: ["Mar", "Apr", "May", "Jun", "Jul", "Aug"],
    income: [0, 0, 0, 0, 0, 0],
    expense: [0, 0, 0, 0, 0, 0],
    savings: [0, 0, 0, 0, 0, 0]
  },

  // What-If Presets
  whatIfScenarios: [
    {
      id: "scen-1",
      title: "Cut Subscriptions by 50%",
      query: "What if I reduce my monthly subscription spend by 50%?",
      icon: "fa-scissors",
      tag: "Quick Save",
      impactMonthly: 2500.00,
      affectedCategory: "Subscriptions",
      insightText: "Reducing Subscriptions saves **₹2,500/mo** (₹30,000/year).",
      targetDeltaMonths: -0.4
    },
    {
      id: "scen-2",
      title: "Afford ₹50,000 Vacation",
      query: "Can I afford a ₹50,000 vacation next month without missing my savings targets?",
      icon: "fa-plane-departure",
      tag: "Goal Impact",
      impactMonthly: -12500,
      affectedCategory: "Travel",
      insightText: "A ₹50,000 trip spread over 4 months costs **₹12,500/mo**. Your Emergency Goal shifts by only **1.2 weeks**.",
      targetDeltaMonths: 0.3
    },
    {
      id: "scen-3",
      title: "+₹15,000/mo Extra Savings",
      query: "How will saving ₹15,000 more per month impact my primary savings goal?",
      icon: "fa-rocket",
      tag: "Target Booster",
      impactMonthly: 15000,
      affectedCategory: "Primary Target",
      insightText: "Increasing monthly contributions speeds up your goal completion date by **2.1 months**.",
      targetDeltaMonths: -2.1
    },
    {
      id: "scen-4",
      title: "+15% Grocery Inflation",
      query: "What if grocery and food prices rise by 15% next quarter?",
      icon: "fa-arrow-trend-up",
      tag: "Inflation Test",
      impactMonthly: -6000,
      affectedCategory: "Grocery & Food",
      insightText: "A 15% price spike adds **₹6,000/mo** to high-priority categories. Reallocating from low-priority Entertainment absorbs this cleanly.",
      targetDeltaMonths: 0.8
    }
  ]
};

// Preset Demo Data (for quick demo mode button)
const DEMO_USER_DATA = {
  user: {
    name: "Alex Rivera",
    email: "alex.rivera@flow.app",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    monthlyIncome: 250000,
    currency: "INR",
    currencySymbol: "₹",
    joinedDate: "January 2026",
    theme: "sage-light"
  },
  savingsTarget: {
    id: "target-1",
    name: "Emergency & Future Home Fund",
    targetAmount: 2500000,
    currentAmount: 1840000,
    monthlyContribution: 85000,
    targetDate: "2026-12-31",
    category: "Primary Target",
    icon: "fa-shield-halved",
    color: "#8A9A86"
  },
  accounts: [
    {
      id: "acc-1",
      name: "HDFC Imperia Premier Checking",
      type: "checking",
      institution: "HDFC Bank",
      accountNumber: "•••• 4821",
      balance: 485050.00,
      currency: "INR",
      isPrimary: true,
      color: "gradient-sage",
      cardType: "Visa Signature Debit",
      icon: "fa-building-columns"
    },
    {
      id: "acc-2",
      name: "SBI High-Yield Wealth Savings",
      type: "savings",
      institution: "State Bank of India",
      accountNumber: "•••• 9934",
      balance: 1840000.00,
      currency: "INR",
      isPrimary: false,
      color: "gradient-emerald",
      cardType: "7.1% p.a. Savings",
      icon: "fa-vault"
    },
    {
      id: "acc-3",
      name: "Zerodha Nifty 50 & Mutual Funds",
      type: "investment",
      institution: "Zerodha / Coin",
      accountNumber: "•••• 7712",
      balance: 3420000.00,
      currency: "INR",
      isPrimary: false,
      color: "gradient-forest",
      cardType: "Equities & Mutual Funds",
      icon: "fa-chart-line"
    },
    {
      id: "acc-4",
      name: "Paytm & UPI Digital Wallet",
      type: "digital_wallet",
      institution: "Paytm Payments Bank",
      accountNumber: "•••• 3091",
      balance: 62000.00,
      currency: "INR",
      isPrimary: false,
      color: "gradient-dark",
      cardType: "UPI Instant Wallet",
      icon: "fa-wallet"
    },
    {
      id: "acc-5",
      name: "ICICI Amazon Pay Credit Card",
      type: "credit",
      institution: "ICICI Bank",
      accountNumber: "•••• 1450",
      balance: -84000.00,
      creditLimit: 500000,
      currency: "INR",
      isPrimary: false,
      color: "gradient-amber",
      cardType: "Visa Contactless",
      icon: "fa-credit-card"
    },
    {
      id: "acc-6",
      name: "Revolut Multi-Currency Forex",
      type: "forex",
      institution: "Revolut India",
      accountNumber: "•••• 8820",
      balance: 115000.00,
      currency: "INR",
      isPrimary: false,
      color: "gradient-teal",
      cardType: "USD/EUR/INR Vault",
      icon: "fa-globe"
    },
    {
      id: "acc-7",
      name: "Groww Crypto & Global Equities",
      type: "crypto",
      institution: "Groww Platform",
      accountNumber: "•••• 5509",
      balance: 389000.00,
      currency: "INR",
      isPrimary: false,
      color: "gradient-sage-dark",
      cardType: "BTC / ETH / US Tech",
      icon: "fa-coins"
    }
  ],
  categories: [
    { id: "cat-1", name: "Food", slug: "food", allocated: 35000, spent: 29400, priority: "High", icon: "fa-utensils", color: "#E28743", description: "Swiggy, Zomato, cafes & restaurants" },
    { id: "cat-2", name: "Grocery", slug: "grocery", allocated: 45000, spent: 40500, priority: "High", icon: "fa-basket-shopping", color: "#5B8C5A", description: "Blinkit, Zepto, supermarkets & milk" },
    { id: "cat-3", name: "Travel", slug: "travel", allocated: 28000, spent: 14700, priority: "Moderate", icon: "fa-plane", color: "#3B82F6", description: "Flights, fuel, Uber, auto & Metro" },
    { id: "cat-4", name: "Stationery", slug: "stationery", allocated: 5500, spent: 2450, priority: "Low", icon: "fa-pen-ruler", color: "#8B5CF6", description: "Books, supplies, office printing & journals" },
    { id: "cat-5", name: "Entertainment", slug: "entertainment", allocated: 18000, spent: 16920, priority: "Low", icon: "fa-gamepad", color: "#EC4899", description: "BookMyShow, concerts, events & gaming" },
    { id: "cat-6", name: "Personal Use", slug: "personal", allocated: 22000, spent: 12600, priority: "Moderate", icon: "fa-user-tag", color: "#F59E0B", description: "Apparel, grooming, gym & self-care" },
    { id: "cat-7", name: "Utilities", slug: "utilities", allocated: 24000, spent: 21700, priority: "High", icon: "fa-bolt", color: "#10B981", description: "BESCOM electricity, broadband, water & gas" },
    { id: "cat-8", name: "Subscriptions", slug: "subscriptions", allocated: 8500, spent: 8050, priority: "Moderate", icon: "fa-arrows-rotate", color: "#06B6D4", description: "Netflix, Hotstar, Spotify & Cloud storage" }
  ],
  transactions: [
    { id: "tx-1", title: "Blinkit Supermarket Instant", amount: 4280.00, type: "expense", category: "Grocery", accountId: "acc-1", accountName: "HDFC Imperia Checking", date: "2026-08-11", icon: "fa-basket-shopping", status: "completed" },
    { id: "tx-2", title: "Monthly Salary Deposit - Tech Corp", amount: 250000.00, type: "income", category: "Income", accountId: "acc-1", accountName: "HDFC Imperia Checking", date: "2026-08-10", icon: "fa-money-bill-trend-up", status: "completed" },
    { id: "tx-3", title: "Uber Outstation & Toll", amount: 2450.00, type: "expense", category: "Travel", accountId: "acc-5", accountName: "ICICI Amazon Pay Credit Card", date: "2026-08-09", icon: "fa-car", status: "completed" },
    { id: "tx-4", title: "Swiggy Gourmet Dining", amount: 1940.00, type: "expense", category: "Food", accountId: "acc-4", accountName: "Paytm Digital Wallet", date: "2026-08-09", icon: "fa-utensils", status: "completed" },
    { id: "tx-5", title: "Netflix & YouTube Premium", amount: 1299.00, type: "expense", category: "Subscriptions", accountId: "acc-5", accountName: "ICICI Amazon Pay Credit Card", date: "2026-08-08", icon: "fa-arrows-rotate", status: "completed" }
  ],
  monthlyAnalytics: {
    labels: ["Mar", "Apr", "May", "Jun", "Jul", "Aug"],
    income: [220000, 235000, 240000, 250000, 250000, 250000],
    expense: [140000, 132000, 145000, 138000, 135000, 126870],
    savings: [80000, 103000, 95000, 112000, 115000, 123130]
  },
  whatIfScenarios: BLANK_USER_TEMPLATE.whatIfScenarios
};
