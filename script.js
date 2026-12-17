
const display = document.getElementById("display");
const expressionText = document.getElementById("expression");
const historyList = document.getElementById("historyList");
const buttons = document.getElementById("buttons");
const themeBtn = document.getElementById("themeBtn");

let lastAnswer = 0;
let history = JSON.parse(localStorage.getItem("calcHistory") || "[]");

// Display update
function updateDisplay(value) {
    display.value = value;
}

// Add value
function appendValue(value) {
    if (display.value === "Error") {
        clearDisplay();
    }

    if (
        display.value === "0" &&
        !["+", "-", "*", "/", "^", ")", "."].includes(value)
    ) {
        updateDisplay(value);
    } else {
        updateDisplay(display.value + value);
    }

    expressionText.textContent = "Ready";
}

// Clear all
function clearDisplay() {
    updateDisplay("0");
    expressionText.textContent = "Ready to calculate";
}

// Delete last character
function deleteLast() {
    updateDisplay(display.value.slice(0, -1) || "0");
}

// Scientific functions use degrees
function sin(x) {
    return Math.sin(x * Math.PI / 180);
}

function cos(x) {
    return Math.cos(x * Math.PI / 180);
}

function tan(x) {
    return Math.tan(x * Math.PI / 180);
}

function sqrt(x) {
    return Math.sqrt(x);
}

function log(x) {
    return Math.log10(x);
}

function ln(x) {
    return Math.log(x);
}

// Calculate result
function calculate() {
    try {
        let exp = display.value;

        const allowedNames = [
            "sin", "cos", "tan", "sqrt",
            "log", "ln", "pi", "e"
        ];

        if (!/^[0-9+\-*/().\s^a-zA-Z]+$/.test(exp)) {
            throw new Error("Invalid expression");
        }

        const names = exp.match(/[a-zA-Z]+/g) || [];

        if (names.some(name => !allowedNames.includes(name))) {
            throw new Error("Invalid expression");
        }

        exp = exp
            .replace(/\bpi\b/g, "Math.PI")
            .replace(/\be\b/g, "Math.E")
            .replace(/\^/g, "**");

        const result = Function(
            "sin", "cos", "tan", "sqrt", "log", "ln",
            '"use strict"; return (' + exp + ');'
        )(sin, cos, tan, sqrt, log, ln);

        if (!Number.isFinite(result)) {
            throw new Error("Math error");
        }

        const answer = Number(result.toFixed(10));

        expressionText.textContent = display.value + " =";
        updateDisplay(String(answer));

        lastAnswer = answer;

        addHistory(display.value, answer);

    } catch (error) {
        updateDisplay("Error");
        expressionText.textContent = "Invalid calculation";
    }
}

// Calculation history
function addHistory(expression, answer) {
    history.unshift({
        expression: expression,
        answer: answer
    });

    history = history.slice(0, 20);

    localStorage.setItem("calcHistory", JSON.stringify(history));

    showHistory();
}

function showHistory() {
    historyList.innerHTML = "";

    if (history.length === 0) {
        historyList.innerHTML =
            '<li class="empty">No calculations yet</li>';
        return;
    }

    history.forEach(item => {
        const li = document.createElement("li");

        li.textContent =
            item.expression + " = " + item.answer;

        li.title = "Click to use this result";

        li.style.cursor = "pointer";

        li.addEventListener("click", function() {
            updateDisplay(String(item.answer));
            expressionText.textContent = item.expression + " =";
        });

        historyList.appendChild(li);
    });
}

// Clear history
function clearHistory() {
    history = [];
    localStorage.removeItem("calcHistory");
    showHistory();
}

// Theme toggle
function setTheme(dark) {
    document.body.classList.toggle("dark", dark);

    themeBtn.textContent = dark
        ? "☀️ Light Mode"
        : "🌙 Dark Mode";

    localStorage.setItem("calcTheme", dark ? "dark" : "light");
}

themeBtn.addEventListener("click", function() {
    setTheme(!document.body.classList.contains("dark"));
});

// Load saved theme
setTheme(localStorage.getItem("calcTheme") === "dark");

// Button clicks
buttons.addEventListener("click", function(event) {
    const button = event.target.closest("button");

    if (!button) return;

    const value = button.dataset.value;
    const action = button.dataset.action;

    if (value !== undefined) {
        appendValue(value);
    }

    if (action === "clear") clearDisplay();
    if (action === "delete") deleteLast();
    if (action === "calculate") calculate();
    if (action === "clear-history") clearHistory();

    if (action === "square") {
        appendValue("^2");
    }

    if (action === "ans") {
        appendValue(String(lastAnswer));
    }
});

// Keyboard support
document.addEventListener("keydown", function(event) {
    const key = event.key;

    if (/^[0-9]$/.test(key) ||
        ["+", "-", "*", "/", ".", "(", ")", "^"].includes(key)) {
        event.preventDefault();
        appendValue(key);
    }
    else if (key === "Enter" || key === "=") {
        event.preventDefault();
        calculate();
    }
    else if (key === "Backspace") {
        event.preventDefault();
        deleteLast();
    }
    else if (key === "Escape") {
        event.preventDefault();
        clearDisplay();
    }
});

// Show saved history
showHistory();

