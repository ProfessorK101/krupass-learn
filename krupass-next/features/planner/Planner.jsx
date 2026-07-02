"use client";

import { useState, useEffect, useRef } from "react";
import contentService from "@/lib/services/content";

const plannerData = contentService.getPlannerData();

const STORAGE_KEY = "krupass_planner";

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function initState(data) {
  const state = {};
  Object.values(data).forEach((section) => {
    section.weeks.forEach((week) => {
      week.items.forEach((item) => {
        state[item.id] = { checked: false, text: item.text };
      });
    });
  });
  return state;
}

export default function Planner({ onBack }) {
  const [activeSection, setActiveSection] = useState("gor");
  const [itemState, setItemState] = useState(() => {
    return loadState() || initState(plannerData);
  });
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");
  const [customItems, setCustomItems] = useState(() => {
    try {
      const saved = localStorage.getItem("krupass_custom_items");
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [addingWeek, setAddingWeek] = useState(null);
  const [newItemText, setNewItemText] = useState("");
  const idCounter = useRef(0);

  useEffect(() => {
    saveState(itemState);
  }, [itemState]);

  useEffect(() => {
    localStorage.setItem("krupass_custom_items", JSON.stringify(customItems));
  }, [customItems]);

  const section = plannerData[activeSection];

  const allItems = () => {
    let items = [];
    Object.values(plannerData).forEach((sec) => {
      sec.weeks.forEach((week) => {
        items = items.concat(week.items.map((i) => i.id));
        const custom = customItems[week.id] || [];
        items = items.concat(custom.map((i) => i.id));
      });
    });
    return items;
  };

  const checkedCount = allItems().filter((id) => itemState[id]?.checked).length;
  const totalCount = allItems().length;
  const progress = totalCount === 0 ? 0 : Math.round((checkedCount / totalCount) * 100);

  const toggle = (id) => {
    setItemState((prev) => ({
      ...prev,
      [id]: { ...prev[id], checked: !prev[id]?.checked },
    }));
  };

  const startEdit = (id, text) => {
    setEditingId(id);
    setEditText(text);
  };

  const saveEdit = (id) => {
    setItemState((prev) => ({
      ...prev,
      [id]: { ...prev[id], text: editText },
    }));
    setEditingId(null);
  };

  const deleteCustomItem = (weekId, itemId) => {
    setCustomItems((prev) => ({
      ...prev,
      [weekId]: (prev[weekId] || []).filter((i) => i.id !== itemId),
    }));
    setItemState((prev) => {
      const next = { ...prev };
      delete next[itemId];
      return next;
    });
  };

  const addItem = (weekId) => {
    if (!newItemText.trim()) return;
    idCounter.current += 1;
    const id = `custom_${weekId}_${idCounter.current}`;
    setCustomItems((prev) => ({
      ...prev,
      [weekId]: [...(prev[weekId] || []), { id, text: newItemText.trim() }],
    }));
    setItemState((prev) => ({
      ...prev,
      [id]: { checked: false, text: newItemText.trim() },
    }));
    setNewItemText("");
    setAddingWeek(null);
  };

  const weekProgress = (week) => {
    const ids = [
      ...week.items.map((i) => i.id),
      ...(customItems[week.id] || []).map((i) => i.id),
    ];
    const done = ids.filter((id) => itemState[id]?.checked).length;
    return ids.length === 0 ? 0 : Math.round((done / ids.length) * 100);
  };

  const WEEK_COLORS = ["#f97316", "#10b981", "#3b82f6", "#a855f7"];

  return (
    <div style={{ fontFamily: "'Sarabun','Noto Sans Thai',sans-serif", background: "#0f172a", minHeight: "100vh", color: "white" }}>

      {/* Header */}
      <div style={{ padding: "20px 16px 16px", borderBottom: "1px solid #1e293b" }}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <button onClick={onBack} style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer", fontSize: 13, fontFamily: "inherit", marginBottom: 12, padding: 0 }}>
            ← กลับไปเรียน
          </button>
          <div style={{ fontSize: 10, letterSpacing: 3, opacity: 0.4, marginBottom: 4, textTransform: "uppercase" }}>KRUPASS · PLANNER</div>
          <h1 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>แผนการเรียน</h1>

          {/* Overall Progress */}
          <div style={{ marginTop: 14, background: "#1e293b", borderRadius: 10, padding: "12px 16px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: 13 }}>
              <span style={{ color: "#94a3b8" }}>ความคืบหน้าโดยรวม</span>
              <span style={{ color: "#3b82f6", fontWeight: 700 }}>{progress}%</span>
            </div>
            <div style={{ background: "#0f172a", borderRadius: 999, height: 8 }}>
              <div style={{ background: "linear-gradient(90deg, #3b82f6, #10b981)", borderRadius: 999, height: 8, width: `${progress}%`, transition: "width 0.4s" }} />
            </div>
          </div>
        </div>
      </div>

      {/* Section Tabs */}
      <div style={{ borderBottom: "1px solid #1e293b" }}>
        <div style={{ maxWidth: 900, margin: "0 auto", display: "flex" }}>
          {Object.values(plannerData).map((sec) => (
            <button key={sec.id} onClick={() => setActiveSection(sec.id)}
              style={{ flex: 1, padding: "12px 8px", border: "none", background: "none", cursor: "pointer", fontFamily: "inherit", fontWeight: activeSection === sec.id ? 700 : 400, fontSize: 14, color: activeSection === sec.id ? "#3b82f6" : "#64748b", borderBottom: activeSection === sec.id ? "2px solid #3b82f6" : "2px solid transparent" }}>
              {sec.label}
            </button>
          ))}
        </div>
      </div>

      {/* Section subtitle */}
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "12px 16px 0" }}>
        <div style={{ fontSize: 12, color: "#64748b", fontStyle: "italic" }}>{section.subtitle}</div>
      </div>

      {/* Weeks Grid */}
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "14px 16px 40px", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 14 }}>
        {section.weeks.map((week, wi) => {
          const color = WEEK_COLORS[wi % WEEK_COLORS.length];
          const wp = weekProgress(week);
          const allWeekItems = [...week.items, ...(customItems[week.id] || [])];

          return (
            <div key={week.id} style={{ background: "#1e293b", borderRadius: 14, overflow: "hidden" }}>

              {/* Week Header */}
              <div style={{ padding: "14px 16px 10px", borderBottom: "1px solid #0f172a" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ background: color, borderRadius: 6, padding: "2px 10px", fontSize: 11, fontWeight: 700 }}>สัปดาห์ {week.week}</div>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{week.title}</div>
                  </div>
                  <div style={{ fontSize: 12, color: color, fontWeight: 700 }}>{wp}%</div>
                </div>
                <div style={{ fontSize: 11, color: "#64748b", fontStyle: "italic" }}>{week.subtitle}</div>
                <div style={{ background: "#0f172a", borderRadius: 999, height: 4, marginTop: 8 }}>
                  <div style={{ background: color, borderRadius: 999, height: 4, width: `${wp}%`, transition: "width 0.3s" }} />
                </div>
              </div>

              {/* Items */}
              <div style={{ padding: "10px 16px" }}>
                {allWeekItems.map((item) => {
                  const state = itemState[item.id] || { checked: false, text: item.text };
                  const isCustom = !week.items.find((i) => i.id === item.id);

                  return (
                    <div key={item.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: "1px solid #0f172a" }}>

                      {/* Checkbox */}
                      <div onClick={() => toggle(item.id)}
                        style={{ width: 20, height: 20, borderRadius: 5, border: `2px solid ${state.checked ? color : "#475569"}`, background: state.checked ? color : "transparent", cursor: "pointer", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s" }}>
                        {state.checked && <span style={{ fontSize: 11, color: "white" }}>✓</span>}
                      </div>

                      {/* Text */}
                      {editingId === item.id ? (
                        <input
                          value={editText}
                          onChange={(e) => setEditText(e.target.value)}
                          onBlur={() => saveEdit(item.id)}
                          onKeyDown={(e) => e.key === "Enter" && saveEdit(item.id)}
                          autoFocus
                          style={{ flex: 1, background: "#0f172a", border: "1px solid #3b82f6", borderRadius: 6, padding: "4px 8px", color: "white", fontSize: 13, fontFamily: "inherit", outline: "none" }}
                        />
                      ) : (
                        <span
                          onClick={() => startEdit(item.id, state.text)}
                          style={{ flex: 1, fontSize: 13, color: state.checked ? "#475569" : "#e2e8f0", textDecoration: state.checked ? "line-through" : "none", cursor: "text", lineHeight: 1.5 }}>
                          {state.text}
                        </span>
                      )}

                      {/* Delete (custom only) */}
                      {isCustom && (
                        <button onClick={() => deleteCustomItem(week.id, item.id)}
                          style={{ background: "none", border: "none", color: "#475569", cursor: "pointer", fontSize: 14, padding: "0 2px", flexShrink: 0 }}>
                          ✕
                        </button>
                      )}
                    </div>
                  );
                })}

                {/* Add Item */}
                {addingWeek === week.id ? (
                  <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                    <input
                      value={newItemText}
                      onChange={(e) => setNewItemText(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && addItem(week.id)}
                      placeholder="พิมพ์รายการใหม่..."
                      autoFocus
                      style={{ flex: 1, background: "#0f172a", border: "1px solid #3b82f6", borderRadius: 6, padding: "6px 10px", color: "white", fontSize: 13, fontFamily: "inherit", outline: "none" }}
                    />
                    <button onClick={() => addItem(week.id)}
                      style={{ background: "#3b82f6", border: "none", borderRadius: 6, padding: "6px 12px", color: "white", fontSize: 13, fontFamily: "inherit", cursor: "pointer" }}>
                      เพิ่ม
                    </button>
                    <button onClick={() => setAddingWeek(null)}
                      style={{ background: "none", border: "none", color: "#64748b", fontSize: 13, fontFamily: "inherit", cursor: "pointer" }}>
                      ยกเลิก
                    </button>
                  </div>
                ) : (
                  <button onClick={() => setAddingWeek(week.id)}
                    style={{ marginTop: 10, background: "none", border: "1px dashed #334155", borderRadius: 8, padding: "7px 12px", color: "#475569", fontSize: 12, fontFamily: "inherit", cursor: "pointer", width: "100%" }}>
                    + เพิ่มรายการ
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}