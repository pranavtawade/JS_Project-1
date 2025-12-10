class KanbanFlow {
  constructor(board) {
    this.board = document.getElementById(board);
    this.data = JSON.parse(localStorage.getItem("kanban")) || {
      todo: ["Learn JS Modules", "Design UI"],
      doing: ["Build Kanban App"],
      done: []
    };

    this.dragged = null;

    this.render();
  }

  save() {
    localStorage.setItem("kanban", JSON.stringify(this.data));
  }

  createColumn(name, tasks) {
    const col = document.createElement("div");
    col.className = "column";
    col.dataset.col = name;

    col.innerHTML = `<h2>${name.toUpperCase()}</h2>`;

    col.addEventListener("dragover", e => e.preventDefault());
    col.addEventListener("drop", () => {
      if (this.dragged) {
        this.moveTask(this.dragged.task, this.dragged.from, name);
        this.dragged = null;
      }
    });

    tasks.forEach(t => col.appendChild(this.createTask(t, name)));

    return col;
  }

  createTask(text, column) {
    const div = document.createElement("div");
    div.className = "task";
    div.draggable = true;
    div.innerText = text;

    div.addEventListener("dragstart", () => {
      this.dragged = { task: text, from: column };
    });

    return div;
  }

  moveTask(task, from, to) {
    this.data[from] = this.data[from].filter(t => t !== task);
    this.data[to].push(task);
    this.save();
    this.render();
  }

  render() {
    this.board.innerHTML = "";

    Object.entries(this.data).forEach(([col, tasks]) => {
      this.board.appendChild(this.createColumn(col, tasks));
    });
  }
}

new KanbanFlow("board");
