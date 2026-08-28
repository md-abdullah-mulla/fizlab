export interface HistoryEntry {
  label: string
  before: string
  after: string
}

export class UndoStack {
  private undoStack: HistoryEntry[] = []
  private redoStack: HistoryEntry[] = []
  readonly limit: number

  constructor(limit = 80) {
    this.limit = limit
  }

  get canUndo() {
    return this.undoStack.length > 0
  }
  get canRedo() {
    return this.redoStack.length > 0
  }
  get undoLabel() {
    return this.undoStack[this.undoStack.length - 1]?.label ?? null
  }
  get redoLabel() {
    return this.redoStack[this.redoStack.length - 1]?.label ?? null
  }

  push(label: string, before: string, after: string) {
    if (before === after) return
    this.undoStack.push({ label, before, after })
    if (this.undoStack.length > this.limit) this.undoStack.shift()
    this.redoStack = []
  }

  undo(): HistoryEntry | null {
    const e = this.undoStack.pop()
    if (!e) return null
    this.redoStack.push(e)
    return e
  }

  redo(): HistoryEntry | null {
    const e = this.redoStack.pop()
    if (!e) return null
    this.undoStack.push(e)
    return e
  }

  clear() {
    this.undoStack = []
    this.redoStack = []
  }
}
