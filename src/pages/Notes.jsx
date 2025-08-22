import { useEffect, useMemo, useRef, useState } from "react";

const API = "http://localhost:3001/notes";

export default function Notes() {
  const [notes, setNotes] = useState([]);
  const [input, setInput] = useState("");
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState("");
  const inputRef = useRef(null);

  // fetch notes
  useEffect(() => {
    let mounted = true;
    setLoading(true);
    fetch(API)
      .then((r) => {
        if (!r.ok) throw new Error("Failed to fetch notes");
        return r.json();
      })
      .then((data) => {
        if (mounted) setNotes(data.sort((a, b) => b.id - a.id));
      })
      .catch((e) => {
        console.error(e);
        if (mounted) setError(e.message || "Unknown error");
      })
      .finally(() => mounted && setLoading(false));
    return () => (mounted = false);
  }, []);

  // add note
  const addNote = async () => {
    const text = input.trim();
    if (!text) return;
    const payload = { text, createdAt: Date.now() };
    try {
      setLoading(true);
      const res = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Could not add note");
      const newNote = await res.json();
      setNotes((s) => [newNote, ...s]);
      setInput("");
      inputRef.current?.focus();
    } catch (e) {
      console.error(e);
      setError(e.message || "Add failed");
    } finally {
      setLoading(false);
    }
  };

  // delete note
  const deleteNote = async (id) => {
    if (!confirm("Xác nhận xóa ghi chú này?")) return;
    try {
      setLoading(true);
      const res = await fetch(`${API}/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      setNotes((s) => s.filter((n) => n.id !== id));
    } catch (e) {
      console.error(e);
      setError(e.message || "Delete failed");
    } finally {
      setLoading(false);
    }
  };

  // start edit
  const startEdit = (note) => {
    setEditingId(note.id);
    setEditingText(note.text);
  };

  // save edit
  const saveEdit = async (id) => {
    const text = editingText.trim();
    if (text === "") {
      await deleteNote(id);
      setEditingId(null);
      return;
    }
    try {
      setLoading(true);
      const res = await fetch(`${API}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, text, createdAt: Date.now() }),
      });
      if (!res.ok) throw new Error("Update failed");
      const updated = await res.json();
      setNotes((s) => s.map((n) => (n.id === id ? updated : n)));
      setEditingId(null);
    } catch (e) {
      console.error(e);
      setError(e.message || "Update failed");
    } finally {
      setLoading(false);
    }
  };

  const filtered = useMemo(() => {
    const k = q.trim().toLowerCase();
    if (!k) return notes;
    return notes.filter((n) => (n.text || "").toLowerCase().includes(k));
  }, [notes, q]);

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold">📝 Notes (with JSON Server)</h1>
          <p className="text-sm text-zinc-500">Thêm, tìm kiếm, sửa nhanh.</p>
        </div>
        <div className="flex items-center gap-2">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Tìm kiếm..."
            className="px-3 py-2 border rounded-md"
            aria-label="search notes"
          />
        </div>
      </div>

      <div className="card mb-4">
        <div className="flex gap-3">
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addNote()}
            placeholder="Viết ghi chú rồi Enter hoặc bấm Thêm..."
            className="flex-1 px-3 py-2 border rounded-md"
          />
          <button
            onClick={addNote}
            className="px-4 py-2 bg-blue-600 text-white rounded-md"
          >
            Thêm
          </button>
        </div>
      </div>

      {loading && <div className="text-sm text-zinc-500 mb-3">Loading...</div>}
      {error && <div className="text-sm text-red-600 mb-3">Error: {error}</div>}

      <div className="grid gap-3">
        {filtered.length === 0 ? (
          <div className="text-center text-zinc-500 py-12">
            <p className="text-lg">Không có ghi chú</p>
            <p className="text-sm mt-2">
              Thử thêm ghi chú hoặc tắt bộ lọc tìm kiếm.
            </p>
          </div>
        ) : (
          filtered.map((n) => (
            <article
              key={n.id}
              className="bg-white border rounded-lg p-4 shadow-sm flex justify-between items-start gap-3"
            >
              <div className="flex-1">
                {editingId === n.id ? (
                  <div className="flex gap-2">
                    <input
                      value={editingText}
                      onChange={(e) => setEditingText(e.target.value)}
                      className="flex-1 px-3 py-2 border rounded-md"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") saveEdit(n.id);
                        if (e.key === "Escape") setEditingId(null);
                      }}
                      autoFocus
                    />
                    <button
                      onClick={() => saveEdit(n.id)}
                      className="px-3 py-2 bg-green-600 text-white rounded-md"
                    >
                      Save
                    </button>
                  </div>
                ) : (
                  <>
                    <p className="whitespace-pre-wrap text-zinc-800">
                      {n.text}
                    </p>
                    <div className="text-xs text-zinc-400 mt-2">
                      {n.createdAt
                        ? new Date(n.createdAt).toLocaleString()
                        : ""}
                    </div>
                  </>
                )}
              </div>

              <div className="flex flex-col items-end gap-2">
                {editingId !== n.id ? (
                  <>
                    <button
                      onClick={() => startEdit(n)}
                      className="text-sm px-2 py-1 bg-zinc-100 rounded hover:bg-zinc-200"
                    >
                      Sửa
                    </button>
                    <button
                      onClick={() => deleteNote(n.id)}
                      className="text-sm px-2 py-1 bg-red-50 text-red-600 rounded hover:bg-red-100"
                    >
                      Xóa
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => setEditingId(null)}
                    className="text-sm px-2 py-1 bg-zinc-100 rounded hover:bg-zinc-200"
                  >
                    Hủy
                  </button>
                )}
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
