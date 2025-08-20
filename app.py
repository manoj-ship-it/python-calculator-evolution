from flask import Flask, render_template, request, jsonify, session
import math
import json
from datetime import datetime

app = Flask(__name__)
app.secret_key = 'calculator_secret_key_2024'

class CalculatorModes:
    BASIC = 'basic'
    SCIENTIFIC = 'scientific'
    PROGRAMMER = 'programmer'
    UNIT_CONVERTER = 'unit_converter'

class MemoryManager:
    def __init__(self):
        self.memory = 0
    
    def memory_add(self, value):
        self.memory += value
        return self.memory
    
    def memory_subtract(self, value):
        self.memory -= value
        return self.memory
    
    def memory_recall(self):
        return self.memory
    
    def memory_clear(self):
        self.memory = 0
        return self.memory

memory_manager = MemoryManager()

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/calculate', methods=['POST'])
def calculate():
    try:
        data = request.get_json()
        expression = data.get('expression', '')
        mode = data.get('mode', CalculatorModes.BASIC)
        
        # Initialize history if not exists
        if 'history' not in session:
            session['history'] = []
        
        # Replace common math functions for evaluation
        expression = expression.replace('sin', 'math.sin')
        expression = expression.replace('cos', 'math.cos')
        expression = expression.replace('tan', 'math.tan')
        expression = expression.replace('log', 'math.log10')
        expression = expression.replace('ln', 'math.log')
        expression = expression.replace('sqrt', 'math.sqrt')
        expression = expression.replace('π', str(math.pi))
        expression = expression.replace('e', str(math.e))
        
        # Handle programmer mode (binary, hex, octal)
        if mode == CalculatorModes.PROGRAMMER:
            result = handle_programmer_calculation(expression)
        else:
            # Evaluate the expression safely
            result = eval(expression)
        
        # Add to history
        history_entry = {
            'expression': data.get('expression', ''),
            'result': result,
            'timestamp': datetime.now().isoformat(),
            'mode': mode
        }
        session['history'].append(history_entry)
        session.modified = True
        
        return jsonify({'result': result, 'error': None})
    
    except Exception as e:
        return jsonify({'result': None, 'error': str(e)})

def handle_programmer_calculation(expression):
    """Handle programmer mode calculations with binary, hex, octal"""
    # Convert hex (0x), binary (0b), octal (0o) to decimal
    if expression.startswith('0x'):
        return int(expression, 16)
    elif expression.startswith('0b'):
        return int(expression, 2)
    elif expression.startswith('0o'):
        return int(expression, 8)
    else:
        return eval(expression)

@app.route('/memory', methods=['POST'])
def memory_operation():
    try:
        data = request.get_json()
        operation = data.get('operation')
        value = data.get('value', 0)
        
        if operation == 'add':
            result = memory_manager.memory_add(float(value))
        elif operation == 'subtract':
            result = memory_manager.memory_subtract(float(value))
        elif operation == 'recall':
            result = memory_manager.memory_recall()
        elif operation == 'clear':
            result = memory_manager.memory_clear()
        else:
            return jsonify({'error': 'Invalid memory operation'})
        
        return jsonify({'memory_value': result, 'error': None})
    
    except Exception as e:
        return jsonify({'memory_value': None, 'error': str(e)})

@app.route('/history', methods=['GET'])
def get_history():
    history = session.get('history', [])
    return jsonify({'history': history})

@app.route('/history/clear', methods=['POST'])
def clear_history():
    session['history'] = []
    session.modified = True
    return jsonify({'success': True})

@app.route('/convert', methods=['POST'])
def unit_conversion():
    try:
        data = request.get_json()
        value = float(data.get('value'))
        from_unit = data.get('from_unit')
        to_unit = data.get('to_unit')
        category = data.get('category')
        
        result = convert_units(value, from_unit, to_unit, category)
        return jsonify({'result': result, 'error': None})
    
    except Exception as e:
        return jsonify({'result': None, 'error': str(e)})

def convert_units(value, from_unit, to_unit, category):
    """Unit conversion function"""
    conversions = {
        'length': {
            'mm': 0.001, 'cm': 0.01, 'm': 1, 'km': 1000,
            'in': 0.0254, 'ft': 0.3048, 'yd': 0.9144, 'mi': 1609.34
        },
        'weight': {
            'mg': 0.000001, 'g': 0.001, 'kg': 1, 't': 1000,
            'oz': 0.0283495, 'lb': 0.453592
        },
        'temperature': {
            'celsius': lambda c: c,
            'fahrenheit': lambda f: (f - 32) * 5/9,
            'kelvin': lambda k: k - 273.15
        }
    }
    
    if category == 'temperature':
        # Special handling for temperature
        celsius_value = conversions[category][from_unit](value)
        if to_unit == 'celsius':
            return celsius_value
        elif to_unit == 'fahrenheit':
            return celsius_value * 9/5 + 32
        elif to_unit == 'kelvin':
            return celsius_value + 273.15
    else:
        # Standard unit conversion
        base_value = value * conversions[category][from_unit]
        return base_value / conversions[category][to_unit]

if __name__ == '__main__':
    app.run(debug=True, host='localhost', port=5000)
