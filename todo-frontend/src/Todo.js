import React, { useEffect, useState } from "react";

export default function Todo() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [todos, setTodos] = useState([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);

  const apiUrl = "https://todo-2-hpdc.onrender.com";

  // load all todos on mount
  useEffect(() => {
    fetch(apiUrl + "/todos")
      .then((res) => res.json())
      .then((data) => {
        setTodos(data);
      })
      .catch(() => {
        setError("Unable to load todos");
      });
  }, []);

  const clearForm = () => {
    setTitle("");
    setDescription("");
    setEditingId(null);
  };

  const handleSubmit = () => {
    if (title.trim() === "" || description.trim() === "") {
      setError("Title and Description cannot be empty");
      setMessage("");
      return;
    }

    // CREATE
    if (editingId === null) {
      fetch(apiUrl + "/todos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description }),
      })
        .then((res) => {
          if (!res.ok) throw new Error();
          return res.json();
        })
        .then((newTodo) => {
          setTodos([...todos, newTodo]);
          setMessage("Item added successfully");
          setError("");
          clearForm();
        })
        .catch(() => {
          setError("Unable to create Todo item");
          setMessage("");
        });
    } else {
      // UPDATE
      fetch(apiUrl + "/todos/" + editingId, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description }),
      })
        .then((res) => {
          if (!res.ok) throw new Error();
          return res.json();
        })
        .then((updated) => {
          setTodos(todos.map((t) => (t._id === updated._id ? updated : t)));
          setMessage("Item updated successfully");
          setError("");
          clearForm();
        })
        .catch(() => {
          setError("Unable to update Todo item");
          setMessage("");
        });
    }
  };

  const handleEdit = (todo) => {
    setTitle(todo.title);
    setDescription(todo.description);
    setEditingId(todo._id);
    setMessage("");
    setError("");
  };

  const handleDelete = (id) => {
    fetch(apiUrl + "/todos/" + id, { method: "DELETE" })
      .then((res) => {
        if (!res.ok && res.status !== 204) throw new Error();
        setTodos(todos.filter((t) => t._id !== id));
      })
      .catch(() => {
        setError("Unable to delete Todo item");
        setMessage("");
      });
  };

  return (
    <div className="container-fluid p-0">
      <div className="row p-3 bg-success text-light">
        <h1>ToDo Project with MERN stack</h1>
      </div>

      <div className="container mt-3">
        <div className="row">
          <h3>Add Item</h3>

          {message && <p className="text-success">{message}</p>}
          {error && <p className="text-danger">{error}</p>}

          <div className="form-group d-flex gap-2 mb-3">
            <input
              placeholder="Title"
              onChange={(e) => setTitle(e.target.value)}
              value={title}
              className="form-control"
            />
            <input
              placeholder="Description"
              onChange={(e) => setDescription(e.target.value)}
              value={description}
              className="form-control"
            />
            <button className="btn btn-dark" onClick={handleSubmit}>
              {editingId === null ? "Submit" : "Update"}
            </button>
          </div>
        </div>

        <div className="row mt-3">
          <h3>Tasks</h3>

          {todos.map((todo) => (
            <div
              key={todo._id}
              className="card mb-2"
              style={{ backgroundColor: "#00bcd4", color: "#000" }}
            >
              <div className="card-body d-flex justify-content-between align-items-center">
                <div>
                  <h5 className="card-title mb-1">{todo.title}</h5>
                  <p className="card-text mb-0">{todo.description}</p>
                </div>
                <div>
                  <button
                    className="btn btn-warning me-2"
                    onClick={() => handleEdit(todo)}
                  >
                    Edit
                  </button>
                  <button
                    className="btn btn-danger"
                    onClick={() => handleDelete(todo._id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
