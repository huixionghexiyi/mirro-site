(function () {
  "use strict";

  // 1. Theme toggle (persists to localStorage)
  var root = document.documentElement;
  var themeBtn = document.getElementById("theme-toggle");
  var themeIcon = document.getElementById("theme-icon");
  var themeLabel = document.getElementById("theme-label");

  function currentTheme() {
    var attr = root.getAttribute("data-theme");
    if (attr === "light" || attr === "dark") return attr;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }

  function renderThemeBtn() {
    var isDark = currentTheme() === "dark";
    if (themeIcon) themeIcon.textContent = isDark ? "☀️" : "🌙";
    if (themeLabel) themeLabel.textContent = isDark ? "浅色" : "深色";
  }

  renderThemeBtn();
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = currentTheme() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try {
        localStorage.setItem("mirro-site-theme", next);
      } catch (e) {}
      renderThemeBtn();
    });
  }

  // 2. Studio v4 Interactive Mockup: sidebar views
  var viewBtns = document.querySelectorAll("[data-view-btn]");
  var viewPanels = document.querySelectorAll("[data-view-panel]");

  viewBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var target = btn.getAttribute("data-view-btn");
      viewBtns.forEach(function (b) {
        b.classList.toggle("active", b === btn);
      });
      viewPanels.forEach(function (p) {
        p.hidden = p.getAttribute("data-view-panel") !== target;
      });
    });
  });

  // 3. Dynamic Island popover & tab switch
  var islandToggle = document.getElementById("island-toggle");
  var islandClose = document.getElementById("island-close");
  var islandPopover = document.getElementById("island-popover");
  var islandTabs = document.querySelectorAll("[data-island-tab]");
  var islandSteps = document.getElementById("island-pane-steps");
  var islandPrompt = document.getElementById("island-pane-prompt");

  function setIslandOpen(open) {
    if (!islandPopover || !islandToggle) return;
    islandPopover.hidden = !open;
    islandToggle.setAttribute("aria-expanded", open ? "true" : "false");
  }

  if (islandToggle) {
    islandToggle.addEventListener("click", function () {
      setIslandOpen(islandPopover.hidden);
    });
  }
  if (islandClose) {
    islandClose.addEventListener("click", function () {
      setIslandOpen(false);
    });
  }
  islandTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      var kind = tab.getAttribute("data-island-tab");
      islandTabs.forEach(function (t) {
        t.classList.toggle("active", t === tab);
      });
      if (islandSteps) islandSteps.hidden = kind !== "steps";
      if (islandPrompt) islandPrompt.hidden = kind !== "prompt";
    });
  });

  // 4. Inbox master-detail & interactive triage actions
  var inboxItems = document.querySelectorAll("[data-inbox-item]");
  var inboxDetails = document.querySelectorAll("[data-inbox-detail]");
  var inboxBadge = document.getElementById("inbox-badge");
  var toast = document.getElementById("demo-toast");
  var toastText = document.getElementById("demo-toast-text");
  var resetBtn = document.getElementById("demo-reset-btn");
  var resolvedSet = {};
  var toastTimer = null;

  function showToast(msg) {
    if (!toast || !toastText) return;
    toastText.textContent = msg;
    toast.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.hidden = true;
    }, 5000);
  }

  function updateInboxBadge() {
    if (!inboxBadge) return;
    var remaining = inboxItems.length - Object.keys(resolvedSet).length;
    inboxBadge.textContent = String(Math.max(0, remaining));
  }

  inboxItems.forEach(function (item) {
    item.addEventListener("click", function () {
      var id = item.getAttribute("data-inbox-item");
      inboxItems.forEach(function (i) {
        i.classList.toggle("active", i === item);
      });
      inboxDetails.forEach(function (d) {
        d.hidden = d.getAttribute("data-inbox-detail") !== id;
      });
    });
  });

  document.querySelectorAll("[data-demo-action]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var msg = btn.getAttribute("data-demo-action");
      var id = btn.getAttribute("data-resolve-item");
      if (id) {
        resolvedSet[id] = true;
        var row = document.querySelector('[data-inbox-item="' + id + '"]');
        if (row) row.classList.add("resolved");
        updateInboxBadge();
      }
      showToast(msg);
    });
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      resolvedSet = {};
      inboxItems.forEach(function (row) {
        row.classList.remove("resolved");
      });
      updateInboxBadge();
      if (toast) toast.hidden = true;
    });
  }

  // 5. Knowledge Base filter
  var kbSearch = document.getElementById("kb-search");
  var kbCards = document.querySelectorAll("[data-kb-text]");
  if (kbSearch) {
    kbSearch.addEventListener("input", function () {
      var q = kbSearch.value.trim().toLowerCase();
      kbCards.forEach(function (card) {
        var text = (card.getAttribute("data-kb-text") || "").toLowerCase();
        card.hidden = Boolean(q) && text.indexOf(q) === -1;
      });
    });
  }

  // 6. Clipboard helper
  function copyText(text, btn, defaultLabel) {
    function done() {
      btn.textContent = "已复制 ✓";
      setTimeout(function () {
        btn.textContent = defaultLabel;
      }, 1800);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(fallback);
    } else {
      fallback();
    }
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
      } catch (e) {}
      document.body.removeChild(ta);
      done();
    }
  }

  // 7. CLI Explorer
  var CLI_DATA = {
    knowledge: {
      cmd:
        "# 列出当前生效的知识卡片（自动屏蔽已归档旧卡）\n" +
        "mirro list --json\n\n" +
        "# 按标签筛选并查看个人偏好规则\n" +
        'mirro list --tag "#工作" --json\n' +
        "mirro prefs list --json",
      json:
        '{\n' +
        '  "cards": [\n' +
        '    {\n' +
        '      "id": "media-pointer-spec",\n' +
        '      "title": "媒体外链指针约定",\n' +
        '      "kind": "spec",\n' +
        '      "status": "active",\n' +
        '      "tags": ["#规范", "#架构"],\n' +
        '      "refs": 8\n' +
        '    }\n' +
        '  ]\n' +
        '}'
    },
    search: {
      cmd:
        "# SQLite FTS5 trigram 中文全文检索\n" +
        'mirro search "架构决策" --since 2026-12-01 --json\n\n' +
        "# 按自然日 + 多来源联合检索（适合每日复盘）\n" +
        "mirro search --date 2026-12-23 \\\n" +
        "  --sources agent_session,dingtalk,wechat \\\n" +
        "  --limit 500 --max-chars 80000 --json",
      json:
        '{\n' +
        '  "query": "架构决策",\n' +
        '  "count": 2,\n' +
        '  "events": [\n' +
        '    {\n' +
        '      "source": "dingtalk",\n' +
        '      "channel": "服务端架构群",\n' +
        '      "ts": "2026-12-23T14:20:00+08:00",\n' +
        '      "snippet": "媒体统一仅保留 SHA-256 指针..."\n' +
        '    }\n' +
        '  ]\n' +
        '}'
    },
    todo: {
      cmd:
        "# 查看待用户拍板的决策项\n" +
        "mirro todo list --status pending --kind decision --json\n\n" +
        "# 外部 Agent 仅可提议写入，经人确认后落盘\n" +
        'mirro todo add --kind curation --horizon today \\\n' +
        '  --title "媒体外链指针约定" --detail "仅保留 hash 指针"\n\n' +
        "# 回顾 L0 静默降噪日志\n" +
        "mirro silent list --limit 30 --json",
      json:
        '{\n' +
        '  "todos": [\n' +
        '    {\n' +
        '      "id": "todo_91f2",\n' +
        '      "kind": "decision",\n' +
        '      "status": "pending",\n' +
        '      "horizon": "today",\n' +
        '      "title": "微信取钥说明是否设为公开规则",\n' +
        '      "options": ["仅记录架构原则", "合并进插件文档卡片"]\n' +
        '    }\n' +
        '  ]\n' +
        '}'
    },
    source: {
      cmd:
        "# 查看已安装数据源与增量拉取\n" +
        "mirro source list --json\n" +
        'mirro source find wechat "项目群" --json\n' +
        "mirro source pull agent_session --json\n\n" +
        "# 读取当日复盘与云同步状态\n" +
        "mirro sync status --json",
      json:
        '{\n' +
        '  "sources": [\n' +
        '    { "id": "dingtalk", "ready": true },\n' +
        '    { "id": "wechat", "ready": true },\n' +
        '    { "id": "agent_session", "ready": true }\n' +
        '  ],\n' +
        '  "sync": { "scope": "events + media", "e2ee": true }\n' +
        '}'
    }
  };

  var cliCmdOut = document.getElementById("cli-cmd-out");
  var cliJsonOut = document.getElementById("cli-json-out");
  var cliCopyBtn = document.getElementById("cli-copy-btn");
  var cliTabs = document.querySelectorAll("[data-cli-tab]");
  var activeCliKey = "knowledge";

  function renderCli(key) {
    activeCliKey = key;
    var entry = CLI_DATA[key];
    if (!entry) return;
    if (cliCmdOut) cliCmdOut.textContent = entry.cmd;
    if (cliJsonOut) cliJsonOut.textContent = entry.json;
  }

  renderCli(activeCliKey);
  cliTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      var key = tab.getAttribute("data-cli-tab");
      cliTabs.forEach(function (t) {
        t.classList.toggle("active", t === tab);
      });
      renderCli(key);
    });
  });

  if (cliCopyBtn) {
    cliCopyBtn.addEventListener("click", function () {
      copyText(CLI_DATA[activeCliKey].cmd, cliCopyBtn, "复制命令");
    });
  }

  // 8. Quickstart tabs
  var QS_DATA = {
    dev:
      "git clone https://github.com/huixionghexiyi/mirro.git # 私有仓库，需有访问权限\n" +
      "cd mirro\n\n" +
      "# 运行 Rust 核心测试（含 FTS5 trigram 中文检索）\n" +
      "cargo test\n\n" +
      "# 安装前端依赖并启动桌面端热更新开发模式\n" +
      "(cd apps/studio && npm install && npm run tauri dev)",
    pack:
      "# 查看当前 4 处统一版本号\n" +
      "node scripts/bump-version.mjs --show\n\n" +
      "# 一键打包 macOS .dmg（含内置 mirro Sidecar）\n" +
      "./scripts/pack.sh\n\n" +
      "# Windows PowerShell 一键打包 .exe / .msi\n" +
      ".\\scripts\\pack.ps1",
    cli:
      "# 初始化本地记忆库（默认 ~/mirro-memory）\n" +
      "mirro init\n\n" +
      "# 查看数据源就绪状态并拉取消息\n" +
      "mirro source list --json\n" +
      "mirro source pull dingtalk\n" +
      "mirro source pull wechat\n" +
      "mirro source pull agent_session"
  };

  var qsOut = document.getElementById("qs-cmd-out");
  var qsCopyBtn = document.getElementById("qs-copy-btn");
  var qsTabs = document.querySelectorAll("[data-qs-tab]");
  var activeQsKey = "dev";

  function renderQs(key) {
    activeQsKey = key;
    if (qsOut) qsOut.textContent = QS_DATA[key] || "";
  }

  renderQs(activeQsKey);
  qsTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      var key = tab.getAttribute("data-qs-tab");
      qsTabs.forEach(function (t) {
        t.classList.toggle("active", t === tab);
      });
      renderQs(key);
    });
  });

  if (qsCopyBtn) {
    qsCopyBtn.addEventListener("click", function () {
      copyText(QS_DATA[activeQsKey], qsCopyBtn, "复制脚本");
    });
  }
})();
