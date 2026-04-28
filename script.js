const PLAYER_STORAGE_KEY = "publicUtilityPlayers";
const SELECTED_PLAYER_KEY = "publicUtilitySelectedPlayer";
const INVENTORY_GOLD_KEY = "publicUtilityGold";
const INVENTORY_ITEMS_KEY = "publicUtilityItems";
const NOTEBOOK_KEY = "publicUtilityNotebookNotes";
const CANVAS_DRAWING_KEY = "publicUtilityCanvasDrawing";
const MAP_DRAWING_KEY = "publicUtilityMapDrawing";
const CANVAS_STICKIES_KEY = "publicUtilityCanvasStickies";
const MAP_STICKIES_KEY = "publicUtilityMapStickies";

const defaultPlayers = [
  { id: 1, name: "Player 1", color: "green" },
  { id: 2, name: "Player 2", color: "red" },
  { id: 3, name: "Player 3", color: "blue" },
  { id: 4, name: "Player 4", color: "yellow" }
];

const availablePlayerColors = [
  "green",
  "red",
  "blue",
  "yellow",
  "orange",
  "purple",
  "pink",
  "lightblue",
  "darkgreen"
];

const playerColorMap = {
  green: "#49e43c",
  red: "#ff4343",
  blue: "#3796ff",
  yellow: "#ffd83a",
  orange: "#ff8a2a",
  purple: "#9b6dff",
  pink: "#ff5aa8",
  lightblue: "#7dc9ff",
  darkgreen: "#1fd36a"
};

function getPlayers() {
  const stored = localStorage.getItem(PLAYER_STORAGE_KEY);
  return stored ? JSON.parse(stored) : defaultPlayers;
}

function savePlayers(players) {
  localStorage.setItem(PLAYER_STORAGE_KEY, JSON.stringify(players));
}

function getSelectedPlayerId() {
  return localStorage.getItem(SELECTED_PLAYER_KEY);
}

function saveSelectedPlayerId(id) {
  localStorage.setItem(SELECTED_PLAYER_KEY, String(id));
}

function getSelectedPlayer() {
  const players = getPlayers();
  const selectedId = Number(getSelectedPlayerId()) || 1;
  return players.find((player) => player.id === selectedId) || players[0];
}

function renderTopPlayerIcon() {
  const el = document.getElementById("topPlayerIcon");
  if (!el) return;
  const player = getSelectedPlayer();
  if (!player) return;

  el.textContent = (player.name || "P").trim().charAt(0).toUpperCase() || "P";
  el.style.color = playerColorMap[player.color] || "#f7f2ea";
}

/* HOME */
function renderPlayers() {
  const list = document.getElementById("playerList");
  if (!list) return;

  const players = getPlayers();
  const selectedId = Number(getSelectedPlayerId());

  list.innerHTML = "";

  players.forEach((player) => {
    const row = document.createElement("div");
    row.className = "player-row";

    const iconSlot = document.createElement("div");
    iconSlot.className = "player-icon-slot";
    const icon = document.createElement("div");
    icon.className = "player-profile-icon";
    icon.textContent = (player.name || "P").trim().charAt(0).toUpperCase() || "P";
    icon.style.color = playerColorMap[player.color] || "#f7f2ea";

    const isSelected = selectedId === player.id;
    iconSlot.appendChild(isSelected ? icon : document.createElement("div"));

    const button = document.createElement("button");
    button.type = "button";
    button.className = `player-button player-dynamic player-${player.color}${isSelected ? " selected" : ""}`;
    button.dataset.player = String(player.id);
    button.dataset.color = player.color;

    const nameSpan = document.createElement("span");
    nameSpan.className = "player-name";
    nameSpan.textContent = player.name;
    button.appendChild(nameSpan);

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "side-edit-btn";
    editBtn.dataset.player = String(player.id);
    editBtn.textContent = "Edit";

    if (isSelected) {
      row.classList.add("selected-row");
    }

    row.appendChild(iconSlot);
    row.appendChild(button);
    row.appendChild(editBtn);
    list.appendChild(row);
  });

  renderTopPlayerIcon();
}

