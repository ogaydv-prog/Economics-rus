/* ==========================================================================
   grading_ai_engine_mc2.js
   Midterm Control 2 • Server-Side Password Auth, Open-Logger, Grading & Sync
   AlmaU SDTE 2026 • Economics RUS (81 Students • 5 Tasks × 20 pts = 100 pts)
   ========================================================================== */

const GOOGLE_SHEET_WEBAPP_URL_MC2 = "https://script.google.com/macros/s/AKfycbxh890b2oIo0mQZY-vVmYpzgAuvJYvzNtYa5JYCHgXJs38mDclJ908P4VmYgYcAP6F0IQ/exec";
let isExamAuthorizedMC2 = false;

function resolveStudentNameMC2(idx, lang = 'ru') {
    if (typeof getStudentDisplayName === 'function') {
        return getStudentDisplayName(idx, lang);
    }
    const entry = (typeof STUDENTS_LIST !== 'undefined') ? STUDENTS_LIST[idx] : null;
    if (!entry) return `Variant #${idx + 1}`;
    if (typeof entry === 'string') return entry;
    return entry[lang] || entry.ru || entry.en || `Variant #${idx + 1}`;
}

// Определение потока: 1..42 (idx 0..41) -> Поток 1, 43..81 (idx 42..80) -> Поток 2
function getStudentStreamMC2(idx) {
    return (Number(idx) < 42) ? "Поток 1" : "Поток 2";
}

function getFormattedAlmatyTimestampMC2() {
    try {
        return new Date().toLocaleString('ru-RU', {
            timeZone: 'Asia/Almaty',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
    } catch (e) {
        return new Date().toLocaleString();
    }
}

// Полный сброс таймера, счётчиков нарушений и локальных состояний при каждом входе
function hardResetOnExamStartMC2(minutes) {
    const mins = (typeof minutes === 'number' && minutes > 0)
        ? minutes
        : (typeof window.MC2_EXAM_MINUTES === 'number' && window.MC2_EXAM_MINUTES > 0 ? window.MC2_EXAM_MINUTES : 75);

    if (typeof timerInterval !== 'undefined' && timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
    if (typeof timerSeconds !== 'undefined') {
        timerSeconds = mins * 60;
    }
    const timerEl = document.getElementById('exam-timer');
    if (timerEl) {
        timerEl.innerText = `${String(mins).padStart(2, '0')}:00`;
        timerEl.classList.remove('text-rose-500', 'animate-pulse');
    }

    if (typeof antiCheatStrikes !== 'undefined') {
        antiCheatStrikes = 0;
    }
    if (typeof examLocked !== 'undefined') {
        examLocked = false;
    }

    // Сбрасываем сохранённые состояния заданий 2–5, если они существуют
    if (typeof mc2Task2Selections !== 'undefined') {
        for (const k in mc2Task2Selections) delete mc2Task2Selections[k];
    }
    if (typeof mc2Task3State !== 'undefined') {
        for (const k in mc2Task3State) delete mc2Task3State[k];
    }
    if (typeof mc2Task4State !== 'undefined') {
        for (const k in mc2Task4State) delete mc2Task4State[k];
    }
    if (typeof mc2Task5State !== 'undefined') {
        for (const k in mc2Task5State) delete mc2Task5State[k];
    }
}

// Логирование захода студента в Google Таблицу БЕЗ отправки ответа
function logExamOpenToGoogleSheetMC2(idx) {
    if (!GOOGLE_SHEET_WEBAPP_URL_MC2) return;
    const studentNameRu = resolveStudentNameMC2(idx, 'ru');
    const streamLabel = getStudentStreamMC2(idx);
    const openTimestamp = getFormattedAlmatyTimestampMC2();

    fetch(GOOGLE_SHEET_WEBAPP_URL_MC2, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            action: 'open',
            timestamp: openTimestamp,
            studentName: studentNameRu,
            stream: streamLabel,
            variant: idx + 1
        })
    }).catch(err => {
        console.error("Open log sync error:", err);
    });
}

