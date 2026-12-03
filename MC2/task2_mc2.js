/* ==========================================
   task2_mc2.js
   MIDTERM CONTROL 2 • TASK 2: GDP & NATIONAL ACCOUNTS (SANKEY)
   AlmaU SDTE 2026 • Economics RUS
   81 Students • Personalized Balanced National Accounts + Distractors
   Bilingual (EN/RU) • Interactive Sankey Flow Builder & Auto-Grader (One-Time Lock)
   ========================================== */

let mc2SankeyChart = null;
let mc2GoogleChartsReady = false;

function initGoogleChartsForTask2() {
    const loadPackage = () => {
        if (typeof google !== 'undefined' && google.charts) {
            google.charts.load('current', { packages: ['sankey'] });
            google.charts.setOnLoadCallback(() => {
                mc2GoogleChartsReady = true;
            });
        }
    };

    if (typeof google !== 'undefined' && google.charts) {
        loadPackage();
    } else if (!document.getElementById('google-charts-loader-script')) {
        const script = document.createElement('script');
        script.id = 'google-charts-loader-script';
        script.src = 'https://www.gstatic.com/charts/loader.js';
        script.onload = loadPackage;
        document.head.appendChild(script);
    }
}

initGoogleChartsForTask2();

// Генератор персонального сбалансированного набора данных для каждого студента (81 вариант)
function getStudentGDPDataMC2(studentIdx) {
    const effectiveIdx = typeof getEffectiveVariantSeedMC2 === 'function'
        ? getEffectiveVariantSeedMC2(studentIdx)
        : studentIdx;
    const s = effectiveIdx + 1;

    // 1. ДОХОДНЫЙ МЕТОД (Income Approach / GDI)
    const wages = 340 + ((s * 23) % 160);
    const rent = 45 + ((s * 11) % 45);
    const interest = 40 + ((s * 13) % 40);
    const proprietors = 65 + ((s * 17) % 55);
    const dividends = 55 + ((s * 19) % 45);
    const retainedEarnings = 70 + ((s * 29) % 60);
    const corpTax = 45 + ((s * 7) % 35);
    const indirectTaxes = 75 + ((s * 31) % 55);
    const depreciation = 60 + ((s * 37) % 50);
    const netForeignFactor = 20 + ((s * 5) % 30);

    const exactGDP = wages + rent + interest + proprietors + dividends + retainedEarnings + corpTax + indirectTaxes + depreciation + netForeignFactor;

    // 2. РАСХОДНЫЙ МЕТОД (Expenditure Approach / GDP) — строго равен exactGDP с Чистыми инвестициями (I_net)
    const consumption = Math.round(exactGDP * 0.56);
    const govPurchases = Math.round(exactGDP * 0.19);
    const netExports = 15 + ((s * 9) % 35);
    const netInvestment = exactGDP - consumption - govPurchases - netExports;

    // 3. ЛОВУШКИ / СТАТЬИ, НЕ ВХОДЯЩИЕ В ВВП (Exclude / Not in GDP)
    const socialTransfers = 85 + ((s * 14) % 50);
    const budgetDeficit = 35 + ((s * 16) % 40);
    const publicDebt = 420 + ((s * 41) % 250);
    const householdSavings = 95 + ((s * 21) % 65);
    const stockResales = 110 + ((s * 27) % 80);

    const items = [
        { id: "wages", val: wages, cat: ["income"], allowDualIE: false, en: "Compensation of Employees (Wages & Salaries)", ru: "Заработная плата наёмных работников" },
        { id: "rent", val: rent, cat: ["income"], allowDualIE: false, en: "Rental Income of Persons", ru: "Рентный доход" },
        { id: "interest", val: interest, cat: ["income"], allowDualIE: false, en: "Net Interest Income", ru: "Процентный доход" },
        { id: "proprietors", val: proprietors, cat: ["income"], allowDualIE: false, en: "Proprietors' Income (Unincorporated Business)", ru: "Доход от собственности (некорпоративный сектор)" },
        { id: "dividends", val: dividends, cat: ["income"], allowDualIE: false, en: "Corporate Dividends Paid", ru: "Дивиденды корпораций" },
        { id: "retained", val: retainedEarnings, cat: ["income"], allowDualIE: false, en: "Undistributed Corporate Profits (Retained Earnings)", ru: "Нераспределённая прибыль корпораций" },
        { id: "corptax", val: corpTax, cat: ["income"], allowDualIE: false, en: "Corporate Income Taxes (CIT)", ru: "Налог на прибыль корпораций (КПН)" },
        { id: "indtax", val: indirectTaxes, cat: ["income"], allowDualIE: false, en: "Indirect Business Taxes (Sales & Excise Taxes)", ru: "Косвенные налоги на бизнес" },
        { id: "depr", val: depreciation, cat: ["income", "expenditure"], allowDualIE: true, en: "Depreciation (Consumption of Fixed Capital)", ru: "Амортизация основного капитала" },
        { id: "nffi", val: netForeignFactor, cat: ["income"], allowDualIE: false, en: "Net Foreign Factor Income (NFFI)", ru: "Чистые факторные доходы из-за рубежа" },

        { id: "cons", val: consumption, cat: ["expenditure"], allowDualIE: false, en: "Personal Consumption Expenditures (C)", ru: "Потребительские расходы домохозяйств (C)" },
        { id: "inv", val: netInvestment, cat: ["expenditure"], allowDualIE: false, en: "Net Private Domestic Investment (I_net)", ru: "Чистые частные внутренние инвестиции (I_net)" },
        { id: "gov", val: govPurchases, cat: ["expenditure"], allowDualIE: false, en: "Government Purchases of Goods & Services (G)", ru: "Государственные закупки товаров и услуг (G)" },
        { id: "nx", val: netExports, cat: ["expenditure"], allowDualIE: false, en: "Net Exports (NX = Exports − Imports)", ru: "Чистый экспорт (NX = Экспорт − Импорт)" },

        { id: "transfers", val: socialTransfers, cat: ["exclude"], allowDualIE: false, en: "Government Social Transfers & Pensions", ru: "Государственные социальные выплаты и пенсии" },
        { id: "deficit", val: budgetDeficit, cat: ["exclude"], allowDualIE: false, en: "Annual Government Budget Deficit", ru: "Годовой дефицит государственного бюджета" },
        { id: "debt", val: publicDebt, cat: ["exclude"], allowDualIE: false, en: "Accumulated National Public Debt", ru: "Накопленный государственный долг" },
        { id: "savings", val: householdSavings, cat: ["exclude"], allowDualIE: false, en: "Personal Household Savings", ru: "Личные сбережения домохозяйств" },
        { id: "resales", val: stockResales, cat: ["exclude"], allowDualIE: false, en: "Stock Market Resales & Used Housing Purchases", ru: "Перепродажа акций и покупка подержанного жилья" }
    ];

    const pseudoRandom = (seed) => {
        let x = Math.sin(seed * 73.133) * 31415.9265;
        return x - Math.floor(x);
    };

    let shuffled = [...items];
    for (let i = shuffled.length - 1; i > 0; i--) {
        let j = Math.floor(pseudoRandom(s * 131 + i * 17) * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    return {
        exactGDP,
        items: shuffled
    };
}

// Сохраняем выбор студента и статус блокировки по каждому варианту
const mc2Task2Selections = {};
const mc2Task2Locked = {};

function getSelectedTask2Cats(studentIdx, itemId) {
    const map = mc2Task2Selections[studentIdx] || {};
    const raw = map[itemId];
    if (Array.isArray(raw)) return raw;
    if (typeof raw === 'string' && raw) return [raw];
    return [];
}

function toggleTask2Choice(studentIdx, itemId, catName, allowDualIE = false) {
    if (mc2Task2Locked[studentIdx]) return;

    if (!mc2Task2Selections[studentIdx]) {
        mc2Task2Selections[studentIdx] = {};
    }
    let current = [...getSelectedTask2Cats(studentIdx, itemId)];

    if (catName === 'exclude') {
        current = current.includes('exclude') ? [] : ['exclude'];
    } else if (allowDualIE && (catName === 'income' || catName === 'expenditure')) {
        current = current.filter(c => c !== 'exclude');
        if (current.includes(catName)) {
            current = current.filter(c => c !== catName);
        } else {
            current.push(catName);
        }
    } else {
        current = current.includes(catName) ? [] : [catName];
    }

    mc2Task2Selections[studentIdx][itemId] = current;

    ['income', 'expenditure', 'exclude'].forEach(c => {
        const el = document.querySelector(`input[name="t2-${itemId}-${c}"]`);
        if (el) el.checked = current.includes(c);
    });
}

function applyTask2LockUI(studentIdx, isEn) {
    const isLocked = !!mc2Task2Locked[studentIdx];
    const container = document.getElementById('task2-container');
    if (!container) return;

    container.querySelectorAll('input[type="checkbox"]').forEach(inp => {
        inp.disabled = isLocked;
    });

    const resetBtn = document.getElementById('t2-reset-btn');
    const buildBtn = document.getElementById('t2-build-btn');

    if (resetBtn) {
        resetBtn.disabled = isLocked;
        resetBtn.className = isLocked
            ? 'px-4 py-2.5 rounded-lg text-xs font-bold bg-slate-900 text-slate-600 border border-slate-800 cursor-not-allowed'
            : 'px-4 py-2.5 rounded-lg text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-300 transition';
        resetBtn.innerHTML = isLocked
            ? `🔒 ${isEn ? 'Selection Locked' : 'Выбор зафиксирован'}`
            : `↺ ${isEn ? 'Clear Selections' : 'Сбросить выбор'}`;
    }

    if (buildBtn) {
        buildBtn.disabled = isLocked;
        buildBtn.className = isLocked
            ? 'px-5 py-2.5 rounded-lg text-xs md:text-sm font-bold bg-emerald-900/50 text-emerald-300 border border-emerald-500/40 cursor-not-allowed'
            : 'px-5 py-2.5 rounded-lg text-xs md:text-sm font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-950/50 transition';
        buildBtn.innerHTML = isLocked
            ? `✓ ${isEn ? 'Sankey Built (Locked)' : 'Диаграмма построена (зафиксировано)'}`
            : `📊 ${isEn ? 'Build Sankey & Check Equilibrium' : 'Построить Санки и Проверить Баланс'}`;
    }
}

function renderTask2MC2(studentIdx, lang) {
    const container = document.getElementById('task2-container');
    if (!container) return;

    const data = getStudentGDPDataMC2(studentIdx);
    const isEn = lang === 'en';
    const unit = isEn ? 'bln ₸' : 'млрд ₸';
    const isLocked = !!mc2Task2Locked[studentIdx];

    const title = isEn
        ? 'Task 2: National Accounts Reconstruction & GDP Circular Flow (Sankey)'
        : 'Задание 2: Реконструкция СНС и кругооборот ВВП (диаграмма Санки)';
    const desc = isEn
        ? 'Classify all 19 macroeconomic indicators below into Income Approach (GDI), Expenditure Approach (GDP with Net Investment), or Exclude (Not in GDP). Only Depreciation can be marked in both Income and Expenditure (where it merges with Net Investment to form Gross Investment). Attention: "Build Sankey & Check Equilibrium" can only be clicked ONCE — after building the diagram, your choices are locked!'
        : 'Классифицируйте все 19 макроэкономических показателей ниже по методу доходов (GDI), методу расходов (GDP с чистыми инвестициями) или отметьте «Не ВВП». Одновременно отметить «Доход» и «Расход» можно только для амортизации (на схеме она соединяется с чистыми инвестициями, образуя валовые инвестиции). Внимание: кнопка «Построить Санки и Проверить Баланс» нажимается только ОДИН раз — после построения диаграммы изменить выбор нельзя!';

    let rowsHTML = '';
    data.items.forEach((item, idx) => {
        const label = isEn ? item.en : item.ru;
        const selectedCats = getSelectedTask2Cats(studentIdx, item.id);
        const dualFlag = item.allowDualIE ? 'true' : 'false';
        const cursorClass = isLocked ? 'cursor-not-allowed opacity-75' : 'cursor-pointer';

        rowsHTML += `
            <tr class="border-b border-slate-800/80 hover:bg-slate-800/40 transition">
                <td class="py-2.5 px-3 text-xs text-slate-400 font-mono">${idx + 1}</td>
                <td class="py-2.5 px-3 text-xs md:text-sm text-slate-200 font-medium">${label}</td>
                <td class="py-2.5 px-3 text-right font-mono font-bold text-indigo-300 text-xs md:text-sm whitespace-nowrap">${item.val} ${unit}</td>
                <td class="py-2.5 px-2 text-center">
                    <div class="inline-flex rounded-lg bg-slate-950 p-1 border border-slate-800 gap-1">
                        <label class="${cursorClass}">
                            <input type="checkbox" name="t2-${item.id}-income" value="income" ${selectedCats.includes('income') ? 'checked' : ''} ${isLocked ? 'disabled' : ''} onchange="toggleTask2Choice(${studentIdx}, '${item.id}', 'income', ${dualFlag})" class="peer sr-only">
                            <span class="block px-2.5 py-1 rounded text-[11px] font-bold text-slate-400 peer-checked:bg-sky-600 peer-checked:text-white transition">
                                ${isEn ? 'Income' : 'Доход'}
                            </span>
                        </label>
                        <label class="${cursorClass}">
                            <input type="checkbox" name="t2-${item.id}-expenditure" value="expenditure" ${selectedCats.includes('expenditure') ? 'checked' : ''} ${isLocked ? 'disabled' : ''} onchange="toggleTask2Choice(${studentIdx}, '${item.id}', 'expenditure', ${dualFlag})" class="peer sr-only">
                            <span class="block px-2.5 py-1 rounded text-[11px] font-bold text-slate-400 peer-checked:bg-emerald-600 peer-checked:text-white transition">
                                ${isEn ? 'Expend.' : 'Расход'}
                            </span>
                        </label>
                        <label class="${cursorClass}">
                            <input type="checkbox" name="t2-${item.id}-exclude" value="exclude" ${selectedCats.includes('exclude') ? 'checked' : ''} ${isLocked ? 'disabled' : ''} onchange="toggleTask2Choice(${studentIdx}, '${item.id}', 'exclude', ${dualFlag})" class="peer sr-only">
                            <span class="block px-2.5 py-1 rounded text-[11px] font-bold text-slate-400 peer-checked:bg-slate-700 peer-checked:text-amber-300 transition">
                                ${isEn ? 'Not GDP' : 'Не ВВП'}
                            </span>
                        </label>
                    </div>
                </td>
            </tr>
        `;
    });

    container.innerHTML = `
        <div class="space-y-6">
            <div class="card p-6 border-t-2 border-indigo-500 space-y-2">
                <div class="flex flex-wrap justify-between items-center gap-3">
                    <span class="text-xs bg-indigo-500/10 text-indigo-400 px-3 py-1 rounded-md border border-indigo-500/20 uppercase font-black tracking-widest">
                        ${isEn ? 'Task 2 • National Accounts (20 pts)' : 'Задание 2 • Система национальных счетов (20 баллов)'}
                    </span>
                    <span class="text-xs font-mono text-slate-400">
                        ${isEn ? 'Variant #' + (studentIdx + 1) : 'Вариант №' + (studentIdx + 1)}
                    </span>
                </div>
                <h3 class="text-lg md:text-xl font-bold text-white">${title}</h3>
                <p class="text-xs md:text-sm text-slate-300 leading-relaxed">${desc}</p>
            </div>

            <div class="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                <div class="xl:col-span-6 card p-4 overflow-x-auto custom-scrollbar">
                    <table class="w-full text-left border-collapse">
                        <thead>
                            <tr class="border-b border-slate-700 text-[11px] uppercase tracking-wider text-slate-400">
                                <th class="py-2 px-3">#</th>
                                <th class="py-2 px-3">${isEn ? 'Macroeconomic Indicator' : 'Макроэкономический показатель'}</th>
                                <th class="py-2 px-3 text-right">${isEn ? 'Value' : 'Сумма'}</th>
                                <th class="py-2 px-2 text-center">${isEn ? 'Classification' : 'Метод / Статус'}</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${rowsHTML}
                        </tbody>
                    </table>

                    <div class="mt-4 pt-4 border-t border-slate-800 flex flex-wrap justify-between items-center gap-3">
                        <button id="t2-reset-btn" type="button" onclick="resetTask2MC2()" class="px-4 py-2.5 rounded-lg text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-300 transition">
                            ↺ ${isEn ? 'Clear Selections' : 'Сбросить выбор'}
                        </button>
                        <button id="t2-build-btn" type="button" onclick="buildTask2Sankey(false)" class="px-5 py-2.5 rounded-lg text-xs md:text-sm font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-950/50 transition">
                            📊 ${isEn ? 'Build Sankey & Check Equilibrium' : 'Построить Санки и Проверить Баланс'}
                        </button>
                    </div>
                </div>

                <div class="xl:col-span-6 space-y-4">
                    <div class="grid grid-cols-3 gap-3">
                        <div class="card p-3.5 text-center border-b-2 border-sky-500/50">
                            <span class="text-[10px] font-mono uppercase text-slate-400 block">${isEn ? 'Total Income (GDI)' : 'Доходный метод (GDI)'}</span>
                            <span id="t2-gdi-val" class="text-base md:text-lg font-black text-sky-400">0 ${unit}</span>
                        </div>
                        <div class="card p-3.5 text-center border-b-2 border-emerald-500/50">
                            <span class="text-[10px] font-mono uppercase text-slate-400 block">${isEn ? 'Total Expenditure (GDP)' : 'Расходный метод (GDP)'}</span>
                            <span id="t2-gdp-val" class="text-base md:text-lg font-black text-emerald-400">0 ${unit}</span>
                        </div>
                        <div class="card p-3.5 text-center border-b-2 border-indigo-500/50">
                            <span class="text-[10px] font-mono uppercase text-slate-400 block">${isEn ? 'Equilibrium Status' : 'Статус баланса'}</span>
                            <span id="t2-balance-val" class="text-xs md:text-sm font-black text-slate-400">—</span>
                        </div>
                    </div>

                    <div id="t2-eq-banner" class="hidden rounded-xl p-4 bg-gradient-to-r from-sky-950/80 via-indigo-950/80 to-emerald-950/80 border border-sky-500/40 flex items-center justify-between gap-3">
                        <div class="flex items-center gap-3">
                            <div class="w-10 h-10 rounded-full bg-sky-500/20 border border-sky-400/40 flex items-center justify-center text-sky-300 text-lg">
                                ⚖️
                            </div>
                            <div>
                                <div class="text-xs md:text-sm font-black uppercase tracking-wider text-sky-300" id="t2-eq-title">
                                    ${isEn ? 'MACROECONOMIC EQUILIBRIUM: GDI = GDP' : 'МАКРОЭКОНОМИЧЕСКОЕ РАВНОВЕСИЕ: GDI = GDP'}
                                </div>
                                <div class="text-xs text-slate-300" id="t2-eq-sub">
                                    ${isEn ? 'Income and expenditure flows match.' : 'Потоки доходов и расходов полностью сбалансированы.'}
                                </div>
                            </div>
                        </div>
                        <span class="font-mono font-black text-base md:text-lg text-emerald-300" id="t2-eq-total">0 ${unit}</span>
                    </div>

                    <div class="bg-white rounded-2xl border border-slate-300 p-4 shadow-xl min-h-[480px] flex flex-col justify-center">
                        <div id="t2-sankey-placeholder" class="text-center text-slate-500 py-20 px-4 space-y-2">
                            <div class="text-3xl">🔀</div>
                            <p class="text-sm font-semibold text-slate-600">
                                ${isEn ? 'Sankey Diagram is currently empty' : 'Диаграмма Санки пока пуста'}
                            </p>
                            <p class="text-xs text-slate-400 max-w-sm mx-auto">
                                ${isEn ? 'Select Income, Expenditure, or Not GDP for the indicators on the left, then click "Build Sankey & Check Equilibrium".' : 'Распределите показатели слева по категориям «Доход», «Расход» или «Не ВВП», затем нажмите кнопку построения диаграммы.'}
                            </p>
                        </div>
                        <div id="t2-sankey-canvas" class="w-full h-[460px] hidden"></div>
                    </div>
                </div>
            </div>
        </div>
    `;

    applyTask2LockUI(studentIdx, isEn);

    if (isLocked) {
        setTimeout(() => buildTask2Sankey(true), 100);
    }
}

function resetTask2MC2() {
    if (typeof currentStudentIdx !== 'undefined' && currentStudentIdx !== -1) {
        if (mc2Task2Locked[currentStudentIdx]) return;
        delete mc2Task2Selections[currentStudentIdx];
        renderTask2MC2(currentStudentIdx, currentLang);
    }
}

function buildTask2Sankey(isRerender = false) {
    if (typeof currentStudentIdx === 'undefined' || currentStudentIdx === -1) return;
    const isEn = currentLang === 'en';
    const unit = isEn ? 'bln ₸' : 'млрд ₸';

    // Если уже зафиксировано и это ручной клик (а не перерисовка при смене языка) — запрещаем повторное нажатие
    if (!isRerender && mc2Task2Locked[currentStudentIdx]) {
        if (typeof notify === 'function') {
            notify(isEn ? "Sankey diagram has already been built and locked!" : "Диаграмма Санки уже построена, выбор зафиксирован!", true);
        }
        return;
    }

    const dataObj = getStudentGDPDataMC2(currentStudentIdx);

    let incomeItems = [];
    let expItems = [];
    let sumGDI = 0;
    let sumGDP = 0;
    let classifiedCount = 0;

    let deprInIncome = false;
    let deprInExp = false;
    let deprVal = 0;
    let deprLabel = '';

    let netInvSelectedInExp = false;
    let netInvVal = 0;

    dataObj.items.forEach(item => {
        const choices = getSelectedTask2Cats(currentStudentIdx, item.id);
        if (choices.length > 0) {
            classifiedCount++;
            const shortLabel = isEn ? item.en.split(' (')[0] : item.ru.split(' (')[0];

            if (item.id === 'depr') {
                deprVal = item.val;
                deprLabel = `${shortLabel} (${item.val})`;
                if (choices.includes('income')) {
                    deprInIncome = true;
                    sumGDI += item.val;
                }
                if (choices.includes('expenditure')) {
                    deprInExp = true;
                }
                return;
            }

            if (item.id === 'inv') {
                if (choices.includes('income')) {
                    sumGDI += item.val;
                    incomeItems.push({ label: `${shortLabel} (${item.val})`, val: item.val });
                }
                if (choices.includes('expenditure')) {
                    netInvSelectedInExp = true;
                    netInvVal = item.val;
                    sumGDP += item.val;
                }
                return;
            }

            if (choices.includes('income')) {
                sumGDI += item.val;
                incomeItems.push({ label: `${shortLabel} (${item.val})`, val: item.val });
            }
            if (choices.includes('expenditure')) {
                sumGDP += item.val;
                expItems.push({ label: `${shortLabel} (${item.val})`, val: item.val });
            }
        }
    });

    if (classifiedCount === 0) {
        if (!isRerender && typeof notify === 'function') {
            notify(isEn ? "Please classify at least one indicator first!" : "Сначала выберите категорию хотя бы для одного показателя!", true);
        }
        return;
    }

    // Фиксируем выбор студента навсегда (только одно нажатие)
    mc2Task2Locked[currentStudentIdx] = true;
    applyTask2LockUI(currentStudentIdx, isEn);

    // Блокируем визуально все строки таблицы
    const container = document.getElementById('task2-container');
    if (container) {
        container.querySelectorAll('tbody label').forEach(lbl => {
            lbl.classList.remove('cursor-pointer');
            lbl.classList.add('cursor-not-allowed', 'opacity-75');
        });
    }

    document.getElementById('t2-gdi-val').innerText = `${sumGDI} ${unit}`;
    document.getElementById('t2-gdp-val').innerText = `${sumGDP} ${unit}`;

    const diff = sumGDI - sumGDP;
    const balEl = document.getElementById('t2-balance-val');
    const eqBanner = document.getElementById('t2-eq-banner');

    if (diff === 0 && sumGDI > 0) {
        balEl.innerText = isEn ? `Balanced (Δ = 0)` : `Равно (Δ = 0)`;
        balEl.className = "text-xs md:text-sm font-black text-sky-400";
        eqBanner.classList.remove('hidden');
        document.getElementById('t2-eq-total').innerText = `${sumGDI} ${unit}`;
    } else {
        const sign = diff > 0 ? '+' : '';
        balEl.innerText = isEn ? `Gap: ${sign}${diff} ${unit}` : `Перекос: ${sign}${diff} ${unit}`;
        balEl.className = "text-xs md:text-sm font-black text-amber-400";
        eqBanner.classList.add('hidden');
    }

    const placeholder = document.getElementById('t2-sankey-placeholder');
    const canvasEl = document.getElementById('t2-sankey-canvas');

    const hasAnyFlow = incomeItems.length > 0 || expItems.length > 0 || deprInIncome || deprInExp || netInvSelectedInExp;
    if (!hasAnyFlow) {
        placeholder.classList.remove('hidden');
        canvasEl.classList.add('hidden');
        return;
    }

    placeholder.classList.add('hidden');
    canvasEl.classList.remove('hidden');
    canvasEl.innerHTML = '';

    const drawChart = () => {
        if (typeof google === 'undefined' || !google.visualization || !google.visualization.Sankey) {
            initGoogleChartsForTask2();
            setTimeout(drawChart, 250);
            return;
        }
        try {
            const chart = new google.visualization.Sankey(canvasEl);
            const dt = new google.visualization.DataTable();
            dt.addColumn('string', 'From');
            dt.addColumn('string', 'To');
            dt.addColumn('number', 'Weight');

            const centerIncomeNode = isEn ? `Income Pool (${sumGDI})` : `Доходы GDI (${sumGDI})`;
            const centerExpNode = isEn ? `Expenditure Pool (${sumGDP})` : `Расходы GDP (${sumGDP})`;

            const rows = [];

            // 1. Обычные статьи доходов -> Доходы GDI
            incomeItems.forEach(inc => {
                rows.push([inc.label, centerIncomeNode, Math.max(1, inc.val)]);
            });

            // 2. Если амортизация в доходах — она идёт в пул доходов GDI
            if (deprInIncome) {
                rows.push([deprLabel, centerIncomeNode, Math.max(1, deprVal)]);
            }

            // 3. Основной мост между Доходами GDI и Расходами GDP (за вычетом амортизации, если она идёт отдельной веткой в валовые инвестиции)
            const hasExpSide = expItems.length > 0 || netInvSelectedInExp || deprInExp;
            const hasIncSide = incomeItems.length > 0 || deprInIncome;

            if (hasIncSide && hasExpSide) {
                if (deprInIncome && deprInExp && netInvSelectedInExp) {
                    const bridgeWeight = Math.max(1, Math.min(sumGDI - deprVal, sumGDP));
                    rows.push([centerIncomeNode, centerExpNode, bridgeWeight]);
                } else {
                    const bridgeWeight = Math.max(1, Math.min(sumGDI, sumGDP));
                    rows.push([centerIncomeNode, centerExpNode, bridgeWeight]);
                }
            }

            // 4. Обычные статьи расходов -> правые узлы
            expItems.forEach(exp => {
                rows.push([centerExpNode, exp.label, Math.max(1, exp.val)]);
            });

            // 5. Инвестиционный узел: объединение Чистых инвестиций (I_net) + Амортизации = Валовые инвестиции (I_gross)
            if (netInvSelectedInExp && deprInExp) {
                const grossVal = netInvVal + deprVal;
                const grossInvNode = isEn
                    ? `Gross Investment I_gross (${grossVal})`
                    : `Валовые инвестиции I_gross (${grossVal})`;

                // Чистые инвестиции из Расходов GDP -> Валовые инвестиции
                rows.push([centerExpNode, grossInvNode, Math.max(1, netInvVal)]);

                // Амортизация из Доходов GDI (или напрямую, если в доходах не отмечена) -> Валовые инвестиции
                const deprSourceNode = deprInIncome ? centerIncomeNode : deprLabel;
                rows.push([deprSourceNode, grossInvNode, Math.max(1, deprVal)]);
            } else {
                if (netInvSelectedInExp) {
                    const netInvNode = isEn
                        ? `Net Investment I_net (${netInvVal})`
                        : `Чистые инвестиции I_net (${netInvVal})`;
                    rows.push([centerExpNode, netInvNode, Math.max(1, netInvVal)]);
                }
                if (deprInExp) {
                    const deprExpNode = isEn
                        ? `Depreciation [exp] (${deprVal})`
                        : `Амортизация [расх.] (${deprVal})`;
                    rows.push([centerExpNode, deprExpNode, Math.max(1, deprVal)]);
                }
            }

            dt.addRows(rows);

            const options = {
                sankey: {
                    node: {
                        colors: ['#0284c7', '#2563eb', '#0ea5e9', '#38bdf8', '#6366f1', '#8b5cf6', '#10b981', '#059669', '#14b8a6', '#f59e0b'],
                        label: {
                            fontName: 'Inter',
                            fontSize: 11,
                            color: '#0f172a',
                            bold: true
                        },
                        nodePadding: 14,
                        width: 14
                    },
                    link: {
                        colorMode: 'gradient'
                    }
                }
            };

            chart.draw(dt, options);
        } catch (err) {
            console.error('Sankey draw error:', err);
        }
    };

    setTimeout(drawChart, 60);
}

// ==========================================
// ФУНКЦИЯ АВТОМАТИЧЕСКОЙ ОЦЕНКИ ЗАДАНИЯ 2 ДЛЯ ДВИЖКА
// ==========================================
function gradeTask2MC2(studentIdx) {
    const dataObj = getStudentGDPDataMC2(studentIdx);
    const savedMap = mc2Task2Selections[studentIdx] || {};
    let errors = 0;
    let answeredCount = 0;
    let sumGDI = 0;
    let sumGDP = 0;

    dataObj.items.forEach(item => {
        const choices = getSelectedTask2Cats(studentIdx, item.id);
        if (choices.length > 0) {
            answeredCount++;
            if (choices.includes('income')) sumGDI += item.val;
            if (choices.includes('expenditure') && !item.allowDualIE) sumGDP += item.val;
        }
        const expected = [...item.cat].sort();
        const actual = [...choices].sort();
        const isExactMatch = expected.length === actual.length && expected.every((val, i) => val === actual[i]);
        if (!isExactMatch) {
            errors++;
        }
    });

    const score = answeredCount === 0 ? 0 : Math.max(0, 20 - errors * 2);

    return {
        score,
        errors,
        answeredCount,
        totalItems: dataObj.items.length,
        studentGDI: sumGDI,
        studentGDP: sumGDP,
        expectedGDP: dataObj.exactGDP,
        selections: { ...savedMap }
    };
}
