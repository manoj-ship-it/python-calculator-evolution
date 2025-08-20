let display = document.getElementById('display');
let currentInput = '';
let shouldResetDisplay = false;
let currentMode = 'basic';
let memoryValue = 0;
let historyVisible = false;

// Unit conversion mappings
const unitMappings = {
    length: ['mm', 'cm', 'm', 'km', 'in', 'ft', 'yd', 'mi'],
    weight: ['mg', 'g', 'kg', 't', 'oz', 'lb'],
    temperature: ['celsius', 'fahrenheit', 'kelvin']
};

// Initialize calculator
document.addEventListener('DOMContentLoaded', function() {
    setupModeSelector();
    setupUnitConverter();
    loadHistory();
    updateMemoryIndicator();
});

function appendToDisplay(value) {
    if (shouldResetDisplay) {
        currentInput = '';
        shouldResetDisplay = false;
    }
    
    currentInput += value;
    display.value = currentInput;
}

function clearDisplay() {
    currentInput = '';
    display.value = '';
}

function clearEntry() {
    currentInput = '';
    display.value = '';
}

function deleteLast() {
    currentInput = currentInput.slice(0, -1);
    display.value = currentInput;
}

async function calculate() {
    if (currentInput === '') return;
    
    try {
        // Replace display symbols with actual operators for calculation
        let expression = currentInput.replace(/×/g, '*');
        
        const response = await fetch('/calculate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ 
                expression: expression,
                mode: currentMode 
            })
        });
        
        const data = await response.json();
        
        if (data.error) {
            display.value = 'Error';
            currentInput = '';
        } else {
            display.value = data.result;
            currentInput = data.result.toString();
            shouldResetDisplay = true;
            loadHistory(); // Refresh history after calculation
        }
    } catch (error) {
        display.value = 'Error';
        currentInput = '';
    }
}

// Mode selector functionality
function setupModeSelector() {
    const modeButtons = document.querySelectorAll('.mode-btn');
    modeButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            // Remove active class from all buttons
            modeButtons.forEach(b => b.classList.remove('active'));
            // Add active class to clicked button
            this.classList.add('active');
            // Update current mode
            currentMode = this.dataset.mode;
            // Show/hide relevant UI elements
            updateModeUI();
        });
    });
}

function updateModeUI() {
    const unitConverter = document.getElementById('unitConverter');
    const scientificButtons = document.querySelectorAll('.btn.scientific');
    
    if (currentMode === 'unit_converter') {
        unitConverter.style.display = 'block';
    } else {
        unitConverter.style.display = 'none';
    }
    
    // Show/hide scientific buttons based on mode
    scientificButtons.forEach(btn => {
        if (currentMode === 'basic') {
            btn.style.display = 'none';
        } else {
            btn.style.display = 'block';
        }
    });
}

// Memory functions
async function memoryOperation(operation) {
    try {
        const value = operation === 'recall' || operation === 'clear' ? 0 : parseFloat(display.value) || 0;
        
        const response = await fetch('/memory', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ 
                operation: operation,
                value: value 
            })
        });
        
        const data = await response.json();
        
        if (data.error) {
            console.error('Memory operation error:', data.error);
        } else {
            memoryValue = data.memory_value;
            updateMemoryIndicator();
            
            if (operation === 'recall') {
                display.value = memoryValue;
                currentInput = memoryValue.toString();
                shouldResetDisplay = true;
            }
        }
    } catch (error) {
        console.error('Memory operation failed:', error);
    }
}

function updateMemoryIndicator() {
    const indicator = document.getElementById('memoryIndicator');
    indicator.textContent = `M: ${memoryValue}`;
    indicator.style.opacity = memoryValue !== 0 ? '1' : '0.5';
}

