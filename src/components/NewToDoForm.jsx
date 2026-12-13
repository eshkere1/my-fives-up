function NewToDoForm({ newItem, setNewItem, handleSubmit }) {
  return (
    <form className="new-item-form" onSubmit={handleSubmit}>
      <div className="form-row">
        <label htmlFor="item">New Item</label>
        <input type="text" id="item" value={newItem} onChange={(event) => setNewItem(event.target.value)} />
      </div>
      <button className="btn" type="submit">Add</button>
    </form>
  );
}

export default NewToDoForm;
