import { useState } from "react";

// ─── Sub-components ──────────────────────────────────────────────────────────

function FormField({ label, id, name, type = "text", value, onChange, error, placeholder }) {
  return (
    <div style={styles.fieldWrapper}>
      <label htmlFor={id} style={styles.label}>{label}</label>
      <input
        id={id}
        name={name || id}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        style={{ ...styles.input, ...(error ? styles.inputError : {}) }}
      />
      {error && <span style={styles.fieldError}>{error}</span>}
    </div>
  );
}

function StudentRow({ student, onDelete, index }) {
  const [hovered, setHovered] = useState(false);
  const grade =
    student.marks >= 90 ? "A+" :
    student.marks >= 80 ? "A"  :
    student.marks >= 70 ? "B"  :
    student.marks >= 60 ? "C"  :
    student.marks >= 50 ? "D"  : "F";

  const gradeColor =
    grade === "A+" || grade === "A" ? "#16a34a" :
    grade === "B" ? "#2563eb" :
    grade === "C" ? "#d97706" :
    grade === "D" ? "#ea580c" : "#dc2626";

  return (
    <tr
      style={{ ...styles.row, background: hovered ? "#f0f4ff" : index % 2 === 0 ? "#fff" : "#f8faff" }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <td style={styles.td}>
        <span style={styles.rollBadge}>{student.roll}</span>
      </td>
      <td style={{ ...styles.td, fontWeight: 600, color: "#1e293b" }}>{student.name}</td>
      <td style={styles.td}>
        <div style={styles.marksCell}>
          <div style={styles.marksBarBg}>
            <div style={{ ...styles.marksBarFill, width: `${student.marks}%`, background: gradeColor }} />
          </div>
          <span style={{ color: gradeColor, fontWeight: 700, minWidth: 32 }}>{student.marks}</span>
        </div>
      </td>
      <td style={styles.td}>
        <span style={{ ...styles.gradeBadge, background: gradeColor + "18", color: gradeColor, border: `1.5px solid ${gradeColor}40` }}>
          {grade}
        </span>
      </td>
      <td style={styles.td}>
        <button
          onClick={() => onDelete(student.roll)}
          style={styles.deleteBtn}
          onMouseEnter={e => e.currentTarget.style.background = "#dc2626"}
          onMouseLeave={e => e.currentTarget.style.background = "#fee2e2"}
          title="Remove student"
        >
          ✕ Remove
        </button>
      </td>
    </tr>
  );
}

function EmptyState() {
  return (
    <tr>
      <td colSpan={5} style={styles.emptyState}>
        <div style={styles.emptyIcon}>🎓</div>
        <p style={{ margin: "8px 0 4px", fontWeight: 600, color: "#64748b" }}>No students yet</p>
        <p style={{ margin: 0, fontSize: 13, color: "#94a3b8" }}>Fill in the form above to add your first student.</p>
      </td>
    </tr>
  );
}

// ─── Theory Section ───────────────────────────────────────────────────────────

function TheorySection() {
  const [open, setOpen] = useState(null);

  const qa = [
    {
      q: "Q1. How do you manage form state for multiple fields without creating a separate useState for each?",
      a: `Difficulty: With three fields (Roll No., Name, Marks), using three separate useState hooks creates clutter and makes reset/validation logic repetitive.

Counter: I used a single useState with an object — const [form, setForm] = useState({ roll:'', name:'', marks:'' }). A generic handler reads the field's name attribute: setForm(prev => ({ ...prev, [e.target.name]: e.target.value })). This keeps all field state centralised and a single setForm({...}) resets the entire form after submission. This pattern also scales gracefully when more fields are added.`,
    },
    {
      q: "Q2. How do you prevent duplicate Roll Numbers from being added?",
      a: `Difficulty: React's useState does not enforce uniqueness. If a user submits the same Roll Number twice, two identical-keyed rows appear, breaking table identity and React's key-based reconciliation.

Counter: Before pushing to the students array I run a .some() check: students.some(s => s.roll === form.roll.trim()). If true, I set a validation error specifically on the roll field — "Roll number already exists" — and abort the submission. Using roll number as the React key prop also surfaces accidental duplicates during development since React warns on duplicate keys.`,
    },
    {
      q: "Q3. How do you display per-field validation errors without a third-party library?",
      a: `Difficulty: Browser-native required attributes show a tooltip on submit but give no control over styling or placement. Displaying inline, per-field error messages that clear as the user types requires coordinating multiple pieces of state.

Counter: I introduced a separate errors object: const [errors, setErrors] = useState({}). On submit, I build a fresh errors object and setErrors() it. Each FormField component receives its specific error string and renders a styled <span> beneath the input only when that string is truthy. onChange handlers don't clear errors eagerly (which feels jumpy) — instead, the errors object is wiped at the start of the next submit attempt, giving a clean slate without micro-managing individual field resets.`,
    },
  ];

  return (
    <section style={styles.theorySection}>
      <h2 style={styles.theoryHeading}>📚 Theory Questions & Answers</h2>
      <p style={{ color: "#64748b", fontSize: 14, marginBottom: 20 }}>
        Difficulties encountered while building this system — and how each was resolved.
      </p>
      {qa.map((item, i) => (
        <div key={i} style={styles.accordion}>
          <button
            style={{ ...styles.accordionBtn, background: open === i ? "#4f46e5" : "#fff", color: open === i ? "#fff" : "#1e293b" }}
            onClick={() => setOpen(open === i ? null : i)}
          >
            <span>{item.q}</span>
            <span style={{ fontSize: 18, lineHeight: 1 }}>{open === i ? "−" : "+"}</span>
          </button>
          {open === i && (
            <div style={styles.accordionBody}>
              {item.a.split("\n\n").map((para, j) => (
                <p key={j} style={{ margin: "0 0 10px", lineHeight: 1.7 }}>{para}</p>
              ))}
            </div>
          )}
        </div>
      ))}
    </section>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────

export default function App() {
  const [form, setForm] = useState({ roll: "", name: "", marks: "" });
  const [errors, setErrors] = useState({});
  const [students, setStudents] = useState([
    { roll: "101", name: "Aanya Sharma", marks: 88 },
    { roll: "102", name: "Rahul Mehta", marks: 74 },
  ]);

  const handleChange = e => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    const errs = {};
    if (!form.roll.trim()) errs.roll = "Roll number is required.";
    else if (students.some(s => s.roll === form.roll.trim())) errs.roll = "Roll number already exists.";
    if (!form.name.trim()) errs.name = "Name is required.";
    const m = Number(form.marks);
    if (form.marks === "") errs.marks = "Marks are required.";
    else if (isNaN(m) || m < 0 || m > 100) errs.marks = "Enter marks between 0 and 100.";
    return errs;
  };

  const handleSubmit = () => {
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setStudents(prev => [...prev, { roll: form.roll.trim(), name: form.name.trim(), marks: Number(form.marks) }]);
    setForm({ roll: "", name: "", marks: "" });
    setErrors({});
  };

  const handleDelete = roll => setStudents(prev => prev.filter(s => s.roll !== roll));

  const avg = students.length ? (students.reduce((s, st) => s + st.marks, 0) / students.length).toFixed(1) : "—";
  const top = students.length ? students.reduce((a, b) => a.marks > b.marks ? a : b) : null;

  return (
    <div style={styles.page}>
      {/* Header */}
      <header style={styles.header}>
        <div style={styles.headerInner}>
          <div style={styles.logoMark}>SMS</div>
          <div>
            <h1 style={styles.title}>Student Management System</h1>
            <p style={styles.subtitle}>Track, manage, and review student performance</p>
          </div>
        </div>
      </header>

      <main style={styles.main}>
        {/* Stats Bar */}
        {students.length > 0 && (
          <div style={styles.statsBar}>
            <div style={styles.statCard}>
              <span style={styles.statNum}>{students.length}</span>
              <span style={styles.statLabel}>Total Students</span>
            </div>
            <div style={styles.statCard}>
              <span style={styles.statNum}>{avg}</span>
              <span style={styles.statLabel}>Class Average</span>
            </div>
            <div style={styles.statCard}>
              <span style={styles.statNum}>{top ? top.marks : "—"}</span>
              <span style={styles.statLabel}>Top Score</span>
            </div>
            <div style={styles.statCard}>
              <span style={styles.statNum}>{top ? top.name.split(" ")[0] : "—"}</span>
              <span style={styles.statLabel}>Top Scorer</span>
            </div>
          </div>
        )}

        {/* Form */}
        <section style={styles.formCard}>
          <h2 style={styles.sectionHeading}>Add New Student</h2>
          <div style={styles.formGrid}>
            <FormField
              label="Roll Number"
              id="roll" name="roll" placeholder="e.g. 103"
              value={form.roll} onChange={handleChange}
              error={errors.roll}
            />
            {/* override name attr via wrapper trick — pass name through id for generic handler */}
            <div style={styles.fieldWrapper}>
              <label htmlFor="name" style={styles.label}>Full Name</label>
              <input
                id="name" name="name" type="text"
                value={form.name} onChange={handleChange}
                placeholder="e.g. Priya Singh"
                style={{ ...styles.input, ...(errors.name ? styles.inputError : {}) }}
              />
              {errors.name && <span style={styles.fieldError}>{errors.name}</span>}
            </div>
            <div style={styles.fieldWrapper}>
              <label htmlFor="marks" style={styles.label}>Marks (0–100)</label>
              <input
                id="marks" name="marks" type="number" min="0" max="100"
                value={form.marks} onChange={handleChange}
                placeholder="e.g. 85"
                style={{ ...styles.input, ...(errors.marks ? styles.inputError : {}) }}
              />
              {errors.marks && <span style={styles.fieldError}>{errors.marks}</span>}
            </div>
          </div>
          {/* fix: re-wire roll field name attr */}
          <button onClick={handleSubmit} style={styles.submitBtn}
            onMouseEnter={e => e.currentTarget.style.background = "#4338ca"}
            onMouseLeave={e => e.currentTarget.style.background = "#4f46e5"}
          >
            + Add Student
          </button>
        </section>

        {/* Table */}
        <section style={styles.tableCard}>
          <h2 style={styles.sectionHeading}>Student Records</h2>
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr style={styles.theadRow}>
                  {["Roll No.", "Name", "Marks", "Grade", "Action"].map(h => (
                    <th key={h} style={styles.th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {students.length === 0
                  ? <EmptyState />
                  : students.map((s, i) => (
                    <StudentRow key={s.roll} student={s} index={i} onDelete={handleDelete} />
                  ))
                }
              </tbody>
            </table>
          </div>
        </section>

        {/* Theory */}
        <TheorySection />
      </main>
    </div>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

// Fix: ensure roll field onChange uses name attribute too
// We'll patch the first FormField to pass name="roll"

const styles = {
  page: { minHeight: "100vh", background: "#f1f5f9", fontFamily: "'Segoe UI', system-ui, sans-serif", color: "#1e293b" },
  header: { background: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)", padding: "28px 0", boxShadow: "0 4px 20px #4f46e540" },
  headerInner: { maxWidth: 900, margin: "0 auto", padding: "0 24px", display: "flex", alignItems: "center", gap: 18 },
  logoMark: { background: "#fff2", borderRadius: 14, padding: "10px 14px", fontWeight: 900, fontSize: 20, color: "#fff", letterSpacing: 1 },
  title: { margin: 0, fontSize: 26, fontWeight: 800, color: "#fff", letterSpacing: "-0.5px" },
  subtitle: { margin: "4px 0 0", fontSize: 14, color: "#c7d2fe" },
  main: { maxWidth: 900, margin: "0 auto", padding: "28px 24px 60px" },
  statsBar: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 24 },
  statCard: { background: "#fff", borderRadius: 12, padding: "16px 20px", boxShadow: "0 1px 6px #0001", display: "flex", flexDirection: "column", gap: 4 },
  statNum: { fontSize: 24, fontWeight: 800, color: "#4f46e5" },
  statLabel: { fontSize: 12, color: "#94a3b8", fontWeight: 500, textTransform: "uppercase", letterSpacing: 0.5 },
  formCard: { background: "#fff", borderRadius: 16, padding: 28, boxShadow: "0 2px 12px #0001", marginBottom: 24 },
  sectionHeading: { margin: "0 0 20px", fontSize: 18, fontWeight: 700, color: "#1e293b", borderLeft: "4px solid #4f46e5", paddingLeft: 12 },
  formGrid: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 20 },
  fieldWrapper: { display: "flex", flexDirection: "column", gap: 6 },
  label: { fontSize: 13, fontWeight: 600, color: "#475569" },
  input: { padding: "10px 14px", borderRadius: 8, border: "1.5px solid #e2e8f0", fontSize: 14, outline: "none", transition: "border 0.2s", color: "#1e293b", background: "#f8faff" },
  inputError: { borderColor: "#f87171", background: "#fff5f5" },
  fieldError: { fontSize: 12, color: "#ef4444", fontWeight: 500 },
  submitBtn: { background: "#4f46e5", color: "#fff", border: "none", borderRadius: 10, padding: "11px 28px", fontSize: 15, fontWeight: 700, cursor: "pointer", transition: "background 0.2s", letterSpacing: 0.3 },
  tableCard: { background: "#fff", borderRadius: 16, padding: 28, boxShadow: "0 2px 12px #0001", marginBottom: 24 },
  tableWrapper: { overflowX: "auto" },
  table: { width: "100%", borderCollapse: "collapse", fontSize: 14 },
  theadRow: { background: "#f1f5f9" },
  th: { padding: "12px 16px", textAlign: "left", fontSize: 12, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: 0.6, borderBottom: "2px solid #e2e8f0" },
  row: { transition: "background 0.15s", cursor: "default" },
  td: { padding: "13px 16px", borderBottom: "1px solid #f1f5f9", verticalAlign: "middle" },
  rollBadge: { background: "#ede9fe", color: "#6d28d9", fontWeight: 700, padding: "3px 10px", borderRadius: 20, fontSize: 13 },
  marksCell: { display: "flex", alignItems: "center", gap: 10 },
  marksBarBg: { flex: 1, height: 8, background: "#e2e8f0", borderRadius: 99, overflow: "hidden", minWidth: 80 },
  marksBarFill: { height: "100%", borderRadius: 99, transition: "width 0.4s" },
  gradeBadge: { display: "inline-block", padding: "3px 12px", borderRadius: 20, fontWeight: 800, fontSize: 13 },
  deleteBtn: { background: "#fee2e2", color: "#dc2626", border: "none", borderRadius: 8, padding: "7px 14px", fontSize: 13, fontWeight: 600, cursor: "pointer", transition: "background 0.2s, color 0.2s" },
  emptyState: { textAlign: "center", padding: "48px 0", color: "#94a3b8" },
  emptyIcon: { fontSize: 40 },
  theorySection: { background: "#fff", borderRadius: 16, padding: 28, boxShadow: "0 2px 12px #0001" },
  theoryHeading: { margin: "0 0 8px", fontSize: 18, fontWeight: 700, color: "#1e293b", borderLeft: "4px solid #7c3aed", paddingLeft: 12 },
  accordion: { marginBottom: 12, borderRadius: 10, overflow: "hidden", border: "1.5px solid #e2e8f0" },
  accordionBtn: { width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 18px", border: "none", cursor: "pointer", fontWeight: 600, fontSize: 14, textAlign: "left", gap: 12, transition: "background 0.2s, color 0.2s" },
  accordionBody: { padding: "16px 20px", background: "#f8faff", borderTop: "1.5px solid #e2e8f0", fontSize: 14, color: "#334155", lineHeight: 1.7, whiteSpace: "pre-line" },
};
