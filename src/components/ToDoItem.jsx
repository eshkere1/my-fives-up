function ToDoItem({ todos, toggleTodo, deleteTodo }) {
  return (
    <li>
      <label className={todos.completed ? 'completed' : ''}>
        <input type="checkbox" checked={todos.completed} onChange={(event) => toggleTodo(todos.id, event.target.checked)} />
        {todos.title}
      </label>
      <button className="btn btn-danger" type="button" onClick={() => deleteTodo(todos.id)}>Delete</button>
    </li>
  );
}

export default ToDoItem;
