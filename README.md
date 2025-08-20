# Python Calculator Web Application

A modern, responsive calculator built with Python Flask that runs on localhost.

## Features

- **Basic Operations**: Addition, subtraction, multiplication, division
- **Scientific Functions**: sin, cos, tan, log, ln, sqrt
- **Constants**: π (pi), e (Euler's number)
- **Parentheses Support**: For complex expressions
- **Keyboard Support**: Use your keyboard for input
- **Modern UI**: Beautiful gradient design with glassmorphism effects
- **Responsive Design**: Works on desktop and mobile devices

## Installation

1. Install the required dependencies:
```bash
pip install -r requirements.txt
```

2. Run the application:
```bash
python app.py
```

3. Open your web browser and navigate to:
```
http://localhost:5000
```

## Usage

### Mouse/Touch Input
- Click the buttons to input numbers and operations
- Use the scientific function buttons for advanced calculations
- Press "=" to calculate the result
- Use "C" to clear all, "CE" to clear entry, or "⌫" to delete the last character

### Keyboard Input
- **Numbers**: 0-9
- **Operations**: +, -, *, /
- **Decimal**: .
- **Parentheses**: (, )
- **Calculate**: Enter or =
- **Clear**: Escape or C
- **Delete**: Backspace

### Scientific Functions
- **sin(x)**: Sine function (input in radians)
- **cos(x)**: Cosine function (input in radians)
- **tan(x)**: Tangent function (input in radians)
- **log(x)**: Base-10 logarithm
- **ln(x)**: Natural logarithm
- **sqrt(x)**: Square root
- **π**: Pi constant (3.14159...)
- **e**: Euler's number (2.71828...)

## Examples

- Basic: `2 + 3 * 4 = 14`
- Parentheses: `(2 + 3) * 4 = 20`
- Scientific: `sin(π/2) = 1`
- Complex: `sqrt(16) + log(100) = 6`

## Project Structure

```
python-calculator/
├── app.py              # Flask application
├── requirements.txt    # Python dependencies
├── templates/
│   └── index.html     # HTML template
└── static/
    ├── style.css      # CSS styling
    └── script.js      # JavaScript functionality
```
