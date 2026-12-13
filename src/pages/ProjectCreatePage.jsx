import "./ProjectCreatePage.css";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function ProjectCreatePage() {
  const [name, setName] = useState("");
  const [summary, setSummary] = useState("");
  const [achievementCriteria, setAchievementCriteria] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [errorMessage, setErrorMessage] = useState(null);
  const [nameError, setNameError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const navigate = useNavigate();
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage(null);
    setNameError(null);

    let hasError = false;

    if (!name.trim()) {
      setNameError("学習目標名は必須です");
      hasError = true;
    }

    if (hasError) return;
    setIsSubmitting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/projects`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          summary,
          achievement_criteria: achievementCriteria,
          due_date: dueDate,
        }),
      });

      if (!res.ok) {
        throw new Error("学習目標の追加に失敗しました");
      }

      navigate("/projects", {
        state: { message: "学習目標を追加しました" },
      });
    } catch (error) {
      console.error("Error creating project:", error);
      setErrorMessage("学習目標の追加に失敗しました");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="projectCreatePage">
      <div className="projectCreateCard">
        <p className="projectCreateEyebrow">NEW LEARNING GOAL</p>
        <h1 className="projectCreateTitle">学習目標を追加</h1>
        <p className="projectCreateMessage">
          目指す状態と期限を設定して、学習の道しるべを作りましょう。
        </p>
        <form onSubmit={handleSubmit}>
          {errorMessage && <p className="errorMessage">{errorMessage}</p>}

          <div className="projectCreateFormGroup">
            <label className="projectCreateLabel" htmlFor="goalName">
              学習目標名
            </label>
            <input
              id="goalName"
              type="text"
              className="projectCreateInput"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="例：LaravelでWebアプリを完成させる"
            />
            {nameError && <p className="fieldError">{nameError}</p>}
          </div>

          <div className="projectCreateFormGroup">
            <label className="projectCreateLabel" htmlFor="goalSummary">
              目標の概要（任意）
            </label>
            <textarea
              id="goalSummary"
              className="projectCreateTextarea"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="学ぶ内容や、達成したい状態を記入します"
            />
          </div>

          <div className="projectCreateFormGroup">
            <label className="projectCreateLabel" htmlFor="goalDueDate">
              目標期限（任意）
            </label>
            <input
              id="goalDueDate"
              type="date"
              className="projectCreateInput"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>

          <div className="projectCreateFormGroup">
            <label className="projectCreateLabel" htmlFor="achievementCriteria">
              達成条件（任意）
            </label>
            <textarea
              id="achievementCriteria"
              className="projectCreateTextarea"
              value={achievementCriteria}
              onChange={(e) => setAchievementCriteria(e.target.value)}
              placeholder="例：状態管理の仕組みを、自分の言葉で説明できる"
            />
            <p className="projectCreateHelp">
              タスクを終えたあと、何ができれば目標達成といえるかを記入します。
            </p>
          </div>

          <div className="projectCreateActions">
            <button
              type="button"
              className="projectCreateBackButton"
              onClick={() => navigate("/projects")}
            >
              キャンセル
            </button>

            <button
              type="submit"
              className="projectCreateButton"
              disabled={isSubmitting}
            >
              {isSubmitting ? "保存中..." : "学習目標を保存"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
