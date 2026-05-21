import React, { useState, useEffect } from "react";
import { supabase } from "./supabase";

export default function App() {
  // ---------------- AUTH ----------------
  const [session, setSession] = useState(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // ---------------- DATA ----------------
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);

  const [currentView, setCurrentView] = useState("dashboard");

  const [projectForm, setProjectForm] = useState({
    name: "",
    description: "",
  });

  const [taskForm, setTaskForm] = useState({
    title: "",
    project_id: "",
  });

  // ---------------- AUTH CHECK ----------------
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
    });

    const { data } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session);
      }
    );

    return () => data.subscription.unsubscribe();
  }, []);

  // ---------------- FETCH DATA ----------------
  const getProjects = async () => {
    const { data } = await supabase.from("projects").select("*");
    setProjects(data || []);
  };

  const getTasks = async () => {
    const { data } = await supabase.from("tasks").select("*");
    setTasks(data || []);
  };

  useEffect(() => {
    getProjects();
    getTasks();
  }, []);

  // ---------------- PROJECTS ----------------
  const addProject = async (e) => {
    e.preventDefault();

    await supabase.from("projects").insert([
      {
        name: projectForm.name,
        description: projectForm.description,
      },
    ]);

    setProjectForm({ name: "", description: "" });
    getProjects();
  };

  const deleteProject = async (id) => {
    await supabase.from("projects").delete().eq("id", id);
    getProjects();
  };

  // ---------------- TASKS ----------------
  const addTask = async (e) => {
    e.preventDefault();

    await supabase.from("tasks").insert([
      {
        title: taskForm.title,
        status: "TODO",
        project_id: taskForm.project_id,
      },
    ]);

    setTaskForm({ title: "", project_id: "" });
    getTasks();
  };

  const updateTaskStatus = async (id, status) => {
    await supabase.from("tasks").update({ status }).eq("id", id);
    getTasks();
  };

  const deleteTask = async (id) => {
    await supabase.from("tasks").delete().eq("id", id);
    getTasks();
  };

  // ---------------- LOGIN SCREEN ----------------
  if (!session) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="bg-white p-6 rounded shadow w-80 space-y-3">

          <h2 className="text-xl font-bold">Login</h2>

          <input
            placeholder="Email"
            className="border p-2 w-full"
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            type="password"
            placeholder="Password"
            className="border p-2 w-full"
            onChange={(e) => setPassword(e.target.value)}
          />

          <button
            className="bg-indigo-600 text-white w-full p-2"
            onClick={async () => {
              const { error } =
                await supabase.auth.signInWithPassword({
                  email,
                  password,
                });

              if (error) alert(error.message);
            }}
          >
            Login
          </button>

          <button
            className="text-blue-600 text-sm"
            onClick={async () => {
              const { error } = await supabase.auth.signUp({
                email,
                password,
              });

              if (error) alert(error.message);
              else alert("Signup successful!");
            }}
          >
            Sign Up
          </button>
        </div>
      </div>
    );
  }

  // ---------------- UI ----------------
  return (
    <div className="flex min-h-screen bg-gray-100">

      {/* SIDEBAR */}
      <div className="w-64 bg-white p-4 flex flex-col">
        <h1 className="text-xl font-bold mb-4">TaskFlow</h1>

        <button onClick={() => setCurrentView("dashboard")}>
          Dashboard
        </button>

        <button onClick={() => setCurrentView("projects")}>
          Projects
        </button>

        <button onClick={() => setCurrentView("tasks")}>
          Tasks
        </button>

        <button
          className="mt-auto text-red-600"
          onClick={() => supabase.auth.signOut()}
        >
          Logout
        </button>
      </div>

      {/* MAIN */}
      <div className="flex-1 p-6">

        {/* DASHBOARD */}
        {currentView === "dashboard" && (
          <div>
            <h1 className="text-2xl font-bold mb-4">
              Dashboard
            </h1>

            <p>Projects: {projects.length}</p>
            <p>Tasks: {tasks.length}</p>
          </div>
        )}

        {/* PROJECTS */}
        {currentView === "projects" && (
          <div>
            <h1 className="text-2xl font-bold mb-4">
              Projects
            </h1>

            <form onSubmit={addProject} className="mb-4 space-y-2">
              <input
                placeholder="Name"
                className="border p-2 w-full"
                value={projectForm.name}
                onChange={(e) =>
                  setProjectForm({
                    ...projectForm,
                    name: e.target.value,
                  })
                }
              />

              <input
                placeholder="Description"
                className="border p-2 w-full"
                value={projectForm.description}
                onChange={(e) =>
                  setProjectForm({
                    ...projectForm,
                    description: e.target.value,
                  })
                }
              />

              <button className="bg-green-600 text-white px-4 py-2">
                Add Project
              </button>
            </form>

            {projects.map((p) => (
              <div
                key={p.id}
                className="bg-white p-4 mb-2 rounded"
              >
                <h2 className="font-bold">{p.name}</h2>
                <p>{p.description}</p>

                <button
                  onClick={() => deleteProject(p.id)}
                  className="text-red-600"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}

        {/* TASKS */}
        {currentView === "tasks" && (
          <div>
            <h1 className="text-2xl font-bold mb-4">
              Tasks
            </h1>

            <form onSubmit={addTask} className="mb-4 space-y-2">

              <input
                placeholder="Task Title"
                className="border p-2 w-full"
                value={taskForm.title}
                onChange={(e) =>
                  setTaskForm({
                    ...taskForm,
                    title: e.target.value,
                  })
                }
              />

              <select
                className="border p-2 w-full"
                value={taskForm.project_id}
                onChange={(e) =>
                  setTaskForm({
                    ...taskForm,
                    project_id: e.target.value,
                  })
                }
              >
                <option value="">Select Project</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>

              <button className="bg-blue-600 text-white px-4 py-2">
                Add Task
              </button>
            </form>

            {tasks.map((t) => {
              const project = projects.find(
                (p) => p.id === t.project_id
              );

              return (
                <div
                  key={t.id}
                  className="bg-white p-4 mb-2 rounded"
                >
                  <h2 className="font-bold">{t.title}</h2>

                  <p className="text-sm text-gray-500">
                    {project?.name || "No Project"}
                  </p>

                  <select
                    value={t.status}
                    onChange={(e) =>
                      updateTaskStatus(
                        t.id,
                        e.target.value
                      )
                    }
                  >
                    <option value="TODO">TODO</option>
                    <option value="IN_PROGRESS">
                      IN_PROGRESS
                    </option>
                    <option value="DONE">DONE</option>
                  </select>

                  <button
                    onClick={() => deleteTask(t.id)}
                    className="text-red-600 ml-2"
                  >
                    Delete
                  </button>
                </div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
}