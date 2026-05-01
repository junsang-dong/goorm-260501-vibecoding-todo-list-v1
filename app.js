(() => {
  "use strict";

  const STORAGE_KEY = "tasks";
  const PREFS_KEY = "next_todo_prefs";

  const I18N = {
    ko: {
      htmlLang: "ko",
      appTitle: "Next ToDo",
      appSubtitle: "정말 정말 간단하게 오늘의 할 일 관리",
      languageLabel: "언어",
      themeLabel: "테마",
      themeLight: "라이트",
      themeDark: "다크",
      download: "Markdown 다운로드",
      inputLabel: "새 할 일",
      inputPlaceholder: "할 일을 입력하고 Enter",
      addButton: "추가",
      emptyState: "오늘 할 일이 없습니다. 위에 입력해서 추가해 보세요.",
      delete: "삭제",
      markDone: "완료 표시",
      markUndone: "완료 해제",
      todayPrefix: "Today",
      footerDate: "개발 일시: 2026.05.01",
      footerDeveloper: "개발자: Jay",
      footerWebsiteLabel: "개발자 웹사이트:",
      footerEmailLabel: "개발자 이메일:",
      footerStack:
        "기술 스택: HTML5, CSS3 (Flexbox), Vanilla JavaScript, LocalStorage, GitHub Pages",
      markdownTitle: "Next ToDo 할 일 목록",
      markdownGenerated: "생성 시각",
      markdownToday: "오늘 목록",
      markdownAll: "전체 목록",
      markdownNoTasks: "등록된 할 일이 없습니다.",
    },
    en: {
      htmlLang: "en",
      appTitle: "Next ToDo",
      appSubtitle: "A really, really simple way to manage today's tasks",
      languageLabel: "Language",
      themeLabel: "Theme",
      themeLight: "Light",
      themeDark: "Dark",
      download: "Download Markdown",
      inputLabel: "New task",
      inputPlaceholder: "Type a task and press Enter",
      addButton: "Add",
      emptyState: "No tasks for today. Add one above.",
      delete: "Delete",
      markDone: "Mark complete",
      markUndone: "Mark incomplete",
      todayPrefix: "Today",
      footerDate: "Built at: 2026.05.01",
      footerDeveloper: "Developer: Jay",
      footerWebsiteLabel: "Website:",
      footerEmailLabel: "Email:",
      footerStack:
        "Tech stack: HTML5, CSS3 (Flexbox), Vanilla JavaScript, LocalStorage, GitHub Pages",
      markdownTitle: "Next ToDo Task List",
      markdownGenerated: "Generated",
      markdownToday: "Today",
      markdownAll: "All tasks",
      markdownNoTasks: "No tasks available.",
    },
    ja: {
      htmlLang: "ja",
      appTitle: "Next ToDo",
      appSubtitle: "本当にシンプルな今日のタスク管理",
      languageLabel: "言語",
      themeLabel: "テーマ",
      themeLight: "ライト",
      themeDark: "ダーク",
      download: "Markdownをダウンロード",
      inputLabel: "新しいタスク",
      inputPlaceholder: "タスクを入力してEnter",
      addButton: "追加",
      emptyState: "今日のタスクはありません。上から追加してください。",
      delete: "削除",
      markDone: "完了にする",
      markUndone: "未完了に戻す",
      todayPrefix: "Today",
      footerDate: "開発日: 2026.05.01",
      footerDeveloper: "開発者: Jay",
      footerWebsiteLabel: "Webサイト:",
      footerEmailLabel: "メール:",
      footerStack:
        "技術スタック: HTML5, CSS3 (Flexbox), Vanilla JavaScript, LocalStorage, GitHub Pages",
      markdownTitle: "Next ToDo タスク一覧",
      markdownGenerated: "作成日時",
      markdownToday: "今日",
      markdownAll: "すべてのタスク",
      markdownNoTasks: "タスクがありません。",
    },
  };

  const getTodayKey = (date = new Date()) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  };

  const newId = () => {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
    return `t_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  };

  const createTask = (title, { dueDate = getTodayKey() } = {}) => ({
    id: newId(),
    title: title.trim(),
    completed: false,
    createdAt: Date.now(),
    dueDate,
  });

  const addTask = (tasks, title) => {
    const trimmed = title.trim();
    if (!trimmed) return tasks;
    return [createTask(trimmed), ...tasks];
  };

  const removeTask = (tasks, id) => tasks.filter((t) => t.id !== id);
  const toggleTask = (tasks, id) =>
    tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t));

  const updateTask = (tasks, id, title) => {
    const trimmed = title.trim();
    if (!trimmed) return tasks;
    return tasks.map((t) => (t.id === id ? { ...t, title: trimmed } : t));
  };

  const filterTodayTasks = (tasks, todayKey = getTodayKey()) =>
    tasks.filter((t) => t.dueDate === todayKey);

  const sortForToday = (tasks) =>
    [...tasks].sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      return b.createdAt - a.createdAt;
    });

  const loadTasks = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const saveTasks = (tasks) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // Ignore quota exceptions to avoid blocking UX.
    }
  };

  const loadPrefs = () => {
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return {
        language: ["ko", "en", "ja"].includes(parsed.language) ? parsed.language : "ko",
        theme: ["light", "dark"].includes(parsed.theme) ? parsed.theme : "light",
      };
    } catch {
      return { language: "ko", theme: "light" };
    }
  };

  const savePrefs = (prefs) => {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore preference persistence errors.
    }
  };

  const $form = document.getElementById("taskForm");
  const $input = document.getElementById("taskInput");
  const $list = document.getElementById("taskList");
  const $empty = document.getElementById("emptyState");
  const $todayLabel = document.getElementById("todayLabel");
  const $template = document.getElementById("taskItemTemplate");
  const $languageSelect = document.getElementById("languageSelect");
  const $themeSelect = document.getElementById("themeSelect");
  const $download = document.getElementById("downloadMarkdown");

  let tasks = loadTasks();
  let prefs = loadPrefs();

  const tr = () => I18N[prefs.language];

  const applyTheme = () => {
    document.documentElement.dataset.theme = prefs.theme;
  };

  const formatTodayLabel = () => {
    const locale = prefs.language === "ko" ? "ko-KR" : prefs.language === "ja" ? "ja-JP" : "en-US";
    const now = new Date();
    const formatted = new Intl.DateTimeFormat(locale, {
      month: "long",
      day: "numeric",
      weekday: "long",
    }).format(now);
    $todayLabel.textContent = `${tr().todayPrefix} · ${formatted}`;
  };

  const applyTranslations = () => {
    const text = tr();
    document.documentElement.lang = text.htmlLang;
    document.title = text.appTitle;

    document.getElementById("appTitle").textContent = text.appTitle;
    document.getElementById("appSubtitle").textContent = text.appSubtitle;
    document.getElementById("languageLabel").textContent = text.languageLabel;
    document.getElementById("themeLabel").textContent = text.themeLabel;

    $languageSelect.options[0].textContent = "한국어";
    $languageSelect.options[1].textContent = "English";
    $languageSelect.options[2].textContent = "日本語";

    $themeSelect.options[0].textContent = text.themeLight;
    $themeSelect.options[1].textContent = text.themeDark;

    $download.textContent = text.download;
    document.getElementById("taskInputLabel").textContent = text.inputLabel;
    $input.placeholder = text.inputPlaceholder;
    document.getElementById("taskAdd").textContent = text.addButton;

    $empty.textContent = text.emptyState;

    document.getElementById("footerDate").textContent = text.footerDate;
    document.getElementById("footerDeveloper").textContent = text.footerDeveloper;
    document.getElementById("footerWebsiteLabel").textContent = text.footerWebsiteLabel;
    document.getElementById("footerEmailLabel").textContent = text.footerEmailLabel;
    document.getElementById("footerStack").textContent = text.footerStack;

    formatTodayLabel();
  };

  const commitTasks = (next) => {
    tasks = next;
    saveTasks(tasks);
    render();
  };

  const buildItem = (task) => {
    const node = $template.content.firstElementChild.cloneNode(true);
    node.dataset.id = task.id;
    if (task.completed) node.classList.add("task--done");

    const checkbox = node.querySelector(".task__checkbox");
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", task.completed ? tr().markUndone : tr().markDone);

    const title = node.querySelector(".task__title");
    title.textContent = task.title;

    const del = node.querySelector(".task__delete");
    del.setAttribute("aria-label", tr().delete);
    del.title = tr().delete;

    return node;
  };

  const render = () => {
    const visible = sortForToday(filterTodayTasks(tasks));
    $list.replaceChildren(...visible.map(buildItem));
    $empty.hidden = visible.length > 0;
  };

  const beginEdit = (titleEl) => {
    if (titleEl.isContentEditable) return;
    const item = titleEl.closest(".task");
    if (!item) return;

    const id = item.dataset.id;
    const original = titleEl.textContent ?? "";

    titleEl.contentEditable = "plaintext-only";
    titleEl.classList.add("task__title--editing");
    titleEl.focus();

    const range = document.createRange();
    range.selectNodeContents(titleEl);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);

    let finished = false;
    const finish = (shouldCommit) => {
      if (finished) return;
      finished = true;
      titleEl.contentEditable = "false";
      titleEl.classList.remove("task__title--editing");
      titleEl.removeEventListener("keydown", onKeyDown);
      titleEl.removeEventListener("blur", onBlur);

      const next = (titleEl.textContent ?? "").trim();
      if (shouldCommit && next && next !== original) {
        commitTasks(updateTask(tasks, id, next));
      } else {
        titleEl.textContent = original;
      }
    };

    const onKeyDown = (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        finish(true);
      } else if (event.key === "Escape") {
        event.preventDefault();
        finish(false);
      }
    };

    const onBlur = () => finish(true);

    titleEl.addEventListener("keydown", onKeyDown);
    titleEl.addEventListener("blur", onBlur);
  };

  const buildMarkdown = () => {
    const text = tr();
    const now = new Date();
    const all = sortForToday([...tasks]);
    const today = sortForToday(filterTodayTasks(tasks));

    const lines = [
      `# ${text.markdownTitle}`,
      "",
      `- ${text.markdownGenerated}: ${now.toLocaleString()}`,
      `- Total: ${all.length}`,
      "",
      `## ${text.markdownToday}`,
      "",
    ];

    if (today.length === 0) {
      lines.push(text.markdownNoTasks, "");
    } else {
      today.forEach((task) => {
        lines.push(`- [${task.completed ? "x" : " "}] ${task.title}`);
      });
      lines.push("");
    }

    lines.push(`## ${text.markdownAll}`, "");

    if (all.length === 0) {
      lines.push(text.markdownNoTasks);
    } else {
      all.forEach((task) => {
        lines.push(`- [${task.completed ? "x" : " "}] ${task.title}`);
      });
    }

    return lines.join("\n");
  };

  const downloadMarkdown = () => {
    const blob = new Blob([buildMarkdown()], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `next-todo-${getTodayKey()}.md`;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  $form.addEventListener("submit", (event) => {
    event.preventDefault();
    const value = $input.value;
    if (!value.trim()) return;
    commitTasks(addTask(tasks, value));
    $input.value = "";
    $input.focus();
  });

  $list.addEventListener("change", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement)) return;
    if (!target.classList.contains("task__checkbox")) return;
    const item = target.closest(".task");
    if (!item) return;
    commitTasks(toggleTask(tasks, item.dataset.id));
  });

  $list.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    if (!target.classList.contains("task__delete")) return;
    const item = target.closest(".task");
    if (!item) return;
    commitTasks(removeTask(tasks, item.dataset.id));
  });

  $list.addEventListener("dblclick", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    if (!target.classList.contains("task__title")) return;
    beginEdit(target);
  });

  $languageSelect.addEventListener("change", () => {
    prefs.language = $languageSelect.value;
    savePrefs(prefs);
    applyTranslations();
    render();
  });

  $themeSelect.addEventListener("change", () => {
    prefs.theme = $themeSelect.value;
    savePrefs(prefs);
    applyTheme();
  });

  $download.addEventListener("click", downloadMarkdown);

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      formatTodayLabel();
      render();
    }
  });

  $languageSelect.value = prefs.language;
  $themeSelect.value = prefs.theme;

  applyTheme();
  applyTranslations();
  render();
})();
