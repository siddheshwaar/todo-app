
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  CheckSquare,
  Clock,
  ListTodo,
  Plus,
  Bell,
  Trash2,
  Check,
  Zap,
  Pencil,
  UserRound,
  X
} from "lucide-react";

import axios from "axios";
import "./App.css";

const API = "http://127.0.0.1:8000/todos";

function App() {
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState("");
  const [filter, setFilter] = useState("All");
  const [activePage, setActivePage] = useState("Dashboard");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [notificationOpen, setNotificationOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const fetchTasks = async () => {
    try {
      const response = await axios.get(API);
      setTasks(response.data);
      setError("");
    } catch (err) {
      setError("Could not load tasks. Check backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const addTask = async () => {
    const title = newTask.trim();

    if (!title || saving) return;

    setSaving(true);
    setError("");

    try {
      const response = await axios.post(API, { title });
      setTasks(prev => [...prev, response.data]);
      setNewTask("");
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.message ||
        "Task could not be added."
      );
    } finally {
      setSaving(false);
    }
  };

  const toggleTask = async (task) => {
    try {
      const response = await axios.put(`${API}/${task.id}`, {
        title: task.title,
        completed: !task.completed
      });

      setTasks(prev =>
        prev.map(t => t.id === task.id ? response.data : t)
      );

      setError("");
    } catch (err) {
      setError("Could not update task.");
    }
  };

  const editTask = async (task) => {
    const updatedTitle = window.prompt(
      "Edit your task:",
      task.title
    );

    if (!updatedTitle?.trim()) return;

    try {
      const response = await axios.put(`${API}/${task.id}`, {
        title: updatedTitle.trim(),
        completed: task.completed
      });

      setTasks(prev =>
        prev.map(t => t.id === task.id ? response.data : t)
      );

      setError("");
    } catch (err) {
      setError("Could not edit task.");
    }
  };

  const deleteTask = async (id) => {
    try {
      await axios.delete(`${API}/${id}`);

      setTasks(prev =>
        prev.filter(t => t.id !== id)
      );

      setError("");
    } catch (err) {
      setError("Could not delete task.");
    }
  };

  const completed = tasks.filter(task => task.completed).length;
  const pending = tasks.filter(task => !task.completed);

  const visibleTasks = tasks.filter(task =>
    filter === "All"
      ? true
      : filter === "Completed"
      ? task.completed
      : !task.completed
  );

  const goToPage = (page) => {
    setActivePage(page);
    setNotificationOpen(false);
    setProfileOpen(false);

    if (page === "Dashboard") {
      setFilter("All");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    if (page === "My Tasks") {
      setFilter("All");
      setTimeout(() => {
        document.querySelector(".task-section")?.scrollIntoView({
          behavior: "smooth"
        });
      }, 50);
    }

    if (page === "Upcoming") {
      setFilter("Pending");
      setTimeout(() => {
        document.querySelector(".task-section")?.scrollIntoView({
          behavior: "smooth"
        });
      }, 50);
    }
  };

  return (
    <div className="app">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <h2 className="logo">
          <Zap /> NOVA<span>TASK</span>
        </h2>

        <p className="menu-label">WORKSPACE</p>

        <button
          className={`nav ${activePage === "Dashboard" ? "active" : ""}`}
          onClick={() => goToPage("Dashboard")}
        >
          <LayoutDashboard /> Dashboard
        </button>

        <button
          className={`nav ${activePage === "My Tasks" ? "active" : ""}`}
          onClick={() => goToPage("My Tasks")}
        >
          <CheckSquare /> My Tasks
        </button>

        <button
          className={`nav ${activePage === "Upcoming" ? "active" : ""}`}
          onClick={() => goToPage("Upcoming")}
        >
          <Clock /> Upcoming
        </button>

        <div className="sidebar-bottom">
          Stay focused. Get things done.
        </div>

      </aside>

      {/* MAIN CONTENT */}
      <main className="main">

        {/* TOPBAR */}
        <header className="topbar">

          <div>
            <p className="muted">YOUR PERSONAL WORKSPACE</p>
            <h1>{activePage}</h1>
          </div>

          <div style={{
            display: "flex",
            alignItems: "center",
            gap: "18px"
          }}>

            {/* NOTIFICATION */}
            <div style={{ position: "relative" }}>

              <button
                className="profile"
                onClick={() => {
                  setNotificationOpen(!notificationOpen);
                  setProfileOpen(false);
                }}
                title="Notifications"
              >
                <Bell />
                {pending.length > 0 && (
                  <span style={{
                    position: "absolute",
                    top: "-5px",
                    right: "-5px",
                    background: "#ff6464",
                    color: "white",
                    borderRadius: "50%",
                    width: "18px",
                    height: "18px",
                    fontSize: "11px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center"
                  }}>
                    {pending.length}
                  </span>
                )}
              </button>

              {notificationOpen && (
                <div style={{
                  position: "absolute",
                  right: 0,
                  top: "55px",
                  width: "260px",
                  background: "#191725",
                  border: "1px solid #393348",
                  borderRadius: "12px",
                  padding: "16px",
                  zIndex: 100
                }}>

                  <h3 style={{ marginTop: 0 }}>
                    Notifications
                  </h3>

                  {pending.length === 0 ? (
                    <p className="muted">
                      No pending tasks. All caught up!
                    </p>
                  ) : (
                    <>
                      <p className="muted">
                        You have {pending.length} pending tasks.
                      </p>

                      {pending.slice(0, 5).map(task => (
                        <p key={task.id} style={{
                          fontSize: "14px",
                          borderBottom: "1px solid #393348",
                          paddingBottom: "8px"
                        }}>
                          <Clock size={14} style={{
                            display: "inline",
                            marginRight: "8px"
                          }} />
                          {task.title}
                        </p>
                      ))}
                    </>
                  )}

                </div>
              )}

            </div>

            {/* PROFILE */}
            <div style={{ position: "relative" }}>

              <button
                className="profile"
                onClick={() => {
                  setProfileOpen(!profileOpen);
                  setNotificationOpen(false);
                }}
                title="Profile"
              >
                <span>SD</span>
              </button>

              {profileOpen && (
                <div style={{
                  position: "absolute",
                  right: 0,
                  top: "55px",
                  width: "210px",
                  background: "#191725",
                  border: "1px solid #393348",
                  borderRadius: "12px",
                  padding: "16px",
                  zIndex: 100
                }}>

                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    marginBottom: "12px"
                  }}>
                    <UserRound size={24} />
                    <div>
                      <strong>SD</strong>
                      <p className="muted" style={{
                        margin: 0,
                        fontSize: "12px"
                      }}>
                        NOVA TASK User
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      goToPage("Dashboard");
                    }}
                    style={{
                      width: "100%",
                      padding: "10px",
                      borderRadius: "8px",
                      border: "none",
                      cursor: "pointer"
                    }}
                  >
                    Go to Dashboard
                  </button>

                </div>
              )}

            </div>

          </div>

        </header>

        {/* WELCOME */}
        <section className="welcome">
          <div>
            <p className="muted">YOUR PRODUCTIVITY SPACE</p>
            <h2>Make today count. ✨</h2>
            <p>Small steps every day lead to big results.</p>
          </div>

          <div className="welcome-icon">
            <Zap size={48} />
          </div>
        </section>

        {/* STATS */}
        <section className="stats">

          <div className="stat">
            <ListTodo />
            <p>Total Tasks</p>
            <h2>{tasks.length}</h2>
          </div>

          <div className="stat">
            <CheckSquare />
            <p>Completed</p>
            <h2>{completed}</h2>
          </div>

          <div className="stat">
            <Clock />
            <p>Pending</p>
            <h2>{pending.length}</h2>
          </div>

        </section>

        {/* TASK SECTION */}
        <section className="task-section">

          <div className="section-heading">
            <div>
              <h2>My Tasks</h2>
              <p className="muted">
                Manage your daily activities
              </p>
            </div>

            <span className="task-count">
              {tasks.length} Tasks
            </span>
          </div>

          {error && (
            <p className="empty" style={{ color: "#ff8888" }}>
              {error}
            </p>
          )}

          {/* ADD TASK */}
          <div className="add-task">
            <Plus />

            <input
              value={newTask}
              onChange={e => setNewTask(e.target.value)}
              onKeyDown={e => e.key === "Enter" && addTask()}
              placeholder="What needs to be done?"
            />

            <button
              onClick={addTask}
              disabled={saving || !newTask.trim()}
            >
              {saving ? "Adding..." : "Add Task"}
            </button>
          </div>

          {/* FILTERS */}
          <div className="filters">

            {["All", "Pending", "Completed"].map(f => (
              <button
                key={f}
                className={filter === f ? "selected" : ""}
                onClick={() => setFilter(f)}
              >
                {f}
              </button>
            ))}

          </div>

          {/* TASK LIST */}
          <div className="task-list">

            {loading ? (
              <p className="empty">Loading tasks...</p>
            ) : (
              visibleTasks.map(task => (
                <div
                  className={`task ${task.completed ? "finished" : ""}`}
                  key={task.id}
                >

                  <button
                    className="check"
                    onClick={() => toggleTask(task)}
                    title="Complete task"
                  >
                    {task.completed && <Check size={15} />}
                  </button>

                  <span className="task-title">
                    {task.title}
                  </span>

                  <button
                    className="delete"
                    onClick={() => editTask(task)}
                    title="Edit"
                  >
                    <Pencil size={16} />
                  </button>

                  <button
                    className="delete"
                    onClick={() => deleteTask(task.id)}
                    title="Delete"
                  >
                    <Trash2 size={17} />
                  </button>

                </div>
              ))
            )}

            {!loading && visibleTasks.length === 0 && (
              <p className="empty">
                No tasks here. Add a new task!
              </p>
            )}

          </div>

        </section>

      </main>
    </div>
  );
}

export default App;