// ==========================================
// 1. СЕРВЕРНАЯ ПРОВЕРКА ПАРОЛЯ ВХОДА В РК-2
// ==========================================
async function checkExamPasswordMC2() {
    const idx = parseInt(document.getElementById('student-select').value, 10);
    if (isNaN(idx) || idx < 0) {
        notify(currentLang === 'en' ? "Please select your name first!" : "Сначала выберите ваше ФИО из списка!", true);
        return;
    }

    const passInput = document.getElementById('exam-pass-input');
    const btn = document.getElementById('btn-unlock-exam');
    const pass = passInput ? passInput.value.trim() : "";

    if (!pass) {
        notify(currentLang === 'en' ? "Enter the access password!" : "Введите пароль доступа к РК-2!", true);
        return;
    }

    if (btn) {
        btn.disabled = true;
        btn.innerText = currentLang === 'en' ? "Checking..." : "Проверка...";
    }

    try {
        const url = `${GOOGLE_SHEET_WEBAPP_URL_MC2}?pass=${encodeURIComponent(pass)}`;
        const resp = await fetch(url, { method: 'GET', redirect: 'follow' });
        const data = await resp.json();

        if (data && data.authorized === true) {
            isExamAuthorizedMC2 = true;
            currentStudentIdx = idx;
            document.getElementById('auth-lock-banner').classList.add('hidden');
            document.getElementById('student-select').disabled = true;
            document.getElementById('active-variant-badge').innerText = `#${idx + 1} (${resolveStudentNameMC2(idx, currentLang)} • ${getStudentStreamMC2(idx)})`;
            document.getElementById('exam-workspace').classList.remove('hidden');
            document.getElementById('passport-block').classList.add('hidden');

            // Обнуляем таймер и счётчики при каждом входе
            hardResetOnExamStartMC2();

            // Сразу фиксируем факт входа студента в таблицу Econ_SE_RUS_MC2
            logExamOpenToGoogleSheetMC2(idx);

            renderAllTasksMC2();
            startTimerMC2();
            notify(currentLang === 'en' ? "Access granted! Good luck!" : "Доступ разрешён! Удачи на экзамене!");
        } else {
            notify(currentLang === 'en' ? "Invalid password! Access denied." : "Неверный пароль! Доступ запрещён.", true);
        }
    } catch (err) {
        console.error("Auth check error:", err);
        notify(currentLang === 'en' ? "Server connection error. Try again." : "Ошибка соединения с сервером проверки. Повторите попытку.", true);
    } finally {
        if (btn) {
            btn.disabled = false;
            btn.innerText = currentLang === 'en' ? "Start Midterm Control 2" : "Начать рубежный контроль 2";
        }
    }
}

// ==========================================
// 2. АВТОРИЗАЦИЯ ПРЕПОДАВАТЕЛЯ
// ==========================================
async function verifyTeacherKeyMC2() {
    const input = document.getElementById('teacher-pass-input');
    const pass = input ? input.value.trim() : "";
    if (!pass) {
        notify(currentLang === 'en' ? "Enter professor password!" : "Введите пароль!", true);
        return;
    }

    try {
        const url = `${GOOGLE_SHEET_WEBAPP_URL_MC2}?pass=${encodeURIComponent(pass)}`;
        const resp = await fetch(url, { method: 'GET', redirect: 'follow' });
        const data = await resp.json();

        if (data && data.authorized === true) {
            if (typeof toggleModal === 'function') toggleModal('teacher-modal', false);
            const profPanel = document.getElementById('prof-grade-panel');
            if (profPanel) {
                profPanel.classList.remove('hidden');
                profPanel.scrollIntoView({ behavior: 'smooth' });
            }
            notify(currentLang === 'en' ? "Professor panel unlocked!" : "Панель преподавателя разблокирована!");
        } else {
            notify(currentLang === 'en' ? "Invalid password!" : "Неверный пароль!", true);
        }
    } catch (e) {
        notify(currentLang === 'en' ? "Server error!" : "Ошибка сервера!", true);
    }
}

