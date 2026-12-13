import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "./ProjectListPage.css";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const formatDueDate = (date) => (date ? date.replaceAll("-", "/") : "未設定");

const getDaysUntilDue = (date) => {
  if (!date) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const dueDate = new Date(`${date}T00:00:00`);

  return Math.ceil((dueDate - today) / 86400000);
};

const getDueStatus = (date) => {
  const days = getDaysUntilDue(date);

  if (days === null) {
    return { label: "期限未設定", tone: "neutral" };
  }

  if (days < 0) {
    return {
      label: `期限を${Math.abs(days)}日超過`,
      tone: "overdue",
    };
  }

  if (days === 0) {
    return { label: "本日が期限", tone: "urgent" };
  }

  if (days <= 14) {
    return {
      label: `期限まであと${days}日`,
      tone: "urgent",
    };
  }

  return {
    label: `期限まであと${days}日`,
    tone: "upcoming",
  };
};

export default function ProjectListPage() {
  const [projects, setProjects] = useState([]);
  const [flashMessage, setFlashMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sortBy, setSortBy] = useState("due-date");
  const [displayCount, setDisplayCount] = useState(3);

  const location = useLocation();
  const navigate = useNavigate();

  const projectsApiUrl = `${API_BASE_URL}/projects`;

  const fetchProjects = async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(projectsApiUrl, {
        credentials: "include",
        headers: {
          Accept: "application/json",
        },
      });

      if (res.status === 401) {
        navigate("/login");
        return;
      }

      if (!res.ok) {
        throw new Error("データ取得に失敗しました");
      }

      const data = await res.json();

      setProjects(data);
    } catch (err) {
      console.error("Error fetching projects:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  useEffect(() => {
    const message = location.state?.message;

    if (!message) return;

    setFlashMessage(message);

    navigate(location.pathname, {
      replace: true,
      state: null,
    });
  }, [location.state, location.pathname, navigate]);

  const sortedProjects = [...projects];

   sortedProjects.sort((a, b) => {
    const aDays = getDaysUntilDue(a.due_date);
    const bDays = getDaysUntilDue(b.due_date);

    const aHasNoDueDate = aDays === null;
    const bHasNoDueDate = bDays === null;

    if( aHasNoDueDate && !bHasNoDueDate){
      return 1;
    }
    if (!aHasNoDueDate && bHasNoDueDate) {
      return-1;
    }
    if (aHasNoDueDate && bHasNoDueDate) {
      return 0
    }

    return aDays - bDays;
  });


  // 並び替え後の配列から表示件数分だけ取り出す
  const visibleProjects = sortedProjects.slice(0, displayCount);

  // もっと見るボタン
  const handleShowMore = () => {
    setDisplayCount((prevCount) => prevCount + 2);
  };

  return (
    <main className="goalsPage">
      <section className="goalsPanel">
        {flashMessage && <p className="successMessage">{flashMessage}</p>}

        <header className="goalsHeader">
          <div className="headerContent">
            <h1 className="title">学習目標</h1>
            <p className="headerDescription">
              目標ごとに学習タスクを整理して、進捗を確認できます。
            </p>
          </div>

          <Link to="/projects/create" className="primaryButton">
            <span className="buttonIcon" aria-hidden="true">
              ＋
            </span>
            <span>新規目標を追加</span>
          </Link>
        </header>

        {loading && <p className="infoMessage">読み込み中...</p>}

        {error && (
          <div className="errorBox">
            <p className="errorMessage">{error}</p>
            <button
              type="button"
              className="retryButton"
              onClick={fetchProjects}
            >
              再読み込み
            </button>
          </div>
        )}

        {!loading && !error && (
          <section
            className="goalListSection"
            aria-labelledby="goal-list-heading"
          >
            <div className="goalListHeading">
              <h2 id="goal-list-heading">学習目標一覧</h2>

              <label className="sortControl">
                <span>並び替え：</span>
                <select
                  value={sortBy}
                  onChange={(event) => setSortBy(event.target.value)}
                  aria-label="目標の並び替え"
                >
                  <option value="due-date">期限が近い順</option>
                </select>
              </label>
            </div>

            <div className="goalList">
              {visibleProjects .map((project) => {
                const progress = Math.max(
                  0,
                  Math.min(100, project.progress_percent ?? 0),
                );

                const totalTasks = project.tasks_count ?? 0;
                const completedTasks = project.done_tasks_count ?? 0;

                const dueStatus = getDueStatus(project.due_date);

                return (
                  <Link
                    className="goalCard"
                    to={`/projects/${project.id}`}
                    key={project.id}
                  >
                    <span className="goalCardContent">
                      <span className="goalName">{project.name}</span>

                      <span className="goalSummary">
                        {project.summary ||
                          "目標の概要はまだ登録されていません。"}
                      </span>

                      {project.achievement_criteria && (
                        <span className="achievementCriteria">
                          <strong>達成条件：</strong>
                          {project.achievement_criteria}
                        </span>
                      )}

                      <span className="goalMeta">
                        <span className={`dueBadge ${dueStatus.tone}`}>
                          {dueStatus.label}
                        </span>

                        <span>{formatDueDate(project.due_date)}</span>
                      </span>
                    </span>

                    <span className="goalCardProgress">
                      <span className="progressLabel">
                        進捗 <b>{progress}%</b>
                      </span>

                      <span className="progressTrack">
                        <i style={{ width: `${progress}%` }} />
                      </span>

                      <span className="taskCount">
                        {completedTasks} / {totalTasks} タスク
                      </span>
                    </span>

                    <span className="goalArrow" aria-hidden="true">
                      ›
                    </span>
                  </Link>
                );
              })}

              {projects.length === 0 && (
                <div className="emptyState">
                  <span aria-hidden="true">◎</span>
                  <p>学習目標がまだありません。</p>
                  <small>
                    「新規目標を追加」から、最初の目標を作成しましょう。
                  </small>
                </div>
              )}
            </div>

            {/* まだ表示していない目標がある場合のみ表示 */}
            {displayCount < sortedProjects.length && (
              <button
                type="button"
                className="showMoreButton"
                onClick={handleShowMore}
              >
                もっと見る
              </button>
            )}
          </section>
        )}
      </section>
    </main>
  );
}
