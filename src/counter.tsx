
/** @jsx createElement */
import { createElement, useState, VNode, ComponentProps } from './jsx-runtime';
// TODO: Define ButtonProps interface
interface ButtonProps {
    onClick: (event: Event) => void;
    children?: (VNode | string | number) | (VNode | string | number)[]; 
    className?: string;
}

// TODO: Create a Button component 
const Button = (props: ButtonProps): VNode => {
    return (
        <button className={props.className} onClick={props.onClick}>
            {props.children}
        </button>
    );
};

// TODO: Define CounterProps interface 
interface CounterProps {
    initialCount?: number;
    key?: number | string;
}

// TODO: Create Counter component 
const Counter = (props: CounterProps) => {
    const [getCount, setCount] = useState(props.initialCount ?? 0);
    let count = getCount();
    const increment = () => { setCount(getCount() + 1); };
    const decrement = () => { setCount(getCount() - 1); };
    const reset = () => { setCount(props.initialCount ?? 0); };
    return (
        <div className="counter">
            <h2>Count: {count}</h2>
            <div className="buttons">
                <Button onClick={increment}>+</Button>
                <Button onClick={decrement}>-</Button>
                <Button onClick={reset}>Reset</Button>
            </div>
        </div>
    );
};

// TODO: Export Counter component 
export { Counter };