// ==========================================
// 3. ОЦЕНКА ВСЕХ 5 ЗАДАНИЙ (20 × 5 = 100 БАЛЛОВ)
// ==========================================
function evaluateAllTasksMC2(studentIdx) {
    const breakdown = {
        t1: 0,
        t2: 0,
        t3: 0,
        t4: 0,
        t5: 0,
        details: {}
    };

    // --- ЗАДАНИЕ 1: ТЕОРЕТИЧЕСКИЕ ВОПРОСЫ (6 вопросов = 20 баллов MAX) ---
    let t1Correct = 0;
    const t1Answers = {};
    document.querySelectorAll('#task1-container input[type="radio"]:checked').forEach(input => {
        t1Answers[input.name] = input.value;
        if (input.dataset.ans && input.value === input.dataset.ans) {
            t1Correct++;
        }
    });
    breakdown.t1 = Number(((t1Correct / 6) * 20).toFixed(2));
    breakdown.details.t1 = { correct: t1Correct, total: 6, answers: t1Answers };

    // --- ЗАДАНИЕ 2: ВВП (GDP) — 20 баллов MAX ---
    let t2Score = 0;
    let t2Details = {};
    if (typeof gradeTask2MC2 === 'function') {
        const res2 = gradeTask2MC2(studentIdx);
        t2Score = res2.score;
        t2Details = res2;
    }
    breakdown.t2 = Number(t2Score.toFixed(2));
    breakdown.details.t2 = t2Details;

    // --- ЗАДАНИЕ 3: КЕЙНСИАНСКИЙ КРЕСТ — 20 баллов MAX ---
    let t3Score = 0;
    let t3Details = {};
    if (typeof gradeTask3MC2 === 'function') {
        const res3 = gradeTask3MC2(studentIdx);
        t3Score = res3.score;
        t3Details = res3;
    }
    breakdown.t3 = Number(t3Score.toFixed(2));
    breakdown.details.t3 = t3Details;

    // --- ЗАДАНИЕ 4: КОЛИЧЕСТВЕННАЯ ТЕОРИЯ ДЕНЕГ (MV = PY) — 20 баллов MAX ---
    let t4Score = 0;
    let t4Details = {};
    if (typeof gradeTask4MC2 === 'function') {
        const res4 = gradeTask4MC2(studentIdx);
        t4Score = res4.score;
        t4Details = res4;
    }
    breakdown.t4 = Number(t4Score.toFixed(2));
    breakdown.details.t4 = t4Details;

    // --- ЗАДАНИЕ 5: БЕЗРАБОТИЦА И СОСТАВ НАСЕЛЕНИЯ — 20 баллов MAX ---
    let t5Score = 0;
    let t5Details = {};
    if (typeof gradeTask5MC2 === 'function') {
        const res5 = gradeTask5MC2(studentIdx);
        t5Score = res5.score;
        t5Details = res5;
    }
    breakdown.t5 = Number(t5Score.toFixed(2));
    breakdown.details.t5 = t5Details;

    const totalScore = Math.min(100, Math.round((breakdown.t1 + breakdown.t2 + breakdown.t3 + breakdown.t4 + breakdown.t5) * 10) / 10);
    breakdown.total = totalScore;

    return breakdown;
}

// ==========================================
// 4. СБОРКА ТОКЕНА И ОТПРАВКА В GOOGLE ТАБЛИЦУ
// ==========================================
function compileFinalTokenMC2() {
    if (!isExamAuthorizedMC2 || typeof currentStudentIdx === 'undefined' || currentStudentIdx === -1) {
        notify(currentLang === 'en' ? "Unauthorized session!" : "Сначала пройдите авторизацию по паролю!", true);
        return;
    }

    const res = evaluateAllTasksMC2(currentStudentIdx);
    const studentNameRu = resolveStudentNameMC2(currentStudentIdx, 'ru');
    const studentNameDisplay = resolveStudentNameMC2(currentStudentIdx, currentLang);
    const streamLabel = getStudentStreamMC2(currentStudentIdx);

    const payload = {
        exam: "MC2_ECON_RUS_2026",
        studentIdx: currentStudentIdx,
        studentName: studentNameRu,
        stream: streamLabel,
        variant: currentStudentIdx + 1,
        timestamp: getFormattedAlmatyTimestampMC2(),
        scores: {
            t1: res.t1,
            t2: res.t2,
            t3: res.t3,
            t4: res.t4,
            t5: res.t5,
            total: res.total
        },
        details: res.details
    };

    const jsonStr = JSON.stringify(payload);
    const internalToken = "MC2ECON2026-" + btoa(encodeURIComponent(jsonStr));

    const pStudent = document.getElementById('p-student');
    const pVariant = document.getElementById('p-variant');
    const pTime = document.getElementById('p-time');
    const pScore = document.getElementById('p-score');
    const tokenDisplay = document.getElementById('p-token');

    if (pStudent) pStudent.innerText = studentNameDisplay;
    if (pVariant) pVariant.innerText = `Variant #${payload.variant} (${streamLabel})`;
    if (pTime) pTime.innerText = payload.timestamp;
    // Оценка скрыта для студента; полный балл уходит в таблицу и доступен в панели преподавателя
    if (pScore) pScore.innerText = currentLang === 'en' ? "Submitted / Recorded" : "Отправлено в журнал";
    if (tokenDisplay) tokenDisplay.innerText = internalToken;

    const passportBlock = document.getElementById('passport-block');
    if (passportBlock) {
        passportBlock.classList.remove('hidden');
        passportBlock.scrollIntoView({ behavior: 'smooth' });
    }

    sendDirectToGoogleSheetMC2(payload, internalToken);
}

