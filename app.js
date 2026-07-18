(() => {
  "use strict";

  const STORAGE_KEY = "money-cockpit-state-v1";
  const APP_VERSION = 1;

  const CATEGORIES = [
    "Income",
    "Internal transfer",
    "Savings",
    "Debt repayment",
    "Housing & council",
    "Insurance",
    "Utilities",
    "Groceries",
    "Takeaway & delivery",
    "Pets & veterinary",
    "Medical & pharmacy",
    "Vehicle",
    "AI services",
    "Gaming & digital",
    "Streaming & entertainment",
    "Phone & internet",
    "Shopping & household",
    "Legal & administration",
    "Personal care",
    "Fees & interest",
    "Afterpay — review",
    "Other — review"
  ];

  const NON_SPENDING_CATEGORIES = new Set([
    "Income",
    "Internal transfer",
    "Savings",
    "Debt repayment"
  ]);

  const CATEGORY_RULES = [
    { category: "Income", merchant: "Australia Post", tokens: ["SALARY AUSTRALIA POST"] },
    { category: "Income", merchant: "Interest", tokens: ["CREDIT INTEREST", "BONUS INTEREST"] },
    { category: "Internal transfer", merchant: "Card payment", tokens: ["PAYMENT RECEIVED, THANK YOU"] },
    { category: "Debt repayment", merchant: "Loan repayment", tokens: ["LOAN REPAYMENT", "REPAYMENT/PAYMENT"] },
    { category: "Housing & council", merchant: "Tweed Shire Council", tokens: ["TWEED SHIRE COUNCIL"] },
    { category: "Insurance", merchant: "AHM", tokens: [" AHM ", "DIRECT DEBIT 010758 AHM"] },
    { category: "Insurance", merchant: "QBE Insurance", tokens: ["QBE INSURANCE"] },
    { category: "Insurance", merchant: "NRMA Insurance", tokens: ["NRMA INSURANCE"] },
    { category: "Insurance", merchant: "Everyday Insurance", tokens: ["EVERYDAY INSURANCE"] },
    { category: "Utilities", merchant: "Amber Electric", tokens: ["AMBER ELECTRIC"] },
    { category: "Phone & internet", merchant: "Superloop", tokens: ["SUPERLOOP"] },
    { category: "Phone & internet", merchant: "Telstra", tokens: ["TELSTRA SERVICES"] },
    { category: "Phone & internet", merchant: "Boost", tokens: ["BOOST PREPAID"] },
    { category: "Groceries", merchant: "Coles Online", tokens: ["COLES ONLINE"] },
    { category: "Groceries", merchant: "Woolworths", tokens: ["WOOLWORTHS"] },
    { category: "Takeaway & delivery", merchant: "Uber Eats", tokens: ["UBER *EATS", "UBER EATS"] },
    { category: "Takeaway & delivery", merchant: "McDonald's", tokens: ["MCDONALDS", "MCDONALD'S"] },
    { category: "Takeaway & delivery", merchant: "Hungry Jack's", tokens: ["HJS ", "HUNGRY JACK"] },
    { category: "Takeaway & delivery", merchant: "Domino's", tokens: ["DOMINOS"] },
    { category: "Pets & veterinary", merchant: "Tweed Coast Vet", tokens: ["TWEED COAST VET"] },
    { category: "Pets & veterinary", merchant: "Pet Chemist", tokens: ["PET CHEMIST"] },
    { category: "Pets & veterinary", merchant: "Pet Eternal Peace", tokens: ["PET ETERNAL PEACE"] },
    { category: "Medical & pharmacy", merchant: "Chemist Warehouse", tokens: ["CHEMIST WAREHOUSE", "CHEMISTWAREHOUSE"] },
    { category: "Medical & pharmacy", merchant: "Balance Chiropractic", tokens: ["BALANCE CHIROPRACTIC"] },
    { category: "Vehicle", merchant: "Transport and Main Roads", tokens: ["TRANSPORTMAINRDS"] },
    { category: "Vehicle", merchant: "Service NSW", tokens: ["SERVICE NSW"] },
    { category: "Vehicle", merchant: "Cheaper Towing", tokens: ["CHEAPER TOWING"] },
    { category: "Vehicle", merchant: "7-Eleven", tokens: ["7-ELEVEN"] },
    { category: "AI services", merchant: "ChatGPT", tokens: ["OPENAI", "GOOGLE CHATGPT"] },
    { category: "AI services", merchant: "Claude", tokens: ["ANTHROPIC", "CLAUDE.AI", "CLAUDE SUB"] },
    { category: "AI services", merchant: "Grok", tokens: ["GROK XAI", "X CORP. PAID FEATURES"] },
    { category: "AI services", merchant: "Z.ai", tokens: ["STRIPE-Z.AI"] },
    { category: "AI services", merchant: "Luma AI", tokens: ["LUMA AI"] },
    { category: "AI services", merchant: "Kling AI", tokens: ["KLINGAI"] },
    { category: "Gaming & digital", merchant: "Battle.net", tokens: ["BATTLE.NET", "BLIZZARD"] },
    { category: "Gaming & digital", merchant: "Steam", tokens: ["STEAMGAMES", "STEAM PURCHASE"] },
    { category: "Gaming & digital", merchant: "G2G", tokens: ["G2G "] },
    { category: "Gaming & digital", merchant: "EVE Online", tokens: ["EVE ONLINE"] },
    { category: "Streaming & entertainment", merchant: "Stan", tokens: ["STAN.COM.AU"] },
    { category: "Streaming & entertainment", merchant: "Prime Video", tokens: ["PRIME VIDE"] },
    { category: "Streaming & entertainment", merchant: "YouTube", tokens: ["GOOGLE YOUTUBE"] },
    { category: "Streaming & entertainment", merchant: "Amazon Prime", tokens: ["AMZNPRIME"] },
    { category: "Streaming & entertainment", merchant: "Uber One", tokens: ["UBER   *ONE", "UBER *ONE"] },
    { category: "Shopping & household", merchant: "Amazon", tokens: ["AMAZON AU"] },
    { category: "Shopping & household", merchant: "The Good Guys", tokens: ["THE GOOD GUYS"] },
    { category: "Shopping & household", merchant: "Bunnings", tokens: ["BUNNINGS"] },
    { category: "Shopping & household", merchant: "Who Gives A Crap", tokens: ["WHO GIVES A CRAP"] },
    { category: "Shopping & household", merchant: "Apple", tokens: ["APPLE.COM/BILL"] },
    { category: "Shopping & household", merchant: "Google One", tokens: ["GOOGLE ONE"] },
    { category: "Legal & administration", merchant: "ASIC", tokens: ["ASIC "] },
    { category: "Legal & administration", merchant: "Legal E Services", tokens: ["LEGAL E SERVICES"] },
    { category: "Personal care", merchant: "My Meraki Hair", tokens: ["MY MERAKI HAIR"] },
    { category: "Afterpay — review", merchant: "Afterpay", tokens: ["AFTERPAY", "PYPL PAYIN4"] },
    { category: "Fees & interest", merchant: "Bank fee", tokens: ["MONTHLY FEE", "INTNL TRANSACTION FEE", "FEE FOR SERVICING", "INTEREST CHARGED", "TFN WITHHOLDING TAX"] }
  ];

  const EMPTY_STATE = {
    version: APP_VERSION,
    settings: {
      currency: "AUD",
      locale: "en-AU",
      paydayAnchor: "",
      paydayFrequency: "fortnightly",
      averagePay: 0,
      safetyBuffer: 0
    },
    accounts: [],
    bills: [],
    transactions: [],
    meta: {
      createdAt: new Date().toISOString(),
      lastUpdated: "",
      lastImport: ""
    }
  };

  let state;
  state = loadState();
  let selectedImportFiles = [];
  let toastTimer = null;

  const $ = (id) => document.getElementById(id);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function uid(prefix = "id") {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function numberValue(value) {
    const parsed = Number.parseFloat(String(value ?? "").replace(/[+$,\s]/g, ""));
    return Number.isFinite(parsed) ? parsed : 0;
  }

  function formatMoney(value, options = {}) {
    const amount = Number.isFinite(Number(value)) ? Number(value) : 0;
    const formatter = new Intl.NumberFormat(state.settings.locale || "en-AU", {
      style: "currency",
      currency: state.settings.currency || "AUD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
      signDisplay: options.signDisplay || "auto"
    });
    return formatter.format(amount);
  }

  function parseIsoDate(value) {
    if (!value) return null;
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (!match) return null;
    return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12, 0, 0, 0);
  }

  function parseCbaDate(value) {
    const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(value).trim());
    if (!match) return null;
    return new Date(Number(match[3]), Number(match[2]) - 1, Number(match[1]), 12, 0, 0, 0);
  }

  function toIsoDate(date) {
    if (!(date instanceof Date) || Number.isNaN(date.getTime())) return "";
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function startOfDay(date = new Date()) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12, 0, 0, 0);
  }

  function addDays(date, days) {
    const next = new Date(date);
    next.setDate(next.getDate() + days);
    return next;
  }

  function daysBetween(from, to) {
    return Math.round((startOfDay(to) - startOfDay(from)) / 86400000);
  }

  function addMonthsClamped(date, months) {
    const source = new Date(date);
    const desiredDay = source.getDate();
    const target = new Date(source.getFullYear(), source.getMonth() + months, 1, 12, 0, 0, 0);
    const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
    target.setDate(Math.min(desiredDay, lastDay));
    return target;
  }

  function addYearsClamped(date, years) {
    const source = new Date(date);
    const target = new Date(source);
    target.setFullYear(source.getFullYear() + years);
    if (target.getMonth() !== source.getMonth()) target.setDate(0);
    return target;
  }

  function occurrenceOnOrAfter(anchorValue, frequency, fromDate = new Date()) {
    const anchor = parseIsoDate(anchorValue);
    if (!anchor) return null;
    const from = startOfDay(fromDate);
    let occurrence = startOfDay(anchor);

    if (frequency === "once") return occurrence >= from ? occurrence : null;

    if (frequency === "weekly" || frequency === "fortnightly") {
      const interval = frequency === "weekly" ? 7 : 14;
      if (occurrence < from) {
        const elapsed = daysBetween(occurrence, from);
        const jumps = Math.ceil(elapsed / interval);
        occurrence = addDays(occurrence, jumps * interval);
      }
      return occurrence;
    }

    if (frequency === "monthly") {
      while (occurrence < from) occurrence = addMonthsClamped(occurrence, 1);
      return occurrence;
    }

    if (frequency === "annual") {
      while (occurrence < from) occurrence = addYearsClamped(occurrence, 1);
      return occurrence;
    }

    return occurrence;
  }

  function previousOccurrence(anchorValue, frequency, beforeDate) {
    const anchor = parseIsoDate(anchorValue);
    if (!anchor) return null;
    const before = startOfDay(beforeDate);
    if (frequency === "weekly" || frequency === "fortnightly") {
      const interval = frequency === "weekly" ? 7 : 14;
      const next = occurrenceOnOrAfter(anchorValue, frequency, before);
      return next && next.getTime() === before.getTime() ? addDays(next, -interval) : addDays(next || before, -interval);
    }
    if (frequency === "monthly") {
      const next = occurrenceOnOrAfter(anchorValue, frequency, before);
      return addMonthsClamped(next || before, -1);
    }
    if (frequency === "annual") {
      const next = occurrenceOnOrAfter(anchorValue, frequency, before);
      return addYearsClamped(next || before, -1);
    }
    return anchor < before ? anchor : null;
  }

  function formatDate(date, options = {}) {
    if (!(date instanceof Date) || Number.isNaN(date.getTime())) return "Not set";
    return new Intl.DateTimeFormat(state.settings.locale || "en-AU", {
      weekday: options.weekday === false ? undefined : "short",
      day: "numeric",
      month: "short",
      year: options.year ? "numeric" : undefined
    }).format(date);
  }

  function formatDateShort(date) {
    if (!(date instanceof Date) || Number.isNaN(date.getTime())) return "";
    return new Intl.DateTimeFormat(state.settings.locale || "en-AU", {
      day: "numeric",
      month: "short"
    }).format(date);
  }

  function hydrateState(raw) {
    const next = clone(EMPTY_STATE);
    if (!raw || typeof raw !== "object") return next;
    next.version = APP_VERSION;
    next.settings = { ...next.settings, ...(raw.settings || {}) };
    next.accounts = Array.isArray(raw.accounts) ? raw.accounts.map((account) => ({
      id: account.id || uid("account"),
      name: String(account.name || "Account"),
      type: ["transaction", "savings", "credit", "loan"].includes(account.type) ? account.type : "transaction",
      last4: String(account.last4 || "").slice(-4),
      balance: Math.abs(numberValue(account.balance)),
      pending: Math.abs(numberValue(account.pending)),
      creditLimit: Math.abs(numberValue(account.creditLimit)),
      spendingAccount: Boolean(account.spendingAccount),
      reserve: Boolean(account.reserve),
      updatedAt: account.updatedAt || ""
    })) : [];
    next.bills = Array.isArray(raw.bills) ? raw.bills.map((bill) => ({
      id: bill.id || uid("bill"),
      name: String(bill.name || "Bill"),
      amount: Math.abs(numberValue(bill.amount)),
      frequency: ["weekly", "fortnightly", "monthly", "annual", "once"].includes(bill.frequency) ? bill.frequency : "monthly",
      anchorDate: bill.anchorDate || "",
      category: CATEGORIES.includes(bill.category) ? bill.category : "Other — review",
      enabled: bill.enabled !== false
    })) : [];
    next.transactions = Array.isArray(raw.transactions) ? raw.transactions.map((tx) => ({
      id: tx.id || uid("tx"),
      fingerprint: tx.fingerprint || "",
      accountId: tx.accountId || "",
      date: tx.date || "",
      amount: numberValue(tx.amount),
      description: String(tx.description || ""),
      merchant: String(tx.merchant || canonicalMerchant(tx.description || "")),
      balance: tx.balance === null || tx.balance === undefined || tx.balance === "" ? null : numberValue(tx.balance),
      category: CATEGORIES.includes(tx.category) ? tx.category : categoriseDescription(tx.description || "").category,
      importedAt: tx.importedAt || "",
      sourceFile: tx.sourceFile || ""
    })) : [];
    next.meta = { ...next.meta, ...(raw.meta || {}) };

    const spendingAccounts = next.accounts.filter((account) => account.spendingAccount);
    if (spendingAccounts.length > 1) {
      next.accounts.forEach((account, index) => {
        account.spendingAccount = account.id === spendingAccounts[0].id && index >= 0;
      });
    }
    return next;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? hydrateState(JSON.parse(raw)) : clone(EMPTY_STATE);
    } catch (error) {
      console.error("Could not load local state", error);
      return clone(EMPTY_STATE);
    }
  }

  function saveState({ touch = true } = {}) {
    if (touch) state.meta.lastUpdated = new Date().toISOString();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function getAccount(id) {
    return state.accounts.find((account) => account.id === id) || null;
  }

  function accountIcon(type) {
    return ({ transaction: "$", savings: "◇", credit: "▰", loan: "↘" })[type] || "$";
  }

  function accountTypeLabel(type) {
    return ({ transaction: "Transaction", savings: "Savings", credit: "Credit card", loan: "Loan" })[type] || "Account";
  }

  function accountDisplayBalance(account) {
    if (!account) return 0;
    if (account.type === "credit" || account.type === "loan") return -Math.abs(account.balance);
    return Math.abs(account.balance);
  }

  function getNextPayday(today = new Date()) {
    return occurrenceOnOrAfter(state.settings.paydayAnchor, state.settings.paydayFrequency, today);
  }

  function getPayCycle(today = new Date()) {
    const next = getNextPayday(today);
    if (!next) return { next: null, previous: null, progress: 0, days: null };
    const previous = previousOccurrence(state.settings.paydayAnchor, state.settings.paydayFrequency, next);
    const totalDays = previous ? Math.max(1, daysBetween(previous, next)) : 14;
    const elapsed = previous ? Math.max(0, daysBetween(previous, today)) : 0;
    const progress = Math.min(100, Math.max(0, (elapsed / totalDays) * 100));
    return { next, previous, progress, days: Math.max(0, daysBetween(today, next)) };
  }

  function getUpcomingBills(today = new Date(), throughDate = getNextPayday(today)) {
    if (!throughDate) return [];
    const from = startOfDay(today);
    const through = startOfDay(throughDate);
    return state.bills
      .filter((bill) => bill.enabled && bill.anchorDate && bill.amount > 0)
      .map((bill) => ({ ...bill, nextDate: occurrenceOnOrAfter(bill.anchorDate, bill.frequency, from) }))
      .filter((bill) => bill.nextDate && bill.nextDate <= through)
      .sort((a, b) => a.nextDate - b.nextDate || a.amount - b.amount);
  }

  function computeSummary(today = new Date()) {
    const spendingAccount = state.accounts.find((account) => account.spendingAccount) || null;
    const everydayBalance = spendingAccount ? Math.abs(spendingAccount.balance) : 0;
    const totalCash = state.accounts
      .filter((account) => account.type === "transaction" || account.type === "savings")
      .reduce((sum, account) => sum + Math.abs(account.balance), 0);
    const cardCommitted = state.accounts
      .filter((account) => account.type === "credit")
      .reduce((sum, account) => sum + Math.abs(account.balance) + Math.abs(account.pending || 0), 0);
    const loanDebt = state.accounts
      .filter((account) => account.type === "loan")
      .reduce((sum, account) => sum + Math.abs(account.balance), 0);
    const listedDebt = cardCommitted + loanDebt;
    const netLiquid = totalCash - cardCommitted;
    const payCycle = getPayCycle(today);
    const upcomingBills = getUpcomingBills(today, payCycle.next);
    const billsTotal = upcomingBills.reduce((sum, bill) => sum + Math.abs(bill.amount), 0);
    const cashBeforePayday = everydayBalance - billsTotal;
    const safeToSpend = everydayBalance - billsTotal - cardCommitted - Math.abs(numberValue(state.settings.safetyBuffer));
    return {
      spendingAccount,
      everydayBalance,
      totalCash,
      cardCommitted,
      loanDebt,
      listedDebt,
      netLiquid,
      payCycle,
      upcomingBills,
      billsTotal,
      cashBeforePayday,
      safeToSpend
    };
  }

  function renderAll() {
    const summary = computeSummary();
    renderHero(summary);
    renderMetrics(summary);
    renderPayCycle(summary);
    renderUpcomingBills(summary);
    renderAccountsOverview();
    renderSpending();
    renderBills();
    renderAccountManager();
    renderFooter();
    populateCategorySelect($("billCategory"));
  }

  function renderHero(summary) {
    const amount = $("safeSpendAmount");
    amount.textContent = formatMoney(summary.safeToSpend);
    amount.classList.toggle("negative", summary.safeToSpend < 0);
    $("cashBeforePayday").textContent = formatMoney(summary.cashBeforePayday);
    $("cardCommitted").textContent = formatMoney(summary.cardCommitted);
    $("billsBeforePayday").textContent = formatMoney(summary.billsTotal);

    const status = $("heroStatus");
    status.className = "status-pill";
    if (!summary.spendingAccount || !summary.payCycle.next) {
      status.textContent = "Set up required";
      $("safeSpendSubtitle").textContent = "Import your setup file or add an everyday account and payday.";
      return;
    }

    if (summary.safeToSpend < 0) {
      status.classList.add("bad");
      status.textContent = "Overcommitted";
    } else if (summary.safeToSpend < Math.max(100, numberValue(state.settings.averagePay) * 0.08)) {
      status.classList.add("warn");
      status.textContent = "Keep it tight";
    } else {
      status.classList.add("good");
      status.textContent = "On course";
    }

    const dayText = summary.payCycle.days === 0
      ? "Payday is today"
      : `${summary.payCycle.days} day${summary.payCycle.days === 1 ? "" : "s"} until ${formatDate(summary.payCycle.next, { weekday: false })}`;
    $("safeSpendSubtitle").textContent = `${dayText}. Card commitments and known bills are already reserved.`;
  }

  function renderMetrics(summary) {
    $("metricEveryday").textContent = formatMoney(summary.everydayBalance);
    $("metricEverydayMeta").textContent = summary.spendingAccount
      ? `${summary.spendingAccount.name}${summary.spendingAccount.last4 ? ` •••• ${summary.spendingAccount.last4}` : ""}`
      : "No spending account selected";
    $("metricCash").textContent = formatMoney(summary.totalCash);
    $("metricLiquid").textContent = formatMoney(summary.netLiquid);
    $("metricDebt").textContent = formatMoney(-summary.listedDebt);
  }

  function renderPayCycle(summary) {
    if (!summary.payCycle.next) {
      $("nextPaydayDate").textContent = "Not set";
      $("daysToPayday").textContent = "Add your payday settings";
      $("payProgressFill").style.width = "0%";
      return;
    }
    $("nextPaydayDate").textContent = formatDate(summary.payCycle.next, { year: true });
    $("daysToPayday").textContent = summary.payCycle.days === 0
      ? "Payday today"
      : `${summary.payCycle.days} day${summary.payCycle.days === 1 ? "" : "s"} remaining`;
    $("payProgressFill").style.width = `${summary.payCycle.progress.toFixed(1)}%`;
  }

  function renderUpcomingBills(summary) {
    const target = $("upcomingBillsList");
    if (!summary.upcomingBills.length) {
      target.className = "list-stack empty-state";
      target.textContent = summary.payCycle.next ? "No known bills before payday." : "Set a payday to calculate upcoming bills.";
      return;
    }
    target.className = "list-stack";
    target.innerHTML = summary.upcomingBills.map((bill) => `
      <div class="list-row">
        <div class="row-copy">
          <strong>${escapeHtml(bill.name)}</strong>
          <span>${escapeHtml(formatDate(bill.nextDate, { year: false }))} • ${escapeHtml(capitalise(bill.frequency))}</span>
        </div>
        <div class="row-amount negative">${escapeHtml(formatMoney(-bill.amount))}</div>
      </div>
    `).join("");
  }

  function renderAccountsOverview() {
    const target = $("accountsOverview");
    if (!state.accounts.length) {
      target.className = "account-list empty-state";
      target.textContent = "No accounts added yet.";
      return;
    }
    target.className = "account-list";
    target.innerHTML = state.accounts.map((account) => {
      const extra = account.type === "credit"
        ? `${formatMoney(account.balance)} posted • ${formatMoney(account.pending || 0)} pending`
        : account.type === "loan"
          ? "Liability"
          : account.reserve
            ? "Protected savings"
            : account.spendingAccount
              ? "Safe-to-spend account"
              : accountTypeLabel(account.type);
      return `
        <div class="account-row">
          <div class="account-left">
            <div class="account-icon">${escapeHtml(accountIcon(account.type))}</div>
            <div class="row-copy">
              <strong class="account-name">${escapeHtml(account.name)}</strong>
              <span>${escapeHtml(account.last4 ? `•••• ${account.last4} • ${extra}` : extra)}</span>
            </div>
          </div>
          <div class="account-balance">
            ${escapeHtml(formatMoney(accountDisplayBalance(account)))}
            <small>${escapeHtml(account.updatedAt ? `Updated ${formatDate(parseIsoDate(account.updatedAt.slice(0, 10)), { weekday: false })}` : "Manual snapshot")}</small>
          </div>
        </div>
      `;
    }).join("");
  }

  function transactionDate(tx) {
    return parseIsoDate(tx.date);
  }

  function getSpendingTransactions(rangeValue) {
    const now = startOfDay(new Date());
    const minDate = rangeValue === "all" ? null : addDays(now, -Number(rangeValue));
    return state.transactions.filter((tx) => {
      const account = getAccount(tx.accountId);
      const date = transactionDate(tx);
      if (!account || !date) return false;
      if (!(account.type === "transaction" || account.type === "credit")) return false;
      if (tx.amount >= 0) return false;
      if (NON_SPENDING_CATEGORIES.has(tx.category)) return false;
      if (minDate && date < minDate) return false;
      return true;
    });
  }

  function renderSpending() {
    const range = $("spendingRange").value;
    const transactions = getSpendingTransactions(range);
    const total = transactions.reduce((sum, tx) => sum + Math.abs(tx.amount), 0);
    $("spendingTotal").textContent = `${formatMoney(total)} spent`;
    $("spendingMeta").textContent = transactions.length
      ? `${transactions.length} purchase${transactions.length === 1 ? "" : "s"} across ${range === "all" ? "all imported data" : `${range} days`}. Internal transfers and debt repayments are excluded.`
      : "Import transactions to see category trends.";

    const categoryTotals = new Map();
    transactions.forEach((tx) => categoryTotals.set(tx.category, (categoryTotals.get(tx.category) || 0) + Math.abs(tx.amount)));
    const categoryRows = [...categoryTotals.entries()].sort((a, b) => b[1] - a[1]);
    const categoryTarget = $("categoryBars");
    if (!categoryRows.length) {
      categoryTarget.className = "bar-list empty-state";
      categoryTarget.textContent = "No categorised spending yet.";
    } else {
      const max = categoryRows[0][1];
      categoryTarget.className = "bar-list";
      categoryTarget.innerHTML = categoryRows.slice(0, 12).map(([category, amount]) => `
        <div class="bar-row">
          <div class="bar-label">${escapeHtml(category)}</div>
          <div class="bar-track"><div class="bar-fill" style="width:${Math.max(2, (amount / max) * 100).toFixed(1)}%"></div></div>
          <div class="bar-value">${escapeHtml(formatMoney(amount))}</div>
        </div>
      `).join("");
    }

    const merchantTotals = new Map();
    transactions.forEach((tx) => merchantTotals.set(tx.merchant || "Unknown", (merchantTotals.get(tx.merchant || "Unknown") || 0) + Math.abs(tx.amount)));
    const merchantRows = [...merchantTotals.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10);
    const merchantTarget = $("merchantList");
    if (!merchantRows.length) {
      merchantTarget.className = "list-stack empty-state";
      merchantTarget.textContent = "No merchant data yet.";
    } else {
      merchantTarget.className = "list-stack";
      merchantTarget.innerHTML = merchantRows.map(([merchant, amount], index) => `
        <div class="merchant-row">
          <div class="row-copy">
            <strong>${index + 1}. ${escapeHtml(merchant)}</strong>
            <span>${escapeHtml(transactions.filter((tx) => (tx.merchant || "Unknown") === merchant).length)} transaction(s)</span>
          </div>
          <div class="row-amount">${escapeHtml(formatMoney(amount))}</div>
        </div>
      `).join("");
    }

    const review = state.transactions
      .filter((tx) => tx.category.endsWith("review") && tx.amount < 0)
      .sort((a, b) => (b.date || "").localeCompare(a.date || ""));
    $("reviewCountBadge").textContent = String(review.length);
    const reviewTarget = $("reviewTransactions");
    if (!review.length) {
      reviewTarget.className = "review-list empty-state";
      reviewTarget.textContent = "Nothing waiting for review.";
    } else {
      reviewTarget.className = "review-list";
      reviewTarget.innerHTML = review.slice(0, 50).map((tx) => `
        <div class="review-row">
          <div class="review-top">
            <div class="review-description">${escapeHtml(tx.description)}</div>
            <div class="row-amount negative">${escapeHtml(formatMoney(tx.amount))}</div>
          </div>
          <div class="review-meta">${escapeHtml(formatDate(transactionDate(tx), { weekday: false, year: true }))} • ${escapeHtml(getAccount(tx.accountId)?.name || "Unknown account")}</div>
          <select class="field-input review-select" data-review-tx="${escapeHtml(tx.id)}" aria-label="Choose category for transaction">
            ${categoryOptions(tx.category)}
          </select>
        </div>
      `).join("");
      $$('[data-review-tx]', reviewTarget).forEach((select) => {
        select.addEventListener("change", () => {
          const tx = state.transactions.find((item) => item.id === select.dataset.reviewTx);
          if (!tx) return;
          tx.category = select.value;
          saveState();
          renderAll();
          showToast("Transaction category saved.");
        });
      });
    }
  }

  function renderBills() {
    const target = $("billList");
    if (!state.bills.length) {
      target.className = "bill-list empty-state";
      target.textContent = "No bills added yet.";
      return;
    }
    const today = new Date();
    const bills = state.bills.map((bill) => ({ ...bill, nextDate: occurrenceOnOrAfter(bill.anchorDate, bill.frequency, today) }))
      .sort((a, b) => {
        if (!a.nextDate) return 1;
        if (!b.nextDate) return -1;
        return a.nextDate - b.nextDate;
      });
    target.className = "bill-list";
    target.innerHTML = bills.map((bill) => `
      <div class="bill-row ${bill.enabled ? "" : "disabled-row"}">
        <div class="bill-left">
          <div class="bill-icon">${escapeHtml(bill.enabled ? "✓" : "○")}</div>
          <div class="row-copy">
            <strong class="bill-name">${escapeHtml(bill.name)}</strong>
            <span>${escapeHtml(capitalise(bill.frequency))} • ${escapeHtml(bill.nextDate ? `Next ${formatDate(bill.nextDate, { year: false })}` : "No future occurrence")} • ${escapeHtml(bill.category)}</span>
          </div>
        </div>
        <div class="bill-row-actions">
          <div class="bill-amount">${escapeHtml(formatMoney(-bill.amount))}<small>${bill.enabled ? "Forecasting" : "Paused"}</small></div>
          <button class="small-action" type="button" data-edit-bill="${escapeHtml(bill.id)}" aria-label="Edit ${escapeHtml(bill.name)}">✎</button>
          <button class="small-action delete" type="button" data-delete-bill="${escapeHtml(bill.id)}" aria-label="Delete ${escapeHtml(bill.name)}">×</button>
        </div>
      </div>
    `).join("");

    $$('[data-edit-bill]', target).forEach((button) => button.addEventListener("click", () => openBillModal(button.dataset.editBill)));
    $$('[data-delete-bill]', target).forEach((button) => button.addEventListener("click", () => deleteBill(button.dataset.deleteBill)));
  }

  function renderAccountManager() {
    const target = $("accountManager");
    if (!state.accounts.length) {
      target.className = "account-manager empty-state";
      target.textContent = "No accounts added yet.";
      return;
    }
    target.className = "account-manager";
    target.innerHTML = state.accounts.map((account) => `
      <div class="manager-row">
        <div class="account-left">
          <div class="account-icon">${escapeHtml(accountIcon(account.type))}</div>
          <div class="row-copy">
            <strong>${escapeHtml(account.name)}</strong>
            <span>${escapeHtml(accountTypeLabel(account.type))}${account.last4 ? ` •••• ${escapeHtml(account.last4)}` : ""}${account.spendingAccount ? " • Spending account" : ""}${account.reserve ? " • Protected" : ""}</span>
          </div>
        </div>
        <div class="manager-actions">
          <button class="small-action" type="button" data-edit-account="${escapeHtml(account.id)}" aria-label="Edit ${escapeHtml(account.name)}">✎</button>
          <button class="small-action delete" type="button" data-delete-account="${escapeHtml(account.id)}" aria-label="Delete ${escapeHtml(account.name)}">×</button>
        </div>
      </div>
    `).join("");

    $$('[data-edit-account]', target).forEach((button) => button.addEventListener("click", () => openAccountModal(button.dataset.editAccount)));
    $$('[data-delete-account]', target).forEach((button) => button.addEventListener("click", () => deleteAccount(button.dataset.deleteAccount)));
  }

  function renderFooter() {
    const text = $("lastUpdatedText");
    if (!state.meta.lastUpdated) {
      text.textContent = "No snapshot loaded";
      return;
    }
    const date = new Date(state.meta.lastUpdated);
    text.textContent = `Updated ${new Intl.DateTimeFormat(state.settings.locale || "en-AU", {
      day: "numeric",
      month: "short",
      hour: "numeric",
      minute: "2-digit"
    }).format(date)}`;
  }

  function capitalise(value) {
    const text = String(value || "");
    return text ? text[0].toUpperCase() + text.slice(1) : text;
  }

  function populateCategorySelect(select, selected = "Other — review") {
    if (!select) return;
    select.innerHTML = categoryOptions(selected);
  }

  function categoryOptions(selected) {
    return CATEGORIES.map((category) => `<option value="${escapeHtml(category)}" ${category === selected ? "selected" : ""}>${escapeHtml(category)}</option>`).join("");
  }

  function switchTab(tabName) {
    $$(".tab-btn").forEach((button) => button.classList.toggle("active", button.dataset.tab === tabName));
    $$(".tab-panel").forEach((panel) => panel.classList.toggle("active", panel.id === `tab-${tabName}`));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function showDialog(dialog) {
    if (!dialog) return;
    $("modalBackdrop").classList.remove("hidden");
    dialog.showModal();
  }

  function hideDialog(dialog) {
    if (!dialog) return;
    if (dialog.open) dialog.close();
    if (!$$('dialog[open]').length) $("modalBackdrop").classList.add("hidden");
  }

  function showToast(message) {
    const toast = $("toast");
    toast.textContent = message;
    toast.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.add("hidden"), 3200);
  }

  function openAccountModal(accountId = "") {
    const account = accountId ? getAccount(accountId) : null;
    $("accountModalTitle").textContent = account ? "Edit account" : "Add account";
    $("accountEditId").value = account?.id || "";
    $("accountName").value = account?.name || "";
    $("accountType").value = account?.type || "transaction";
    $("accountLast4").value = account?.last4 || "";
    $("accountBalance").value = account?.balance ?? 0;
    $("accountPending").value = account?.pending ?? 0;
    $("accountCreditLimit").value = account?.creditLimit ?? 0;
    $("accountSpendingToggle").checked = Boolean(account?.spendingAccount);
    $("accountReserveToggle").checked = Boolean(account?.reserve);
    updateAccountModalFields();
    showDialog($("accountModal"));
  }

  function updateAccountModalFields() {
    const type = $("accountType").value;
    const isCredit = type === "credit";
    $("pendingFieldWrap").classList.toggle("hidden", !isCredit);
    $("creditLimitFieldWrap").classList.toggle("hidden", !isCredit);
    $("balanceFieldLabel").textContent = type === "credit" || type === "loan" ? "Amount owing" : "Balance";
    $("accountSpendingToggle").disabled = type !== "transaction";
    if (type !== "transaction") $("accountSpendingToggle").checked = false;
    $("accountReserveToggle").disabled = !(type === "transaction" || type === "savings");
    if (type === "credit" || type === "loan") $("accountReserveToggle").checked = false;
  }

  function saveAccountFromModal() {
    const name = $("accountName").value.trim();
    if (!name) {
      showToast("Give the account a name first.");
      return;
    }
    const editId = $("accountEditId").value;
    const account = editId ? getAccount(editId) : null;
    const type = $("accountType").value;
    const payload = {
      id: account?.id || uid("account"),
      name,
      type,
      last4: $("accountLast4").value.replace(/\D/g, "").slice(-4),
      balance: Math.abs(numberValue($("accountBalance").value)),
      pending: type === "credit" ? Math.abs(numberValue($("accountPending").value)) : 0,
      creditLimit: type === "credit" ? Math.abs(numberValue($("accountCreditLimit").value)) : 0,
      spendingAccount: type === "transaction" && $("accountSpendingToggle").checked,
      reserve: (type === "transaction" || type === "savings") && $("accountReserveToggle").checked,
      updatedAt: new Date().toISOString()
    };
    if (payload.spendingAccount) state.accounts.forEach((item) => { item.spendingAccount = false; });
    if (account) Object.assign(account, payload);
    else state.accounts.push(payload);
    saveState();
    hideDialog($("accountModal"));
    renderAll();
    showToast(account ? "Account updated." : "Account added.");
  }

  function deleteAccount(accountId) {
    const account = getAccount(accountId);
    if (!account) return;
    const linkedTransactions = state.transactions.filter((tx) => tx.accountId === accountId).length;
    const warning = linkedTransactions
      ? `Delete ${account.name} and its ${linkedTransactions} imported transaction(s)?`
      : `Delete ${account.name}?`;
    if (!window.confirm(warning)) return;
    state.accounts = state.accounts.filter((item) => item.id !== accountId);
    state.transactions = state.transactions.filter((tx) => tx.accountId !== accountId);
    saveState();
    renderAll();
    showToast("Account deleted.");
  }

  function openBalanceModal() {
    const target = $("balanceEditor");
    if (!state.accounts.length) {
      showToast("Add an account first.");
      return;
    }
    target.innerHTML = state.accounts.map((account) => {
      const isCredit = account.type === "credit";
      return `
        <div class="balance-row" data-balance-account="${escapeHtml(account.id)}">
          <div class="row-copy">
            <strong>${escapeHtml(account.name)}</strong>
            <span>${escapeHtml(accountTypeLabel(account.type))}${account.last4 ? ` •••• ${escapeHtml(account.last4)}` : ""}</span>
          </div>
          <div class="balance-row-fields ${isCredit ? "" : "one"}">
            <label class="balance-mini-label">${isCredit || account.type === "loan" ? "Owing" : "Balance"}
              <input class="balance-mini-input" data-balance-value type="number" step="0.01" inputmode="decimal" value="${escapeHtml(account.balance)}" />
            </label>
            ${isCredit ? `<label class="balance-mini-label">Pending<input class="balance-mini-input" data-pending-value type="number" step="0.01" inputmode="decimal" value="${escapeHtml(account.pending || 0)}" /></label>` : ""}
          </div>
        </div>
      `;
    }).join("");
    showDialog($("balanceModal"));
  }

  function saveBalances() {
    $$('[data-balance-account]', $("balanceEditor")).forEach((row) => {
      const account = getAccount(row.dataset.balanceAccount);
      if (!account) return;
      account.balance = Math.abs(numberValue(row.querySelector("[data-balance-value]")?.value));
      if (account.type === "credit") account.pending = Math.abs(numberValue(row.querySelector("[data-pending-value]")?.value));
      account.updatedAt = new Date().toISOString();
    });
    saveState();
    hideDialog($("balanceModal"));
    renderAll();
    showToast("Balances updated.");
  }

  function openBillModal(billId = "") {
    const bill = billId ? state.bills.find((item) => item.id === billId) : null;
    $("billModalTitle").textContent = bill ? "Edit recurring bill" : "Add recurring bill";
    $("billEditId").value = bill?.id || "";
    $("billName").value = bill?.name || "";
    $("billAmount").value = bill?.amount ?? 0;
    $("billFrequency").value = bill?.frequency || "monthly";
    $("billAnchorDate").value = bill?.anchorDate || toIsoDate(new Date());
    populateCategorySelect($("billCategory"), bill?.category || "Other — review");
    $("billEnabled").checked = bill?.enabled !== false;
    showDialog($("billModal"));
  }

  function saveBillFromModal() {
    const name = $("billName").value.trim();
    const amount = Math.abs(numberValue($("billAmount").value));
    const anchorDate = $("billAnchorDate").value;
    if (!name || !amount || !anchorDate) {
      showToast("Add the bill name, amount and a known due date.");
      return;
    }
    const editId = $("billEditId").value;
    const bill = editId ? state.bills.find((item) => item.id === editId) : null;
    const payload = {
      id: bill?.id || uid("bill"),
      name,
      amount,
      frequency: $("billFrequency").value,
      anchorDate,
      category: $("billCategory").value,
      enabled: $("billEnabled").checked
    };
    if (bill) Object.assign(bill, payload);
    else state.bills.push(payload);
    saveState();
    hideDialog($("billModal"));
    renderAll();
    showToast(bill ? "Bill updated." : "Bill added.");
  }

  function deleteBill(billId) {
    const bill = state.bills.find((item) => item.id === billId);
    if (!bill || !window.confirm(`Delete ${bill.name}?`)) return;
    state.bills = state.bills.filter((item) => item.id !== billId);
    saveState();
    renderAll();
    showToast("Bill deleted.");
  }

  function openPaydayModal() {
    $("paydayAnchor").value = state.settings.paydayAnchor || toIsoDate(new Date());
    $("paydayFrequency").value = state.settings.paydayFrequency || "fortnightly";
    $("averagePay").value = state.settings.averagePay || 0;
    $("safetyBuffer").value = state.settings.safetyBuffer || 0;
    showDialog($("paydayModal"));
  }

  function savePayday() {
    if (!$("paydayAnchor").value) {
      showToast("Choose a known payday.");
      return;
    }
    state.settings.paydayAnchor = $("paydayAnchor").value;
    state.settings.paydayFrequency = $("paydayFrequency").value;
    state.settings.averagePay = Math.abs(numberValue($("averagePay").value));
    state.settings.safetyBuffer = Math.abs(numberValue($("safetyBuffer").value));
    saveState();
    hideDialog($("paydayModal"));
    renderAll();
    showToast("Pay cycle updated.");
  }

  function parseCsv(text) {
    const rows = [];
    let row = [];
    let field = "";
    let quoted = false;
    const source = String(text || "").replace(/^\uFEFF/, "");

    for (let index = 0; index < source.length; index += 1) {
      const char = source[index];
      if (quoted) {
        if (char === '"' && source[index + 1] === '"') {
          field += '"';
          index += 1;
        } else if (char === '"') {
          quoted = false;
        } else {
          field += char;
        }
      } else if (char === '"') {
        quoted = true;
      } else if (char === ",") {
        row.push(field);
        field = "";
      } else if (char === "\n") {
        row.push(field.replace(/\r$/, ""));
        if (row.some((cell) => cell.trim() !== "")) rows.push(row);
        row = [];
        field = "";
      } else {
        field += char;
      }
    }
    row.push(field.replace(/\r$/, ""));
    if (row.some((cell) => cell.trim() !== "")) rows.push(row);
    return rows;
  }

  function detectCsvType(rows) {
    const descriptions = rows.slice(0, 20).map((row) => String(row[2] || "").toUpperCase()).join(" ");
    const fourthValues = rows.slice(0, 20).map((row) => String(row[3] || "").trim());
    if (/MONEY WE LENT YOU|REPAYMENT\/PAYMENT|INTEREST CHARGED/.test(descriptions)) return "loan";
    if (fourthValues.every((value) => !value)) return "credit";
    if (/BONUS INTEREST|CREDIT INTEREST/.test(descriptions) && !/SALARY|CARD|BPAY/.test(descriptions)) return "savings";
    return "transaction";
  }

  function canonicalMerchant(description) {
    const result = categoriseDescription(description);
    if (result.merchant !== "Unknown") return result.merchant;
    let text = String(description || "")
      .replace(/\bCard xx\d{4}.*$/i, "")
      .replace(/\bValue Date:.*$/i, "")
      .replace(/\bNetBank.*$/i, "")
      .replace(/\bCommBank app.*$/i, "")
      .replace(/\b[A-Z]{2,3} ##.*$/i, "")
      .replace(/\s+/g, " ")
      .trim();
    if (text.length > 36) text = text.slice(0, 36).trim();
    return text || "Unknown";
  }

  function categoriseDescription(description, account = null, amount = 0) {
    const upper = ` ${String(description || "").toUpperCase().replace(/\s+/g, " ")} `;

    if (account?.type === "loan") {
      if (amount > 0 || upper.includes("REPAYMENT/PAYMENT")) return { category: "Debt repayment", merchant: account.name || "Loan repayment" };
      return { category: "Fees & interest", merchant: account.name || "Loan" };
    }

    const knownAccounts = state?.accounts || [];
    const ownLast4 = knownAccounts.map((item) => item.last4).filter(Boolean);
    const ownTransfer = ownLast4.some((last4) => upper.includes(`XX${last4}`));
    if (ownTransfer && /TRANSFER|PAYMENT/.test(upper)) {
      const target = knownAccounts.find((item) => item.last4 && upper.includes(`XX${item.last4}`));
      if (target?.type === "loan") return { category: "Debt repayment", merchant: target.name };
      if (target?.type === "savings") return { category: "Savings", merchant: target.name };
      return { category: "Internal transfer", merchant: target?.name || "Own account transfer" };
    }

    for (const rule of CATEGORY_RULES) {
      if (rule.tokens.some((token) => upper.includes(token))) return { category: rule.category, merchant: rule.merchant };
    }

    if (/FAST TRANSFER FROM|TRANSFER FROM/.test(upper) && amount > 0) return { category: "Internal transfer", merchant: "Transfer received" };
    if (/TRANSFER TO|TRANSFER FROM/.test(upper)) return { category: "Other — review", merchant: "Transfer" };
    return { category: "Other — review", merchant: "Unknown" };
  }

  async function prepareImportFiles(fileList) {
    selectedImportFiles = [];
    for (const file of fileList) {
      const text = await file.text();
      const rows = parseCsv(text).filter((row) => parseCbaDate(row[0]));
      if (!rows.length) continue;
      selectedImportFiles.push({
        file,
        text,
        rows,
        detectedType: detectCsvType(rows),
        accountId: ""
      });
    }

    if (!selectedImportFiles.length) {
      showToast("I could not find CBA-style transaction rows in those files.");
      return;
    }
    renderImportAssignments();
    showDialog($("importModal"));
  }

  function renderImportAssignments() {
    const target = $("importFileAssignments");
    target.innerHTML = selectedImportFiles.map((entry, index) => {
      const compatible = state.accounts.filter((account) => {
        if (entry.detectedType === "savings") return account.type === "savings" || account.type === "transaction";
        return account.type === entry.detectedType;
      });
      const preview = entry.rows.slice(0, 2).map((row) => `${row[0]} • ${row[1]} • ${row[2]}`).join(" | ");
      return `
        <div class="import-assignment">
          <div class="import-file-name">${escapeHtml(entry.file.name)}</div>
          <div class="import-preview">Detected: ${escapeHtml(accountTypeLabel(entry.detectedType))} • ${entry.rows.length} row(s)<br>${escapeHtml(preview)}</div>
          <select class="field-input" data-import-account="${index}">
            <option value="">Choose account…</option>
            ${compatible.map((account) => `<option value="${escapeHtml(account.id)}">${escapeHtml(account.name)}${account.last4 ? ` •••• ${escapeHtml(account.last4)}` : ""}</option>`).join("")}
          </select>
        </div>
      `;
    }).join("");
    $$('[data-import-account]', target).forEach((select) => {
      select.addEventListener("change", () => {
        const entry = selectedImportFiles[Number(select.dataset.importAccount)];
        if (entry) entry.accountId = select.value;
      });
    });
  }

  function importSelectedFiles() {
    if (selectedImportFiles.some((entry) => !entry.accountId)) {
      showToast("Assign every file to an account first.");
      return;
    }

    const existingFingerprints = new Set(state.transactions.map((tx) => tx.fingerprint).filter(Boolean));
    let imported = 0;
    let skipped = 0;
    const now = new Date().toISOString();

    selectedImportFiles.forEach((entry) => {
      const account = getAccount(entry.accountId);
      if (!account) return;
      const duplicateCounts = new Map();
      const parsed = entry.rows.map((row) => {
        const dateObject = parseCbaDate(row[0]);
        const amount = numberValue(row[1]);
        const description = String(row[2] || "").trim();
        const balanceRaw = String(row[3] || "").trim();
        const balance = balanceRaw ? numberValue(balanceRaw) : null;
        const base = `${account.id}|${toIsoDate(dateObject)}|${amount.toFixed(2)}|${description}`;
        const ordinal = (duplicateCounts.get(base) || 0) + 1;
        duplicateCounts.set(base, ordinal);
        const fingerprint = `${base}|${ordinal}`;
        const categoryInfo = categoriseDescription(description, account, amount);
        return {
          id: uid("tx"),
          fingerprint,
          accountId: account.id,
          date: toIsoDate(dateObject),
          amount,
          description,
          merchant: categoryInfo.merchant === "Unknown" ? canonicalMerchant(description) : categoryInfo.merchant,
          balance,
          category: categoryInfo.category,
          importedAt: now,
          sourceFile: entry.file.name
        };
      });

      parsed.forEach((tx) => {
        if (existingFingerprints.has(tx.fingerprint)) {
          skipped += 1;
          return;
        }
        state.transactions.push(tx);
        existingFingerprints.add(tx.fingerprint);
        imported += 1;
      });

      const newestWithBalance = parsed.find((tx) => tx.balance !== null);
      if (newestWithBalance) account.balance = Math.abs(newestWithBalance.balance);
      account.updatedAt = now;
    });

    state.meta.lastImport = now;
    saveState();
    hideDialog($("importModal"));
    selectedImportFiles = [];
    $("csvFileInput").value = "";
    renderAll();
    const summary = `${imported} transaction${imported === 1 ? "" : "s"} imported${skipped ? `, ${skipped} duplicate${skipped === 1 ? "" : "s"} skipped` : ""}.`;
    $("importSummary").textContent = summary;
    $("importSummary").classList.remove("hidden");
    showToast(summary);
  }

  function exportBackup() {
    const payload = {
      ...state,
      exportedAt: new Date().toISOString(),
      app: "Money Cockpit"
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `money-cockpit-backup-${toIsoDate(new Date())}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast("Backup exported. Store it somewhere private.");
  }

  async function restoreBackup(file) {
    try {
      const parsed = JSON.parse(await file.text());
      if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.accounts)) throw new Error("Invalid backup structure");
      if (state.accounts.length || state.transactions.length) {
        const confirmed = window.confirm("Replace all current local data with this setup/backup file?");
        if (!confirmed) return;
      }
      state = hydrateState(parsed);
      state.meta.lastUpdated = new Date().toISOString();
      saveState({ touch: false });
      renderAll();
      showToast("Setup restored. Your cockpit is ready.");
    } catch (error) {
      console.error(error);
      showToast("That file does not look like a Money Cockpit backup.");
    } finally {
      $("restoreFileInput").value = "";
    }
  }

  function clearData() {
    if (!window.confirm("Erase every locally stored account, bill and transaction from this browser? This cannot be undone without a backup.")) return;
    state = clone(EMPTY_STATE);
    localStorage.removeItem(STORAGE_KEY);
    renderAll();
    showToast("Local money data erased.");
  }

  function registerServiceWorker() {
    if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
      navigator.serviceWorker.register("service-worker.js").catch((error) => console.warn("Service worker registration failed", error));
    }
  }

  function wireEvents() {
    $$(".tab-btn").forEach((button) => button.addEventListener("click", () => switchTab(button.dataset.tab)));
    $$('[data-go-tab]').forEach((button) => button.addEventListener("click", () => switchTab(button.dataset.goTab)));

    $("quickImportBtn").addEventListener("click", () => $("csvFileInput").click());
    $("dataImportBtn").addEventListener("click", () => $("csvFileInput").click());
    $("csvFileInput").addEventListener("change", (event) => prepareImportFiles([...event.target.files]));
    $("confirmImportBtn").addEventListener("click", importSelectedFiles);

    $("quickBalanceBtn").addEventListener("click", openBalanceModal);
    $("saveBalancesBtn").addEventListener("click", saveBalances);

    $("overviewAddAccountBtn").addEventListener("click", () => openAccountModal());
    $("dataAddAccountBtn").addEventListener("click", () => openAccountModal());
    $("accountType").addEventListener("change", updateAccountModalFields);
    $("saveAccountBtn").addEventListener("click", saveAccountFromModal);

    $("addBillBtn").addEventListener("click", () => openBillModal());
    $("saveBillBtn").addEventListener("click", saveBillFromModal);

    $("editPaydayBtn").addEventListener("click", openPaydayModal);
    $("savePaydayBtn").addEventListener("click", savePayday);

    $("spendingRange").addEventListener("change", renderSpending);

    $("exportBackupBtn").addEventListener("click", exportBackup);
    $("restoreBackupBtn").addEventListener("click", () => $("restoreFileInput").click());
    $("restoreFileInput").addEventListener("change", (event) => event.target.files[0] && restoreBackup(event.target.files[0]));
    $("clearDataBtn").addEventListener("click", clearData);

    $("privacyBadge").addEventListener("click", () => showDialog($("privacyModal")));

    $$('dialog').forEach((dialog) => {
      dialog.addEventListener("close", () => {
        if (!$$('dialog[open]').length) $("modalBackdrop").classList.add("hidden");
      });
    });
    $("modalBackdrop").addEventListener("click", () => {
      const open = $$('dialog[open]').at(-1);
      if (open) hideDialog(open);
    });
  }

  wireEvents();
  renderAll();
  registerServiceWorker();
})();