function ensureValidSelectedPlayer() {
  const players = getPlayers();
  if (!players.length) {
    localStorage.removeItem(SELECTED_PLAYER_KEY);
    return;
  }

  const selectedId = Number(getSelectedPlayerId());
  const exists = players.some((p) => p.id === selectedId);
  if (!exists) {
    saveSelectedPlayerId(players[0].id);
  }

  renderTopPlayerIcon();
}

function openPlayerEditor(playerId) {
  const editor = document.getElementById("playerEditor");
  const nameInput = document.getElementById("playerEditorName");
  const colorsWrap = document.getElementById("playerEditorColors");
  const saveBtn = document.getElementById("playerEditorSaveBtn");
  const removeBtn = document.getElementById("playerEditorRemoveBtn");
  const cancelBtn = document.getElementById("playerEditorCancelBtn");
  if (!editor || !nameInput || !colorsWrap || !saveBtn || !removeBtn || !cancelBtn) return;

  const players = getPlayers();
  const player = players.find((entry) => entry.id === playerId);
  if (!player) return;

  editor.hidden = false;
  editor.dataset.playerId = String(playerId);
  editor.dataset.selectedColor = player.color;

  nameInput.value = player.name;
  nameInput.focus();
  nameInput.setSelectionRange(nameInput.value.length, nameInput.value.length);

  colorsWrap.innerHTML = "";
  availablePlayerColors.forEach((color) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `color-choice-btn player-${color}${color === player.color ? " selected" : ""}`;
    btn.dataset.color = color;
    btn.textContent = color;
    colorsWrap.appendChild(btn);
  });

  function close() {
    editor.hidden = true;
    editor.dataset.playerId = "";
    editor.dataset.selectedColor = "";
  }

  cancelBtn.onclick = close;

  colorsWrap.onclick = (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    const btn = target.closest(".color-choice-btn");
    if (!btn) return;
    const next = btn.dataset.color;
    if (!next) return;
    editor.dataset.selectedColor = next;
    colorsWrap.querySelectorAll(".color-choice-btn").forEach((b) => b.classList.remove("selected"));
    btn.classList.add("selected");
  };

  saveBtn.onclick = () => {
    const nextName = nameInput.value.trim();
    if (!nextName) return;
    const nextColor = editor.dataset.selectedColor || player.color;

    const players = getPlayers();
    const p = players.find((entry) => entry.id === playerId);
    if (!p) return;
    p.name = nextName;
    p.color = nextColor;
    savePlayers(players);
    renderPlayers();
    renderInventoryPage();
    close();
  };

  removeBtn.onclick = () => {
    const players = getPlayers();
    const idx = players.findIndex((entry) => entry.id === playerId);
    if (idx === -1) return;
    players.splice(idx, 1);
    savePlayers(players);
    ensureValidSelectedPlayer();
    renderPlayers();
    renderInventoryPage();
    close();
  };
}

function getNextPlayerId(players) {
  const maxId = players.reduce((max, p) => Math.max(max, Number(p.id) || 0), 0);
  return maxId + 1;
}

function getNextDefaultColor(players) {
  const usedCount = players.length;
  return availablePlayerColors[usedCount % availablePlayerColors.length] || "green";
}

function addNewPlayer() {
  const players = getPlayers();
  const id = getNextPlayerId(players);
  const color = getNextDefaultColor(players);
  players.push({ id, name: `Player ${id}`, color });
  savePlayers(players);
  renderPlayers();
}

function setupHomePage() {
  const list = document.getElementById("playerList");
  if (!list) return;

  const addBtn = document.getElementById("addPlayerBtn");
  if (addBtn) {
    addBtn.addEventListener("click", () => {
      addNewPlayer();
    });
  }

  list.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;

    const playerButton = target.closest(".player-button");
    if (playerButton && playerButton.dataset.player) {
      const playerId = Number(playerButton.dataset.player);
      saveSelectedPlayerId(playerId);
      renderPlayers();
      return;
    }

    const editButton = target.closest(".side-edit-btn");
    if (editButton && editButton.dataset.player) {
      event.stopPropagation();
      const playerId = Number(editButton.dataset.player);
      openPlayerEditor(playerId);
    }
  });

  if (!getSelectedPlayerId()) {
    saveSelectedPlayerId(1);
  }

  renderPlayers();
}

/* INVENTORY */
function getGoldState() {
  const stored = localStorage.getItem(INVENTORY_GOLD_KEY);
  if (stored) return JSON.parse(stored);

  return {
    1: 0,
    2: 0,
    3: 0,
    4: 0
  };
}