function sendDirectToGoogleSheetMC2(payload, token) {
    if (!GOOGLE_SHEET_WEBAPP_URL_MC2) {
        notify(currentLang === 'en' ? "Session completed!" : "Работа завершена!");
        return;
    }

    fetch(GOOGLE_SHEET_WEBAPP_URL_MC2, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            action: 'submit',
            timestamp: payload.timestamp,
            studentName: payload.studentName,
            stream: payload.stream,
            variant: payload.variant,
            score: payload.scores.total,
            t1: payload.scores.t1,
            t2: payload.scores.t2,
            t3: payload.scores.t3,
            t4: payload.scores.t4,
            t5: payload.scores.t5,
            detailsJSON: JSON.stringify(payload.details),
            rawToken: token
        })
    }).then(() => {
        notify(currentLang === 'en' ? "Exam recorded in Professor's Gradebook!" : "Работа успешно записана в журнал!");
    }).catch(err => {
        console.error("Sync Error:", err);
    });
}

// ==========================================
// 5. РАСШИФРОВКА ТОКЕНА В ПАНЕЛИ ПРЕПОДАВАТЕЛЯ
// ==========================================
function decryptAndScoreTokenMC2() {
    const rawToken = document.getElementById('prof-token-input').value.trim();
    if (!rawToken.startsWith("MC2ECON2026-") && !rawToken.startsWith("MC2PE2026-")) {
        notify(currentLang === 'en' ? "Invalid MC2 token format!" : "Неверный формат токена РК-2!", true);
        return;
    }

    try {
        const base64Data = rawToken.replace(/^MC2(ECON|PE)2026-/, "");
        const jsonStr = decodeURIComponent(atob(base64Data));
        const data = JSON.parse(jsonStr);

        const decName = (typeof data.studentName === 'object' && data.studentName !== null)
            ? (data.studentName.ru || data.studentName.en || '')
            : data.studentName;

        const streamInfo = data.stream ? ` • ${data.stream}` : "";
        document.getElementById('dec-student').innerText = decName;
        document.getElementById('dec-variant').innerText = `Variant #${data.variant}${streamInfo}`;
        document.getElementById('dec-score').innerText = `${data.scores.total} / 100`;

        const breakdownEl = document.getElementById('dec-breakdown');
        if (breakdownEl) {
            breakdownEl.innerHTML = `
                <div class="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center font-mono text-xs mt-2">
                    <div class="bg-slate-900 p-2 rounded border border-slate-700"><span class="text-slate-400 block text-[10px]">Task 1 (Theory)</span><strong class="text-cyan-400">${data.scores.t1} / 20</strong></div>
                    <div class="bg-slate-900 p-2 rounded border border-slate-700"><span class="text-slate-400 block text-[10px]">Task 2 (GDP)</span><strong class="text-cyan-400">${data.scores.t2} / 20</strong></div>
                    <div class="bg-slate-900 p-2 rounded border border-slate-700"><span class="text-slate-400 block text-[10px]">Task 3 (Keynes)</span><strong class="text-cyan-400">${data.scores.t3} / 20</strong></div>
                    <div class="bg-slate-900 p-2 rounded border border-slate-700"><span class="text-slate-400 block text-[10px]">Task 4 (MV=PY)</span><strong class="text-cyan-400">${data.scores.t4} / 20</strong></div>
                    <div class="bg-slate-900 p-2 rounded border border-slate-700"><span class="text-slate-400 block text-[10px]">Task 5 (Labor)</span><strong class="text-cyan-400">${data.scores.t5} / 20</strong></div>
                </div>
                <pre class="mt-3 p-3 bg-slate-950 rounded-lg border border-slate-800 text-[11px] text-slate-300 overflow-x-auto max-h-60">${JSON.stringify(data.details, null, 2)}</pre>
            `;
        }

        const out = document.getElementById('grade-panel-output');
        if (out) out.classList.remove('hidden');

        notify(currentLang === 'en' ? "Session decrypted!" : "Сессия расшифрована!");
    } catch (e) {
        notify(currentLang === 'en' ? "Failed to parse token!" : "Ошибка расшифровки токена!", true);
    }
}
