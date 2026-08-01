import { useEffect, useState } from 'react';

const STORAGE_KEY = 'crud.items';

const loadItems = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const Crud = () => {
  const [items, setItems] = useState(loadItems);
  const [text, setText] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState('');

  // Persist on every change (Read is backed by localStorage).
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  // Create
  const addItem = (e) => {
    e.preventDefault();
    const value = text.trim();
    if (!value) return;
    setItems((prev) => [{ id: Date.now(), text: value }, ...prev]);
    setText('');
  };

  // Delete — a row in edit mode shows Save/Cancel instead of Delete, so the
  // item being edited can never be the one deleted here.
  const deleteItem = (id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  // Update — enter edit mode
  const startEdit = (item) => {
    setEditingId(item.id);
    setEditingText(item.text);
  };

  // Update — commit
  const saveEdit = (id) => {
    const value = editingText.trim();
    if (!value) return;
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, text: value } : item))
    );
    setEditingId(null);
  };

  return (
    <div className="crud">
      <h2>Items</h2>

      <form className="crud-form" onSubmit={addItem}>
        <input
          className="crud-input"
          value={text}
          placeholder="Add an item…"
          onChange={(e) => setText(e.target.value)}
        />
        <button type="submit">Add</button>
      </form>

      {items.length === 0 ? (
        <p className="crud-empty">No items yet. Add one above.</p>
      ) : (
        <ul className="crud-list">
          {items.map((item) => (
            <li key={item.id} className="crud-item">
              {editingId === item.id ? (
                <>
                  <input
                    className="crud-input"
                    value={editingText}
                    autoFocus
                    onChange={(e) => setEditingText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') saveEdit(item.id);
                      if (e.key === 'Escape') setEditingId(null);
                    }}
                  />
                  <div className="crud-actions">
                    <button onClick={() => saveEdit(item.id)}>Save</button>
                    <button className="ghost" onClick={() => setEditingId(null)}>
                      Cancel
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <span className="crud-text">{item.text}</span>
                  <div className="crud-actions">
                    <button onClick={() => startEdit(item)}>Edit</button>
                    <button className="danger" onClick={() => deleteItem(item.id)}>
                      Delete
                    </button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default Crud;