function saveGoldState(goldState) {
  localStorage.setItem(INVENTORY_GOLD_KEY, JSON.stringify(goldState));
}

function getInventoryItems() {
  const stored = localStorage.getItem(INVENTORY_ITEMS_KEY);
  const parsed = stored ? JSON.parse(stored) : [];
  return normalizeInventoryItems(parsed);
}

function saveInventoryItems(items) {
  localStorage.setItem(INVENTORY_ITEMS_KEY, JSON.stringify(items));
}

function normalizeInventoryItems(items) {
  if (!Array.isArray(items)) return [];

  return items
    .map((entry) => {
      if (typeof entry === "string") {
        const match = entry.match(/^\s*(\d+)\s*x\s*(.+?)\s*$/i);
        if (match) {
          return { name: match[2], amount: Math.max(1, Number(match[1]) || 1) };
        }
        return { name: entry.trim(), amount: 1 };
      }

      if (entry && typeof entry === "object") {
        const name = String(entry.name ?? entry.item ?? "").trim();
        const amount = Math.max(1, Number(entry.amount ?? entry.qty ?? entry.quantity ?? 1) || 1);
        if (!name) return null;
        return { name, amount };
      }

      return null;
    })
    .filter(Boolean);
}

function formatInventoryItem(item) {
  return `${item.amount}x ${item.name}`;
}

function renderInventoryPage() {
  const playerGoldList = document.getElementById("playerGoldList");
  const totalGold = document.getElementById("totalGold");
  if (!playerGoldList || !totalGold) return;

  const players = getPlayers();
  const goldState = getGoldState();

  playerGoldList.innerHTML = "";

  let total = 0;

  players.forEach((player) => {
    const amount = Number(goldState[player.id] || 0);
    total += amount;

    const row = document.createElement("div");
    row.className = `player-gold-row gold-${player.color}`;

    row.innerHTML = `
      <div class="player-gold-top">
        <div class="player-gold-name">${player.name}</div>
        <div class="player-gold-value">${amount}</div>
      </div>
      <div class="gold-controls">
        <button class="gold-btn" data-player="${player.id}" data-amount="-10" type="button">-10</button>
        <button class="gold-btn" data-player="${player.id}" data-amount="-1" type="button">-1</button>
        <button class="gold-btn" data-player="${player.id}" data-amount="1" type="button">+1</button>
        <button class="gold-btn" data-player="${player.id}" data-amount="10" type="button">+10</button>
      </div>
    `;

    playerGoldList.appendChild(row);
  });

  totalGold.textContent = total;

  document.querySelectorAll(".gold-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const playerId = btn.dataset.player;
      const changeAmount = Number(btn.dataset.amount);
      const state = getGoldState();

      state[playerId] = Math.max(0, Number(state[playerId] || 0) + changeAmount);
      saveGoldState(state);
      renderInventoryPage();
    });
  });

  renderInventoryItems();
}

function renderInventoryItems() {
  const list = document.getElementById("inventoryList");
  if (!list) return;

  const items = getInventoryItems();
  list.innerHTML = "";

  items.forEach((item, index) => {
    const row = document.createElement("div");
    row.className = "item-row";
    row.innerHTML = `
      <div class="item-text">${formatInventoryItem(item)}</div>
      <div class="item-amount-controls">
        <button class="amount-btn" data-index="${index}" data-delta="1" type="button">+</button>
        <button class="amount-btn" data-index="${index}" data-delta="-1" type="button">-</button>
      </div>
      <button class="remove-btn" data-index="${index}" type="button">Remove</button>
    `;
    list.appendChild(row);
  });

  list.querySelectorAll(".remove-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const index = Number(btn.dataset.index);
      const items = getInventoryItems();
      items.splice(index, 1);
      saveInventoryItems(items);
      renderInventoryItems();
    });
  });

  list.querySelectorAll(".amount-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const index = Number(btn.dataset.index);
      const delta = Number(btn.dataset.delta);
      if (!Number.isFinite(index) || !Number.isFinite(delta)) return;

      const items = getInventoryItems();
      const item = items[index];
      if (!item) return;

      item.amount = Math.max(1, Number(item.amount || 1) + delta);
      saveInventoryItems(items);
      renderInventoryItems();
    });
  });
}

