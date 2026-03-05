import React, { useState, useEffect, useCallback } from 'react';
import { Minus, Plus, Equal } from 'lucide-react';

type Operator = '/' | '*' | '-' | '+' | null;

export default function Calculator() {
  const [display, setDisplay] = useState('0');
  const [firstOperand, setFirstOperand] = useState<number | null>(null);
  const [operator, setOperator] = useState<Operator>(null);
  const [waitingForSecondOperand, setWaitingForSecondOperand] = useState(false);
  const [history, setHistory] = useState<string>('');

  const inputDigit = (digit: string) => {
    if (waitingForSecondOperand) {
      setDisplay(digit);
      setWaitingForSecondOperand(false);
    } else {
      setDisplay(display === '0' ? digit : display + digit);
    }
  };

  const inputDecimal = () => {
    if (waitingForSecondOperand) {
      setDisplay('0.');
      setWaitingForSecondOperand(false);
      return;
    }

    if (!display.includes('.')) {
      setDisplay(display + '.');
    }
  };

  const clear = () => {
    setDisplay('0');
    setFirstOperand(null);
    setOperator(null);
    setWaitingForSecondOperand(false);
    setHistory('');
  };

  const performOperation = (nextOperator: Operator) => {
    const inputValue = parseFloat(display);

    if (firstOperand === null) {
      setFirstOperand(inputValue);
    } else if (operator) {
      const result = calculate(firstOperand, inputValue, operator);
      setDisplay(String(result));
      setFirstOperand(result);
    }

    setWaitingForSecondOperand(true);
    setOperator(nextOperator);
    setHistory(firstOperand === null ? `${inputValue} ${nextOperator}` : `${firstOperand} ${operator} ${inputValue} ${nextOperator}`); // Simplified history update
  };

  const calculate = (first: number, second: number, op: Operator): number => {
    switch (op) {
      case '+': return first + second;
      case '-': return first - second;
      case '*': return first * second;
      case '/': return first / second;
      default: return second;
    }
  };

  const handleEqual = () => {
    if (!operator || firstOperand === null) return;

    const inputValue = parseFloat(display);
    const result = calculate(firstOperand, inputValue, operator);
    
    setHistory(`${firstOperand} ${operator} ${inputValue} =`);
    setDisplay(String(result));
    setFirstOperand(null);
    setOperator(null);
    setWaitingForSecondOperand(true);
  };

  const handleSqrt = () => {
    const inputValue = parseFloat(display);
    if (inputValue < 0) {
      setDisplay('Error');
      setWaitingForSecondOperand(true);
      return;
    }
    const result = Math.sqrt(inputValue);
    setDisplay(String(result));
    setHistory(`√(${inputValue})`);
    setWaitingForSecondOperand(true);
  };

  const handleBackspace = () => {
    if (waitingForSecondOperand) return;
    setDisplay(display.length > 1 ? display.slice(0, -1) : '0');
  };

  const handleSignChange = () => {
    const inputValue = parseFloat(display);
    setDisplay(String(inputValue * -1));
  };

  const handlePercent = () => {
    const inputValue = parseFloat(display);
    setDisplay(String(inputValue / 100));
  };

  // Keyboard support
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    const { key } = event;

    if (/\d/.test(key)) {
      event.preventDefault();
      inputDigit(key);
    } else if (key === '.') {
      event.preventDefault();
      inputDecimal();
    } else if (key === 'Backspace') {
      event.preventDefault();
      handleBackspace();
    } else if (key === 'Enter' || key === '=') {
      event.preventDefault();
      handleEqual();
    } else if (key === '+') {
      event.preventDefault();
      performOperation('+');
    } else if (key === '-') {
      event.preventDefault();
      performOperation('-');
    } else if (key === '*') {
      event.preventDefault();
      performOperation('*');
    } else if (key === '/') {
      event.preventDefault();
      performOperation('/');
    } else if (key === 's') {
      event.preventDefault();
      handleSqrt();
    } else if (key === 'Escape') {
      event.preventDefault();
      clear();
    }
  }, [display, firstOperand, operator, waitingForSecondOperand]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);

  // Helper for button styling
  const Button = ({ 
    onClick, 
    className = "", 
    children, 
    variant = "default",
    isActive = false
  }: { 
    onClick: () => void, 
    className?: string, 
    children: React.ReactNode,
    variant?: "default" | "operator" | "action" | "accent",
    isActive?: boolean
  }) => {
    const baseStyles = "h-16 sm:h-20 text-xl sm:text-2xl font-medium rounded-2xl transition-all duration-150 active:scale-95 flex items-center justify-center select-none";
    
    const variants = {
      default: "bg-zinc-800 text-zinc-100 hover:bg-zinc-700",
      operator: isActive 
        ? "bg-white text-amber-600" 
        : "bg-amber-600 text-white hover:bg-amber-500",
      action: "bg-zinc-300 text-zinc-900 hover:bg-zinc-200",
      accent: "bg-zinc-700 text-zinc-100 hover:bg-zinc-600"
    };

    return (
      <button 
        onClick={onClick}
        className={`${baseStyles} ${variants[variant]} ${className}`}
      >
        {children}
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-sm bg-black rounded-[2rem] p-6 shadow-2xl border border-zinc-800">
        
        {/* Display Area */}
        <div className="mb-6 flex flex-col items-end justify-end h-32 px-2">
          <div className="text-zinc-500 text-sm font-mono h-6 mb-1 tracking-wider overflow-hidden text-ellipsis whitespace-nowrap w-full text-right">
            {history}
          </div>
          <div className="text-white text-5xl sm:text-6xl font-light tracking-tight overflow-x-auto w-full text-right scrollbar-hide">
            {display}
          </div>
        </div>

        {/* Keypad */}
        <div className="grid grid-cols-4 gap-3 sm:gap-4">
          
          {/* Row 1 */}
          <Button variant="action" onClick={clear}>AC</Button>
          <Button variant="action" onClick={handleSignChange}>+/-</Button>
          <Button variant="action" onClick={handlePercent}>%</Button>
          <Button variant="operator" isActive={operator === '/'} onClick={() => performOperation('/')}>
            <span className="text-2xl">÷</span>
          </Button>

          {/* Row 2 */}
          <Button onClick={() => inputDigit('7')}>7</Button>
          <Button onClick={() => inputDigit('8')}>8</Button>
          <Button onClick={() => inputDigit('9')}>9</Button>
          <Button variant="operator" isActive={operator === '*'} onClick={() => performOperation('*')}>
            <span className="text-2xl">×</span>
          </Button>

          {/* Row 3 */}
          <Button onClick={() => inputDigit('4')}>4</Button>
          <Button onClick={() => inputDigit('5')}>5</Button>
          <Button onClick={() => inputDigit('6')}>6</Button>
          <Button variant="operator" isActive={operator === '-'} onClick={() => performOperation('-')}>
            <Minus size={28} />
          </Button>

          {/* Row 4 */}
          <Button onClick={() => inputDigit('1')}>1</Button>
          <Button onClick={() => inputDigit('2')}>2</Button>
          <Button onClick={() => inputDigit('3')}>3</Button>
          <Button variant="operator" isActive={operator === '+'} onClick={() => performOperation('+')}>
            <Plus size={28} />
          </Button>

          {/* Row 5 */}
          <Button onClick={() => inputDigit('0')}>0</Button>
          <Button onClick={inputDecimal}>.</Button>
          <Button variant="accent" onClick={handleSqrt}>
            <span className="font-serif italic">√</span>
          </Button>
          <Button variant="operator" onClick={handleEqual}>
            <Equal size={28} />
          </Button>
        </div>
      </div>
    </div>
  );
}
