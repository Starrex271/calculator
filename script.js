// ================================================
// CALCULATOR — Synchronized State Engine
// Handles matching operators and links switches cleanly
// ================================================

class Calculator {
    constructor(glassExpr, glassResult, darkExpr, darkResult) {
        this.glassExpr = glassExpr;
        this.glassResult = glassResult;
        this.darkExpr = darkExpr;
        this.darkResult = darkResult;
        this.reset();
    }

    reset() {
        this.current = '0';
        this.expression = '';
        this.justEvaled = false;
        this.update();
    }

    update() {
        const displayVal = this.formatDisplay(this.current);
        const displayExpr = this.expression || '';

        // Sync inputs synchronously to both components
        if (this.glassResult) this.glassResult.textContent = displayVal;
        if (this.glassExpr) this.glassExpr.textContent = displayExpr;
        if (this.darkResult) this.darkResult.textContent = displayVal;
        if (this.darkExpr) this.darkExpr.textContent = displayExpr;
    }

    formatDisplay(val) {
        if (val === 'Error') return 'Error';
        const num = parseFloat(val);
        if (isNaN(num)) return val;

        const parts = val.toString().split('.');
        parts[0] = parseInt(parts[0]).toLocaleString('en-US');
        const formatted = parts.join('.');
        return this.justEvaled ? '=' + formatted : formatted;
    }

    appendDigit(d) {
        if (this.justEvaled) {
            this.current = d === '.' ? '0.' : d;
            this.expression = '';
            this.justEvaled = false;
        } else {
            if (d === '.' && this.current.includes('.')) return;
            this.current = this.current === '0' && d !== '.' ? d : this.current + d;
        }
        this.update();
    }

    appendOperator(op) {
        this.justEvaled = false;

        // Catch and map variant minus symbols seamlessly
        const map = { '−': '-', '×': '*', '÷': '/' };
        const jsOp = map[op] || op;

        // Updated Regex to include % so operators can be swapped seamlessly
        if (this.expression && /[\+\-\*\/%]$/.test(this.expression)) {
            this.expression = this.expression.slice(0, -1) + jsOp;
        } else {
            this.expression += (this.current || '0') + jsOp;
            this.current = '0';
        }
        this.update();
    }

    evaluate() {
        if (!this.expression) return;
        const fullExpr = this.expression + this.current;

        try {
            let result = Function('"use strict"; return (' + fullExpr + ')')();
            if (!isFinite(result)) throw new Error('Division by zero');

            result = parseFloat(result.toPrecision(12));
            this.current = result.toString();
            this.expression = fullExpr;
            this.justEvaled = true;
        } catch (e) {
            this.current = 'Error';
            this.expression = '';
            this.justEvaled = false;
        }
        this.update();
    }

    backspace() {
        if (this.justEvaled) { this.reset(); return; }
        if (this.current.length <= 1 || this.current === 'Error') {
            this.current = '0';
        } else {
            this.current = this.current.slice(0, -1);
        }
        this.update();
    }
}

// ---- EXECUTION ENTRY POINT ----
document.addEventListener('DOMContentLoaded', () => {
    const glassExpr = document.querySelector('.calc-glass .expr');
    const glassResult = document.querySelector('.calc-glass .result');
    const darkExpr = document.querySelector('.calc-dark .expr');
    const darkResult = document.querySelector('.calc-dark .result');

    const calc = new Calculator(glassExpr, glassResult, darkExpr, darkResult);

    // Bind Event Handler Listeners globally
    document.querySelectorAll('.btn, .btn-num, .btn-op, .btn-eq, .btn-zero, .btn-ac').forEach(btn => {
        btn.addEventListener('click', () => {
            const txt = btn.textContent.trim();

            if (/^[0-9]$/.test(txt) || txt === '.') {
                calc.appendDigit(txt);
                return;
            }

            if (['+', '−', '/', '*', '%'].includes(txt)) {
                calc.appendOperator(txt);
                return;
            }

            if (txt === '=') { calc.evaluate(); return; }
            if (txt === 'Ac') { calc.reset(); return; }
            if (txt === '⌫') { calc.backspace(); return; }
        });
    });

    // Keyboard capture support
    document.addEventListener('keydown', e => {
        if (e.key >= '0' && e.key <= '9') { calc.appendDigit(e.key); return; }
        if (e.key === '.') { calc.appendDigit('.'); return; }
        if (e.key === '+') { calc.appendOperator('+'); return; }
        if (e.key === '-') { calc.appendOperator('−'); return; }
        if (e.key === '*') { calc.appendOperator('*'); return; }
        if (e.key === '/') { e.preventDefault(); calc.appendOperator('/'); return; }
        if (e.key === '%') { calc.appendOperator('%'); return; } // Added native keyboard support for %
        if (e.key === 'Enter' || e.key === '=') { calc.evaluate(); return; }
        if (e.key === 'Backspace') { calc.backspace(); return; }
        if (e.key === 'Escape') { calc.reset(); return; }
    });

    // Setup mirror inputs for theme toggle switches
    const themeSwitches = document.querySelectorAll('.switch input[type="checkbox"]');

    themeSwitches.forEach(checkbox => {
        checkbox.addEventListener('change', (e) => {
            const state = e.target.checked;

            // Keeps checkbox visual states synced across instances
            themeSwitches.forEach(box => { box.checked = state; });

            if (state) {
                document.body.classList.add("dark");
            } else {
                document.body.classList.remove("dark");
            }
        });
    });
});