function setupInventoryPage() {
  const addBtn = document.getElementById("addInventoryItemBtn");
  const input = document.getElementById("inventoryInput");
  const amountInput = document.getElementById("inventoryAmountInput");
  if (!addBtn || !input || !amountInput) return;

  addBtn.addEventListener("click", () => {
    const name = input.value.trim();
    if (!name) return;

    const amount = Math.max(1, Number(amountInput.value || 1) || 1);
    const items = getInventoryItems();
    items.push({ name, amount });
    saveInventoryItems(items);
    input.value = "";
    amountInput.value = "";
    renderInventoryItems();
  });

  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      addBtn.click();
    }
  });

  amountInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      addBtn.click();
    }
  });

  renderInventoryPage();
}

/* NOTEBOOK */
function getNotebookNotes() {
  const stored = localStorage.getItem(NOTEBOOK_KEY);
  return stored ? JSON.parse(stored) : [];
}

function saveNotebookNotes(notes) {
  localStorage.setItem(NOTEBOOK_KEY, JSON.stringify(notes));
}

function renderNotebookNotes() {
  const list = document.getElementById("notebookList");
  if (!list) return;

  const notes = getNotebookNotes();
  list.innerHTML = "";

  const mode = list.dataset.mode || "list";
  if (mode === "document") {
    notes.forEach((note, index) => {
      const block = document.createElement("div");
      block.className = "doc-note";
      block.dataset.index = String(index);
      block.innerHTML = `
        <div class="doc-note-row">
          <div class="doc-note-text">${escapeHtml(note).replace(/\n/g, "<br>")}</div>
          <div class="doc-note-actions">
            <button class="doc-mini-btn" data-action="edit" type="button">Edit</button>
            <button class="doc-mini-btn danger" data-action="delete" type="button">Delete</button>
          </div>
        </div>
      `;
      list.appendChild(block);
    });
    return;
  }

  notes.forEach((note, index) => {
    const row = document.createElement("div");
    row.className = "note-row";
    row.innerHTML = `
      <div class="note-text">${note}</div>
      <button class="remove-btn" data-index="${index}" type="button">Remove</button>
    `;
    list.appendChild(row);
  });

  list.querySelectorAll(".remove-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const index = Number(btn.dataset.index);
      const notes = getNotebookNotes();
      notes.splice(index, 1);
      saveNotebookNotes(notes);
      renderNotebookNotes();
    });
  });
}

function setupNotebookPage() {
  const input = document.getElementById("notebookInput");
  const addBtn = document.getElementById("addNotebookNoteBtn");
  if (!input || !addBtn) return;

  const notebookList = document.getElementById("notebookList");

  if (notebookList && (notebookList.dataset.mode || "list") === "document") {
    notebookList.addEventListener("click", (event) => {
      if (!notebookList.classList.contains("doc-interactive")) return;

      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      const action = target.dataset.action;
      if (!action) return;

      const noteEl = target.closest(".doc-note");
      if (!noteEl) return;
      const index = Number(noteEl.dataset.index);
      if (!Number.isFinite(index)) return;

      if (action === "delete") {
        const notes = getNotebookNotes();
        notes.splice(index, 1);
        saveNotebookNotes(notes);
        renderNotebookNotes();
        return;
      }

      if (action === "edit") {
        const notes = getNotebookNotes();
        const current = notes[index] ?? "";

        noteEl.innerHTML = `
          <div class="doc-note-row">
            <div class="doc-note-text">
              <textarea class="doc-note-textarea"></textarea>
            </div>
            <div class="doc-note-actions">
              <button class="doc-mini-btn" data-action="save" type="button">Save</button>
              <button class="doc-mini-btn danger" data-action="cancel" type="button">Cancel</button>
            </div>
          </div>
        `;

        const textarea = noteEl.querySelector(".doc-note-textarea");
        if (textarea) {
          textarea.value = current;
          textarea.focus();
          textarea.setSelectionRange(textarea.value.length, textarea.value.length);
        }
        return;
      }

      if (action === "cancel") {
        renderNotebookNotes();
        return;
      }

      if (action === "save") {
        const textarea = noteEl.querySelector(".doc-note-textarea");
        const next = (textarea?.value ?? "").trim();
        if (!next) return;

        const notes = getNotebookNotes();
        notes[index] = next;
        saveNotebookNotes(notes);
        renderNotebookNotes();
      }
    });
  }

  addBtn.addEventListener("click", () => {
    const value = input.value.trim();
    if (!value) return;

    const notes = getNotebookNotes();
    notes.unshift(value);
    saveNotebookNotes(notes);
    input.value = "";
    renderNotebookNotes();
  });

  renderNotebookNotes();
}

