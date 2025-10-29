/** @jsx createElement */
import { createElement, useState, VNode } from './jsx-runtime';
interface Todo {
    id: number;
    text: string;
    completed: boolean;
}

interface TodoItemProps {
    key?: number | string;
    todo: Todo;
    onToggle: (id: number) => void;
    onDelete: (id: number) => void;
}

interface AddTodoFormProps {
    onAdd: (text: string) => void;
}

const TodoItem = ({ todo, onToggle, onDelete }: TodoItemProps): VNode => {
    const style = todo.completed ? { textDecoration: 'line-through', color: '#888' } : {};
    return (
        <div className={`todo-item ${todo.completed ? 'completed' : ''}`} style={style}>
            <input 
                type="checkbox" 
                checked={todo.completed} 
                onChange={() => onToggle(todo.id)} 
            />
            <span>{todo.text}</span>
            <button onClick={() => onDelete(todo.id)}>Delete</button>
        </div>
    );
};

// TODO: Implement AddTodoForm component [cite: 238]
const AddTodoForm = ({ onAdd }: AddTodoFormProps): VNode => {
    const [getInputValue, setInputValue] = useState('');
    let inputValue = getInputValue();
    const handleSubmit = (event: Event) => {
        (event as any).preventDefault(); 
        if (inputValue.trim()) {
            onAdd(inputValue.trim());
            setInputValue(''); 
        }
    };
    
    const handleInputChange = (e: any) => {
        setInputValue(e.target.value); 
    }

    return (
        <form onSubmit={handleSubmit}>
            <input 
                type="text" 
                placeholder="Thêm todo mới..." 
                value={inputValue} 
                onInput={handleInputChange} 
            />
            <button type="submit">Add</button>
        </form>
    );
};

// TODO: Implement main TodoApp component [cite: 247]
const TodoApp = () => {
    const [getTodos, setTodos] = useState<Todo[]>([]);
    let todos = getTodos(); 
    const addTodo = (text: string) => {
        const newTodo: Todo = {
            id: Date.now(), 
            text,
            completed: false,
        };
        setTodos([...todos, newTodo]);
    };
    
    const toggleTodo = (id: number) => {
        setTodos(todos.map(todo => 
            todo.id === id ? { ...todo, completed: !todo.completed } : todo
        ));
    };
    
    const deleteTodo = (id: number) => {
        setTodos(todos.filter(todo => todo.id !== id));
    };
    
    const completedCount = todos.filter(t => t.completed).length;

    return (
        <div className="todo-app-container">
            <h1>Todo List Application</h1>
            
            <AddTodoForm onAdd={addTodo} />
            
            <div className="todo-list">
                {todos.map(todo => (
                    <TodoItem 
                        key={todo.id}
                        todo={todo} 
                        onToggle={toggleTodo} 
                        onDelete={deleteTodo} 
                    />
                ))}
            </div>
            
            <div className="summary">
                Total: {todos.length} | Completed: {completedCount}
            </div>
        </div>
    );
};

export { TodoApp };