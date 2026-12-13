import NewToDoForm from './components/NewToDoForm';
import ToDoList from './components/ToDoList';
import './index.css';
import { useEffect, useState } from 'react';

function App() {
  const [newItem, setNewItem] = useState('');
  const [todos, setTodos] = useState(() => {
    const localValue = localStorage.getItem('ITEMS');
    if (localValue === null) return [];
    return JSON.parse(localValue);
  });

  useEffect(() => {
    localStorage.setItem('ITEMS', JSON.stringify(todos));
  }, [todos]);

  console.log(newItem);
  console.log(todos);

  function handleSubmit(event) {
    event.preventDefault();
    const title = newItem.trim();
    if (!title) return;
    const todo = { id: crypto.randomUUID(), title, completed: false };
    setTodos((currentTodos) => [
      ...currentTodos,
      todo,
    ]);
    setNewItem('');
  }

  function toggleTodo(id, completed) {
    setTodos((currentTodos) => {
      return currentTodos.map((todo) => {
        if (todo.id === id) {
          return { ...todo, completed };
        }
        return todo;
      });
    });
  }

  function deleteTodo(id) {
    setTodos((currentTodos) => currentTodos.filter((todo) => todo.id !== id));
  }

  return (
    <main className="todo-app">
      <NewToDoForm newItem={newItem} setNewItem={setNewItem} handleSubmit={handleSubmit} />
      <h1 className="header">Todo List</h1>
      <ToDoList todos={todos} toggleTodo={toggleTodo} deleteTodo={deleteTodo} />
    </main>
  );
}

export default App;