/* DRAWING */
function getDrawingStorageKeys() {
  const isMapPage = document.querySelector(".map-stage");
  return isMapPage
    ? { drawingKey: MAP_DRAWING_KEY, stickyKey: MAP_STICKIES_KEY }
    : { drawingKey: CANVAS_DRAWING_KEY, stickyKey: CANVAS_STICKIES_KEY };
}

function setupDrawingPage() {
  const canvas = document.getElementById("drawCanvas");
  const stage = document.getElementById("drawingStage");
  const stickyLayer = document.getElementById("stickyLayer");
  const clearBtn = document.getElementById("clearCanvasBtn");
  const toolButtons = document.querySelectorAll(".tool-btn[data-tool]");
  const currentPlayerLabel = document.getElementById("currentPlayerLabel");

  if (!canvas || !stage || !stickyLayer) return;

  const { drawingKey, stickyKey } = getDrawingStorageKeys();
  const ctx = canvas.getContext("2d");
  let drawing = false;
  let currentTool = "pen";
  let stickyMode = false;
  const documentLayer = document.getElementById("notebookList");
  const isDocumentWhiteboard = Boolean(
    documentLayer && (documentLayer.dataset.mode || "list") === "document"
  );

  const selectedPlayer = getSelectedPlayer();
  const currentColor = playerColorMap[selectedPlayer.color] || "#49e43c";

  if (currentPlayerLabel) {
    currentPlayerLabel.textContent = "";
  }
  renderTopPlayerIcon();

  function resizeCanvas() {
    const rect = stage.getBoundingClientRect();
    const previousImage = canvas.toDataURL();

    canvas.width = rect.width;
    canvas.height = rect.height;

    const savedImage = localStorage.getItem(drawingKey) || previousImage;
    if (savedImage) {
      const img = new Image();
      img.onload = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      };
      img.src = savedImage;
    }
  }

  function saveCanvasState() {
    localStorage.setItem(drawingKey, canvas.toDataURL());
  }

  function getPointerPosition(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top
    };
  }

  function startDraw(event) {
    if (stickyMode || currentTool === "cursor") return;

    drawing = true;
    const pos = getPointerPosition(event);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
  }

  function draw(event) {
    if (!drawing || stickyMode || currentTool === "cursor") return;

    const pos = getPointerPosition(event);

    if (currentTool === "eraser") {
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineWidth = 20;
      ctx.strokeStyle = "rgba(0,0,0,1)";
    } else if (currentTool === "highlighter") {
      ctx.globalCompositeOperation = "source-over";
      ctx.lineWidth = 22;
      ctx.strokeStyle = hexToRgba(currentColor, 0.12);
    } else {
      ctx.globalCompositeOperation = "source-over";
      ctx.lineWidth = 5;
      ctx.strokeStyle = currentColor;
    }

    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  }

  function stopDraw() {
    if (!drawing) return;
    drawing = false;
    ctx.closePath();
    saveCanvasState();
  }

  function setTool(tool) {
    currentTool = tool;
    stickyMode = tool === "sticky";

    toolButtons.forEach((btn) => {
      btn.classList.toggle("active-tool", btn.dataset.tool === tool);
    });

    if (isDocumentWhiteboard) {
      const cursorMode = tool === "cursor";
      canvas.style.pointerEvents = cursorMode ? "none" : "auto";
      documentLayer.classList.toggle("doc-interactive", cursorMode);
    }
  }

  function saveStickies() {
    const notes = [];
    stickyLayer.querySelectorAll(".sticky-note-wrap").forEach((wrap) => {
      const textarea = wrap.querySelector(".sticky-note");
      notes.push({
        left: wrap.style.left,
        top: wrap.style.top,
        width: wrap.style.width || "110px",
        text: textarea.value,
        color: textarea.dataset.color
      });
    });
    localStorage.setItem(stickyKey, JSON.stringify(notes));
  }

  function makeStickyDraggable(wrap, handle) {
    let dragging = false;
    let offsetX = 0;
    let offsetY = 0;

    handle.addEventListener("pointerdown", (event) => {
      dragging = true;
      handle.setPointerCapture(event.pointerId);

      const rect = wrap.getBoundingClientRect();
      const stageRect = stage.getBoundingClientRect();

      offsetX = event.clientX - rect.left;
      offsetY = event.clientY - rect.top;

      function onMove(moveEvent) {
        if (!dragging) return;

        let x = moveEvent.clientX - stageRect.left - offsetX;
        let y = moveEvent.clientY - stageRect.top - offsetY;

        x = Math.max(0, Math.min(x, stage.clientWidth - wrap.offsetWidth));
        y = Math.max(0, Math.min(y, stage.clientHeight - wrap.offsetHeight));

        wrap.style.left = `${x}px`;
        wrap.style.top = `${y}px`;
      }

      function onUp() {
        dragging = false;
        saveStickies();
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
      }

      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
    });
  }

  function createSticky(x, y, text = "", color = currentColor, width = "110px") {
    const wrap = document.createElement("div");
    wrap.className = "sticky-note-wrap";
    wrap.style.left = `${x}px`;
    wrap.style.top = `${y}px`;
    wrap.style.width = width;

    const topbar = document.createElement("div");
    topbar.className = "sticky-topbar";

    const dragHandle = document.createElement("div");
    dragHandle.className = "sticky-drag-handle";
    dragHandle.textContent = "Move";

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "sticky-delete-btn";
    deleteBtn.type = "button";
    deleteBtn.textContent = "X";

    const note = document.createElement("textarea");
    note.className = "sticky-note";
    note.value = text;
    note.style.background = hexToRgba(color, 0.8);
    note.dataset.color = color;

    note.addEventListener("input", saveStickies);
    note.addEventListener("mouseup", saveStickies);
    note.addEventListener("touchend", saveStickies);

    deleteBtn.addEventListener("click", () => {
      wrap.remove();
      saveStickies();
    });

    topbar.appendChild(dragHandle);
    topbar.appendChild(deleteBtn);
    wrap.appendChild(topbar);
    wrap.appendChild(note);
    stickyLayer.appendChild(wrap);

    makeStickyDraggable(wrap, dragHandle);
    saveStickies();
  }

  function loadStickies() {
    const saved = JSON.parse(localStorage.getItem(stickyKey) || "[]");
    stickyLayer.innerHTML = "";
    saved.forEach((note) => {
      createSticky(
        parseInt(note.left, 10),
        parseInt(note.top, 10),
        note.text,
        note.color,
        note.width || "110px"
      );
    });
  }

  stage.addEventListener("click", (event) => {
    if (!stickyMode) return;
    if (event.target !== canvas && event.target !== stickyLayer && event.target !== stage) return;

    const rect = stage.getBoundingClientRect();
    const x = event.clientX - rect.left - 55;
    const y = event.clientY - rect.top - 45;
    createSticky(Math.max(0, x), Math.max(0, y));
  });

  canvas.addEventListener("pointerdown", startDraw);
  canvas.addEventListener("pointermove", draw);
  canvas.addEventListener("pointerup", stopDraw);
  canvas.addEventListener("pointerleave", stopDraw);

  toolButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      setTool(btn.dataset.tool);
    });
  });

  clearBtn.addEventListener("click", () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    localStorage.removeItem(drawingKey);
    stickyLayer.innerHTML = "";
    localStorage.removeItem(stickyKey);
  });

  resizeCanvas();
  loadStickies();
  window.addEventListener("resize", resizeCanvas);

  if (isDocumentWhiteboard) {
    setTool(document.querySelector(".tool-btn[data-tool].active-tool")?.dataset.tool || "cursor");
  }
}

function hexToRgba(hex, alpha) {
  const clean = hex.replace("#", "");
  const bigint = parseInt(clean, 16);
  const r = (bigint >> 16) & 255;
  const g = (bigint >> 8) & 255;
  const b = bigint & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

document.addEventListener("DOMContentLoaded", () => {
  setupHomePage();
  setupInventoryPage();
  setupNotebookPage();
  setupDrawingPage();
  renderTopPlayerIcon();
});