const display = document.getElementById("display");
const previous = document.getElementById("previous");

let expression = "";
let justCalculated = false;

function updateDisplay() {
    display.textContent = expression || "0";
}

function clearCalculator() {
    expression = "";
    previous.textContent = "";
    justCalculated = false;
    updateDisplay();
}

function addNumber(number) {
    if (justCalculated) {
        expression = "";
        previous.textContent = "";
        justCalculated = false;
    }

    expression += number;
    updateDisplay();
}

function addDecimal() {
    if (justCalculated) {
        expression = "";
        previous.textContent = "";
        justCalculated = false;
    }

    // Prevent multiple decimal points in one number
    const currentNumber = expression.split(/[+\-*/]/).pop();

    if (!currentNumber.includes(".")) {
        expression += currentNumber === "" ? "0." : ".";
    }

    updateDisplay();
}

function addOperator(operator) {
    if (!expression) {
        // Allow a minus sign at the beginning
        if (operator === "-") {
            expression = "-";
            updateDisplay();
        }
        return;
    }

    if (justCalculated) {
        justCalculated = false;
    }

    // Replace the previous operator if user changes it
    if (/[+\-*/]$/.test(expression)) {
        expression = expression.slice(0, -1);
    }

    expression += operator;
    updateDisplay();
}

function deleteLast() {
    expression = expression.slice(0, -1);
    justCalculated = false;
    updateDisplay();
}

function toggleSign() {
    if (!expression) {
        expression = "-";
        updateDisplay();
        return;
    }

    // Find the last number in the expression
    const match = expression.match(/(\d*\.?\d+)$/);

    if (match) {
        const number = match[0];
        const start = match.index;

        // Check whether the number already has a negative sign
        if (start > 0 && expression[start - 1] === "-") {
            const beforeMinus = expression[start - 2];

            // Minus is a subtraction operator
            if (beforeMinus && /[\d.]/.test(beforeMinus)) {
                expression = expression.slice(0, start) +
                           number;
            } else {
                // Minus is a negative sign
                expression = expression.slice(0, start - 1) +
                            number;
            }
        } else {
            // Add negative sign to the number
            expression = expression.slice(0, start) +
                        "-" + number;
        }
    }

    updateDisplay();
}

function applyPercent() {
    const match = expression.match(/(\d*\.?\d+)$/);

    if (!match) return;

    const number = Number(match[0]) / 100;

    expression = expression.slice(0, match.index) +
                number.toString();

    updateDisplay();
}

// For Mathematical parser (no eval used)
function calculate(expressionText) {
    const tokens = expressionText.match(
        /(?:\d+\.?\d*|\.\d+)|[+\-*/]/g
    );

    if (!tokens || tokens.join("") !== expressionText) {
        throw new Error("Invalid expression");
    }

    let position = 0;

    function parseExpression() {
        let value = parseTerm();

        while (
            tokens[position] === "+" ||
            tokens[position] === "-"
        ) {
            const operator = tokens[position++];
            const next = parseTerm();

            value = operator === "+"
                ? value + next
                : value - next;
        }

        return value;
    }

    function parseTerm() {
        let value = parseFactor();

        while (
            tokens[position] === "*" ||
            tokens[position] === "/"
        ) {
            const operator = tokens[position++];
            const next = parseFactor();

            if (operator === "/") {
                if (next === 0) {
                    throw new Error("Cannot divide by zero");
                }
                value /= next;
            } else {
                value *= next;
            }
        }

        return value;
    }

    function parseFactor() {
        if (tokens[position] === "+") {
            position++;
            return parseFactor();
        }

        if (tokens[position] === "-") {
            position++;
            return -parseFactor();
        }

        const token = tokens[position++];

        if (!token || !/^(?:\d+\.?\d*|\.\d+)$/.test(token)) {
            throw new Error("Invalid number");
        }

        return Number(token);
    }

    const result = parseExpression();

    if (position !== tokens.length || !Number.isFinite(result)) {
        throw new Error("Invalid calculation");
    }

    return result;
}

function calculateResult() {
    if (!expression || /[+\-*/]$/.test(expression)) {
        return;
    }

    try {
        const result = calculate(expression);

        previous.textContent = expression + " =";

        // Remove unnecessary decimal digits
        expression = Number(result.toPrecision(12)).toString();

        justCalculated = true;
        updateDisplay();
    } catch (error) {
        display.textContent = error.message === "Cannot divide by zero"
            ? "Cannot divide by 0"
            : "Error";

        expression = "";
        justCalculated = true;
    }
}

// Button click events here
document.querySelectorAll(".btn").forEach(button => {
    button.addEventListener("click", () => {
        const number = button.dataset.number;
        const operator = button.dataset.operator;
        const action = button.dataset.action;

        if (number !== undefined) {
            addNumber(number);
        }

        if (operator) {
            addOperator(operator);
        }

        switch (action) {
            case "clear":
                clearCalculator();
                break;

            case "delete":
                deleteLast();
                break;

            case "decimal":
                addDecimal();
                break;

            case "sign":
                toggleSign();
                break;

            case "percent":
                applyPercent();
                break;

            case "equals":
                calculateResult();
                break;
        }
    });
});

// Keyboard support here
document.addEventListener("keydown", event => {
    const key = event.key;

    if (/^\d$/.test(key)) {
        addNumber(key);
    } else if (key === ".") {
        addDecimal();
    } else if (["+", "-", "*", "/"].includes(key)) {
        addOperator(key);
    } else if (key === "Enter" || key === "=") {
        event.preventDefault();
        calculateResult();
    } else if (key === "Backspace") {
        deleteLast();
    } else if (key === "Escape") {
        clearCalculator();
    } else if (key === "%") {
        applyPercent();
    }
});