// History functionality
async function loadHistory() {
    try {
        const response = await fetch('/history');
        const data = await response.json();
        
        const historyList = document.getElementById('historyList');
        historyList.innerHTML = '';
        
        data.history.slice(-10).reverse().forEach(item => {
            const historyItem = document.createElement('div');
            historyItem.className = 'history-item';
            historyItem.innerHTML = `
                <div style="font-weight: bold;">${item.expression} = ${item.result}</div>
                <div style="font-size: 12px; color: #666; margin-top: 4px;">
                    ${new Date(item.timestamp).toLocaleString()} | ${item.mode}
                </div>
            `;
            historyItem.addEventListener('click', () => {
                display.value = item.result;
                currentInput = item.result.toString();
                shouldResetDisplay = true;
            });
            historyList.appendChild(historyItem);
        });
    } catch (error) {
        console.error('Failed to load history:', error);
    }
}

function toggleHistory() {
    const historyPanel = document.getElementById('historyPanel');
    historyVisible = !historyVisible;
    
    if (historyVisible) {
        historyPanel.classList.add('show');
        loadHistory();
    } else {
        historyPanel.classList.remove('show');
    }
}

async function clearHistory() {
    try {
        await fetch('/history/clear', { method: 'POST' });
        loadHistory();
    } catch (error) {
        console.error('Failed to clear history:', error);
    }
}

// Unit converter functionality
function setupUnitConverter() {
    const categorySelect = document.getElementById('unitCategory');
    const fromUnitSelect = document.getElementById('fromUnit');
    const toUnitSelect = document.getElementById('toUnit');
    
    categorySelect.addEventListener('change', updateUnitOptions);
    updateUnitOptions(); // Initialize with default category
    
    // Auto-convert when values change
    document.getElementById('fromValue').addEventListener('input', convertUnits);
    fromUnitSelect.addEventListener('change', convertUnits);
    toUnitSelect.addEventListener('change', convertUnits);
}

function updateUnitOptions() {
    const category = document.getElementById('unitCategory').value;
    const fromUnitSelect = document.getElementById('fromUnit');
    const toUnitSelect = document.getElementById('toUnit');
    
    // Clear existing options
    fromUnitSelect.innerHTML = '';
    toUnitSelect.innerHTML = '';
    
    // Add new options
    unitMappings[category].forEach(unit => {
        const option1 = new Option(unit, unit);
        const option2 = new Option(unit, unit);
        fromUnitSelect.add(option1);
        toUnitSelect.add(option2);
    });
    
    // Set different default values
    if (toUnitSelect.options.length > 1) {
        toUnitSelect.selectedIndex = 1;
    }
}

async function convertUnits() {
    const value = parseFloat(document.getElementById('fromValue').value);
    const fromUnit = document.getElementById('fromUnit').value;
    const toUnit = document.getElementById('toUnit').value;
    const category = document.getElementById('unitCategory').value;
    
    if (isNaN(value)) {
        document.getElementById('toValue').value = '';
        return;
    }
    
    try {
        const response = await fetch('/convert', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                value: value,
                from_unit: fromUnit,
                to_unit: toUnit,
                category: category
            })
        });
        
        const data = await response.json();
        
        if (data.error) {
            document.getElementById('toValue').value = 'Error';
        } else {
            document.getElementById('toValue').value = data.result.toFixed(6);
        }
    } catch (error) {
        document.getElementById('toValue').value = 'Error';
    }
}

// Keyboard support
document.addEventListener('keydown', function(event) {
    const key = event.key;
    
    if (key >= '0' && key <= '9') {
        appendToDisplay(key);
    } else if (key === '.') {
        appendToDisplay('.');
    } else if (key === '+') {
        appendToDisplay('+');
    } else if (key === '-') {
        appendToDisplay('-');
    } else if (key === '*') {
        appendToDisplay('*');
    } else if (key === '/') {
        event.preventDefault(); // Prevent browser search
        appendToDisplay('/');
    } else if (key === '(') {
        appendToDisplay('(');
    } else if (key === ')') {
        appendToDisplay(')');
    } else if (key === 'Enter' || key === '=') {
        event.preventDefault();
        calculate();
    } else if (key === 'Escape' || key === 'c' || key === 'C') {
        clearDisplay();
    } else if (key === 'Backspace') {
        deleteLast();
    }
});

// Prevent form submission on Enter
document.addEventListener('keypress', function(event) {
    if (event.key === 'Enter') {
        event.preventDefault();
    }
});
