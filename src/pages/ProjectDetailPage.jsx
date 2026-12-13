import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import "./ProjectDetailPage.css";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const initialTask = {
  name: "",
  description: "",
  planned_date: "",
  planned_minutes: "60",
  status: "not_started",
};
const statusLabels = {
  not_started: "未着手",
  in_progress: "進行中",
  completed: "完了",
};

export default function ProjectDetailPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isTaskFormOpen, setIsTaskFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [taskForm, setTaskForm] = useState(initialTask);
  const [formError, setFormError] = useState("");

  const fetchProject = async () => {
    try {
      setError("");
      const response = await fetch(`${API_BASE_URL}/projects/${projectId}`, {
        credentials: "include",
        headers: { Accept: "application/json" },
      });
      if (response.status === 401) return navigate("/login");
      if (!response.ok) throw new Error("学習目標を取得できませんでした。");
      setProject(await response.json());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProject();
  }, [projectId]);

  const closeTaskForm = () => {
    setIsTaskFormOpen(false);
    setEditingTask(null);
    setTaskForm(initialTask);
    setFormError("");
  };

  const openTaskForm = (task = null) => {
    setEditingTask(task);
    setTaskForm(
      task
        ? {
            name: task.name,
            description: task.description || "",
            planned_date: task.planned_date || "",
            planned_minutes: String(task.planned_minutes || 60),
            status: task.status,
          }
        : initialTask,
    );
    setIsTaskFormOpen(true);
  };

  const saveTask = async (event) => {
    event.preventDefault();
    setFormError("");
    const url = editingTask
      ? `${API_BASE_URL}/tasks/${editingTask.id}`
      : `${API_BASE_URL}/projects/${projectId}/tasks`;
    const response = await fetch(url, {
      method: editingTask ? "PATCH" : "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        ...taskForm,
        planned_minutes: Number(taskForm.planned_minutes),
      }),
    });
    if (!response.ok) {
      setFormError("入力内容を確認してください。");
      return;
    }
    closeTaskForm();
    fetchProject();
  };

  const updateStatus = async (task, status) => {
    const response = await fetch(`${API_BASE_URL}/tasks/${task.id}`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (response.ok) fetchProject();
  };

  const deleteTask = async (task) => {
    if (!window.confirm(`「${task.name}」を削除しますか？`)) return;
    const response = await fetch(`${API_BASE_URL}/tasks/${task.id}`, {
      method: "DELETE",
      credentials: "include",
    });
    if (response.ok) fetchProject();
  };

  const deleteGoal = async () => {
    if (!window.confirm(`「${project.name}」を削除しますか？`)) return;
    const response = await fetch(`${API_BASE_URL}/projects/${projectId}`, {
      method: "DELETE",
      credentials: "include",
    });
    if (response.ok)
      navigate("/projects", { state: { message: "学習目標を削除しました" } });
  };

  if (loading) return <main className="goalDetailPage">読み込み中...</main>;
  if (error || !project)
    return (
      <main className="goalDetailPage">
        <p className="detailError">{error || "学習目標が見つかりません。"}</p>
        <Link to="/projects">学習目標一覧へ戻る</Link>
      </main>
    );

  const taskCount = project.tasks_count ?? project.tasks.length;
  const doneCount = project.done_tasks_count ?? 0;

  return (
    <main className="goalDetailPage">
      <Link className="backToGoals" to="/projects">
        ← 学習目標一覧に戻る
      </Link>
      <section className="goalOverview">
        <div className="goalIcon">&lt;/&gt;</div>
        <div className="goalText">
          <p className="detailEyebrow">LEARNING GOAL</p>
          <h1>{project.name}</h1>
          <p>{project.summary || "目標の概要はまだ登録されていません。"}</p>
        </div>
        <div className="goalActions">
          <Link to={`/projects/${project.id}/edit`} className="outlineButton">
            ✎ 編集
          </Link>
          <button className="deleteGoalButton" onClick={deleteGoal}>
            ⌫ 削除
          </button>
        </div>
      </section>

      <section className="goalStats">
        <div>
          ▣ <span>期限</span>
          <strong>{project.due_date || "未設定"}</strong>
        </div>
        <div className="goalProgress">
          <span>
            進捗率 <b>{project.progress_percent ?? 0}%</b>
          </span>
          <div className="detailProgressTrack">
            <i style={{ width: `${project.progress_percent ?? 0}%` }} />
          </div>
        </div>
        <strong className="taskCount">
          {doneCount} / {taskCount} タスク
        </strong>
      </section>

      <section className="taskSection">
        <div className="taskSectionHeader">
          <div>
            <h2>目標のタスク</h2>
            <p>
              予定日を設定したタスクは、ホーム画面の「今日取り組むタスク」に表示できます。
            </p>
          </div>
          <button className="addTaskButton" onClick={() => openTaskForm()}>
            ＋ タスクを追加
          </button>
        </div>
        <div className="taskTableWrap">
          <table className="learningTaskTable">
            <thead>
              <tr>
                <th>タスク名</th>
                <th>予定日</th>
                <th>予定時間</th>
                <th>ステータス</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {project.tasks.map((task) => (
                <tr key={task.id}>
                  <td>
                    <b>{task.name}</b>
                    {task.description && <small>{task.description}</small>}
                  </td>
                  <td>{task.planned_date || "未設定"}</td>
                  <td>{task.planned_minutes}分</td>
                  <td>
                    <select
                      className={`statusSelect ${task.status}`}
                      value={task.status}
                      onChange={(e) => updateStatus(task, e.target.value)}
                    >
                      {Object.entries(statusLabels).map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="taskOperations">
                    <button
                      aria-label={`${task.name}を編集`}
                      onClick={() => openTaskForm(task)}
                    >
                      ✎
                    </button>
                    <button
                      aria-label={`${task.name}を削除`}
                      onClick={() => deleteTask(task)}
                    >
                      ⌫
                    </button>
                  </td>
                </tr>
              ))}
              {!project.tasks.length && (
                <tr>
                  <td className="noTasks" colSpan="5">
                    タスクはまだありません。「タスクを追加」から学習の予定を作成しましょう。
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {isTaskFormOpen && (
        <div className="taskModalOverlay" onClick={closeTaskForm}>
          <form
            className="taskModal"
            onSubmit={saveTask}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="closeModal"
              onClick={closeTaskForm}
            >
              ×
            </button>
            <h2>{editingTask ? "タスクを編集" : "タスクを追加"}</h2>
            {formError && <p className="detailError">{formError}</p>}
            <label>
              タスク名<span>必須</span>
              <input
                required
                value={taskForm.name}
                onChange={(e) =>
                  setTaskForm({ ...taskForm, name: e.target.value })
                }
                placeholder="例：HTMLの基礎を学習する"
              />
            </label>
            <label>
              説明
              <textarea
                value={taskForm.description}
                onChange={(e) =>
                  setTaskForm({ ...taskForm, description: e.target.value })
                }
                placeholder="学習する内容や完了の目安"
              />
            </label>
            <div className="taskFormRow">
              <label>
                予定日
                <input
                  type="date"
                  value={taskForm.planned_date}
                  onChange={(e) =>
                    setTaskForm({ ...taskForm, planned_date: e.target.value })
                  }
                />
              </label>
              <label>
                予定時間（分）
                <input
                  required
                  type="number"
                  min="1"
                  max="1440"
                  value={taskForm.planned_minutes}
                  onChange={(e) =>
                    setTaskForm({
                      ...taskForm,
                      planned_minutes: e.target.value,
                    })
                  }
                />
              </label>
            </div>
            <label>
              ステータス
              <select
                value={taskForm.status}
                onChange={(e) =>
                  setTaskForm({ ...taskForm, status: e.target.value })
                }
              >
                {Object.entries(statusLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <div className="taskModalActions">
              <button type="button" onClick={closeTaskForm}>
                キャンセル
              </button>
              <button type="submit">
                {editingTask ? "保存する" : "追加する"}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
