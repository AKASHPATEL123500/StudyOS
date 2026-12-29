import React, { useState, useRef } from "react";
import {
  Plus,
  Pencil,
  Archive,
  RotateCcw,
  Download,
  Upload,
  Search,
  Settings,
  ShieldCheck,
  Clock,
  ArrowRight,
  Trash2,
} from "lucide-react";
import { useData } from "../services/state";
import {
  Card,
  Stat,
  Section,
  Empty,
  Button,
  Meter,
  fmt,
} from "../components/UI";
import { uid } from "../seed";
import { csv, triggerDownload, validateImport, migrateStore } from "../db";
import { previewCurriculumImport } from "../curriculumImport";
import type { CurriculumImportPreview } from "../curriculumImport";
import { activeBlocks, timeOverlap, localDate, studyMinutes } from "../utils";
import { sessionStudyDate } from "../activity";
import type {
  Store,
  Category,
  Subject,
  Chapter,
  Topic,
  Task,
  TimeBlock,
  Project,
  Resource,
  Session,
} from "../types";
export { AdminLessons } from "./AdminLearning";
type Kind =
  | "categories"
  | "subjects"
  | "chapters"
  | "topics"
  | "tasks"
  | "timeBlocks"
  | "projects"
  | "resources";
const definitions: Record<
  Kind,
  { title: string; fields: [string, string, string?][] }
> = {
  categories: {
    title: "Category",
    fields: [
      ["name", "Name"],
      ["color", "Color", "color"],
      ["target", "Daily target (minutes)", "number"],
      ["order", "Sort order", "number"],
    ],
  },
  subjects: {
    title: "Subject",
    fields: [
      ["name", "Name"],
      ["categoryId", "Category", "category"],
      ["description", "Description"],
      ["order", "Sort order", "number"],
    ],
  },
  chapters: {
    title: "Chapter",
    fields: [
      ["name", "Name"],
      ["subjectId", "Subject", "subject"],
      ["parentId", "Parent chapter (optional)", "chapter-optional"],
      ["expectedTopics", "Expected topics", "number"],
      ["order", "Sort order", "number"],
    ],
  },
  topics: {
    title: "Topic",
    fields: [
      ["name", "Name"],
      ["chapterId", "Chapter", "chapter"],
      ["parentId", "Parent topic (optional)", "topic-parent"],
      ["description", "Description"],
      ["scope", "Curriculum scope", "topic-scope"],
      ["status", "Status", "status"],
      ["priority", "Priority", "priority"],
      ["estimate", "Estimated minutes", "number"],
      ["notes", "Notes"],
      ["resourceUrl", "Resource URL"],
      ["revisionDate", "Revision date", "date"],
      ["order", "Sort order", "number"],
    ],
  },
  tasks: {
    title: "Task",
    fields: [
      ["title", "Title"],
      ["date", "Date", "date"],
      ["subjectId", "Subject", "subject"],
      ["minutes", "Planned minutes", "number"],
      ["priority", "Priority", "priority"],
      ["notes", "Notes"],
    ],
  },
  timeBlocks: {
    title: "Time block",
    fields: [
      ["title", "Activity"],
      ["start", "Start", "time"],
      ["end", "End", "time"],
      ["type", "Type", "block-type"],
      ["subjectId", "Subject (optional)", "subject-optional"],
      ["days", "Active weekdays", "days"],
    ],
  },
  projects: {
    title: "Project",
    fields: [
      ["name", "Name"],
      ["status", "Status", "project-status"],
      ["description", "Description"],
      ["progress", "Progress %", "number"],
      ["repository", "Repository URL"],
    ],
  },
  resources: {
    title: "Resource",
    fields: [
      ["title", "Title"],
      ["url", "URL"],
      ["subjectId", "Subject", "subject"],
      ["notes", "Notes"],
    ],
  },
};
const defaults: Record<Kind, Record<string, any>> = {
  categories: { name: "", color: "#818cf8", target: 60, order: 0 },
  subjects: { name: "", categoryId: "cs", order: 0, description: "" },
  chapters: {
    name: "",
    subjectId: "dsa",
    parentId: "",
    expectedTopics: 0,
    order: 0,
  },
  topics: {
    name: "",
    chapterId: "",
    description: "",
    status: "not-started",
    priority: "normal",
    estimate: 0,
    notes: "",
    parentId: "",
    scope: "core",
    resourceUrl: "",
    revisionDate: "",
    order: 0,
  },
  tasks: {
    title: "",
    date: localDate(),
    subjectId: "dsa",
    minutes: 60,
    priority: "normal",
    notes: "",
  },
  timeBlocks: {
    title: "",
    start: "09:00",
    end: "10:00",
    type: "study",
    subjectId: "",
    days: [0, 1, 2, 3, 4, 5, 6],
  },
  projects: {
    name: "",
    status: "active",
    description: "",
    progress: 0,
    repository: "",
  },
  resources: { title: "", url: "", subjectId: "dsa", notes: "" },
};
function Field({
  keyName,
  label,
  type,
  value,
  onChange,
  s,
}: {
  keyName: string;
  label: string;
  type?: string;
  value: any;
  onChange: (x: any) => void;
  s: Store;
}) {
  let opts: [string, string][] = [];
  if (type === "category")
    opts = s.categories.filter((x) => !x.archived).map((x) => [x.id, x.name]);
  if (type === "subject" || type === "subject-optional")
    opts = s.subjects.filter((x) => !x.archived).map((x) => [x.id, x.name]);
  if (type === "chapter" || type === "chapter-optional")
    opts = s.chapters
      .filter((x) => !x.archived)
      .map((x) => [
        x.id,
        `${s.subjects.find((b) => b.id === x.subjectId)?.name || ""} / ${x.name}`,
      ]);
  if (type === "topic-parent")
    opts = s.topics
      .filter((x) => !x.archived && x.chapterId === s.chapters.find((c) => c.id === s.topics.find((t) => t.id === value)?.chapterId)?.id)
      .map((x) => [x.id, x.name]);
  if (type === "topic-scope")
    opts = [
      ["core", "Core preparation"],
      ["official", "Syllabus coverage"],
      ["additional", "Additional preparation"],
    ];
  if (type === "status")
    opts = [
      ["not-started", "Not started"],
      ["learning", "Learning"],
      ["practicing", "Practicing"],
      ["revision", "Revision needed"],
      ["mastered", "Mastered"],
    ];
  if (type === "priority")
    opts = [
      ["low", "Low"],
      ["normal", "Normal"],
      ["high", "High"],
    ];
  if (type === "block-type")
    opts = [
      ["study", "Study"],
      ["routine", "Routine"],
      ["sleep", "Sleep"],
    ];
  if (type === "project-status")
    opts = [
      ["active", "Active"],
      ["paused", "On hold"],
      ["completed", "Completed"],
    ];
  return (
    <label className="field-label">
      {label}
      {type === "days" ? (
        <div className="days-pick">
          {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d, i) => (
            <label key={i}>
              <input
                type="checkbox"
                checked={Array.isArray(value) && value.includes(i)}
                onChange={(e) =>
                  onChange(
                    e.target.checked
                      ? [...(value || []), i]
                      : (value || []).filter((x: number) => x !== i),
                  )
                }
              />
              {d}
            </label>
          ))}
        </div>
      ) : opts.length ? (
        <select value={value ?? ""} onChange={(e) => onChange(e.target.value)}>
          {(type?.endsWith("-optional")
            ? [["", "None"] as [string, string], ...opts]
            : opts
          ).map(([v, t]) => (
            <option key={v} value={v}>
              {t}
            </option>
          ))}
        </select>
      ) : (
        <input
          type={
            type === "color" ||
            type === "number" ||
            type === "date" ||
            type === "time"
              ? type
              : "text"
          }
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </label>
  );
}
export function AdminCrud({ kind }: { kind: Kind }) {
  const { s, update } = useData();
  const [editing, setEditing] = useState<Record<string, any> | null>(null);
  const [search, setSearch] = useState("");
  const definition = definitions[kind];
  const records = (s[kind] as any[]).filter(
    (x) =>
      !x.archived &&
      String(x.name || x.title)
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  const archived = (s[kind] as any[]).filter((x) => x.archived);
  const mutate = (id: string, patch: Record<string, any>, msg: string) =>
    update(
      (v) => ({
        ...v,
        [kind]: (v[kind] as any[]).map((x) =>
          x.id === id ? { ...x, ...patch } : x,
        ),
      }),
      msg,
    );
  const save = () => {
    if (!editing) return;
    const data = { ...editing };
    if (!String(data.name || data.title || "").trim())
      return alert("Name/title is required");
    for (const f of definition.fields)
      if (f[2] === "number") {
        const n = Number(data[f[0]]);
        if (!Number.isFinite(n) || n < 0)
          return alert("Invalid number: " + f[1]);
        data[f[0]] = n;
      }
    if (kind === "tasks") {
      const sb = s.subjects.find((x) => x.id === data.subjectId);
      if (!sb) return alert("Select a valid subject");
      data.categoryId = sb.categoryId;
      data.done = !!data.done;
    }
    if (kind === "timeBlocks") {
      if (
        !/^\d\d:\d\d$/.test(data.start) ||
        !/^\d\d:\d\d$/.test(data.end) ||
        data.start === data.end
      )
        return alert("Invalid times");
      const next = data as TimeBlock;
      if (
        s.timeBlocks.some(
          (b) => b.id !== data.id && !b.archived && timeOverlap(next, b),
        )
      )
        return alert("This time block overlaps an existing schedule");
      const sb = s.subjects.find((x) => x.id === data.subjectId);
      data.categoryId = sb?.categoryId || "";
    }
    if (kind === "resources" && data.url && !/^https?:\/\//i.test(data.url))
      return alert("Use an http(s) URL");
    if (kind === "projects")
      data.progress = Math.min(100, Math.max(0, data.progress));
    const existing = (s[kind] as any[]).some((x) => x.id === data.id);
    update(
      (v) => ({
        ...v,
        [kind]: existing
          ? (v[kind] as any[]).map((x) => (x.id === data.id ? data : x))
          : [...(v[kind] as any[]), data],
      }),
      definition.title + (existing ? " updated" : " created"),
    );
    setEditing(null);
  };
  const create = () => {
    const next: Record<string, any> = { id: uid(), ...defaults[kind] };
    if (kind === "chapters" && !next.subjectId)
      next.subjectId = s.subjects[0]?.id || "";
    if (kind === "topics") next.chapterId = s.chapters[0]?.id || "";
    setEditing(next);
  };
  return (
    <>
      <div className="admin-page-head">
        <div>
          <span className="eyebrow">MANAGEMENT</span>
          <h1>{definition.title}s</h1>
          <p>Create, edit, archive and restore your content.</p>
        </div>
        <Button onClick={create}>
          <Plus size={17} /> Add {definition.title.toLowerCase()}
        </Button>
      </div>
      <div className="search-wrap">
        <Search size={18} />
        <input
          placeholder={"Search " + kind + "..."}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      <Card className="admin-list">
        {records.length ? (
          records.map((x) => (
            <div className="admin-item" key={x.id}>
              <div>
                <b>{x.name || x.title}</b>
                <small>
                  {kind === "subjects"
                    ? s.categories.find((c) => c.id === x.categoryId)?.name
                    : kind === "chapters"
                      ? s.subjects.find((c) => c.id === x.subjectId)?.name
                      : kind === "topics"
                        ? s.chapters.find((c) => c.id === x.chapterId)?.name
                        : kind === "tasks"
                          ? x.date + " · " + x.minutes + " min"
                          : kind === "timeBlocks"
                            ? x.start + "–" + x.end + " · " + x.type
                            : kind === "projects"
                              ? x.status
                              : kind === "resources"
                                ? x.url
                                : ""}
                </small>
              </div>
              <div className="admin-item-actions">
                <button
                  aria-label="Edit"
                  className="icon-btn"
                  onClick={() => setEditing({ ...x })}
                >
                  <Pencil size={16} />
                </button>
                <button
                  aria-label="Archive"
                  className="icon-btn"
                  onClick={() => {
                    if (confirm("Archive this item? It can be restored."))
                      mutate(
                        x.id,
                        { archived: true },
                        definition.title + " archived",
                      );
                  }}
                >
                  <Archive size={16} />
                </button>
              </div>
            </div>
          ))
        ) : (
          <Empty
            title="Nothing to show"
            subtitle="Create your first item using the button above."
          />
        )}
      </Card>
      {archived.length > 0 && (
        <Section title={`Archived (${archived.length})`}>
          <Card className="admin-list">
            {archived.map((x) => (
              <div className="admin-item" key={x.id}>
                <b>{x.name || x.title}</b>
                <button
                  className="btn ghost"
                  onClick={() =>
                    mutate(
                      x.id,
                      { archived: false },
                      definition.title + " restored",
                    )
                  }
                >
                  <RotateCcw size={15} /> Restore
                </button>
              </div>
            ))}
          </Card>
        </Section>
      )}
      {editing && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={() => setEditing(null)}
        >
          <section
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-label={"Edit " + definition.title}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-between">
              <h2>
                {(s[kind] as any[]).some((x) => x.id === editing.id)
                  ? "Edit"
                  : "Add"}{" "}
                {definition.title}
              </h2>
              <button className="icon-btn" onClick={() => setEditing(null)}>
                ✕
              </button>
            </div>
            <div className="modal-fields">
              {definition.fields.map(([key, label, type]) => (
                <Field
                  key={key}
                  keyName={key}
                  label={label}
                  type={type}
                  value={editing[key]}
                  onChange={(v) => setEditing((x) => ({ ...x, [key]: v }))}
                  s={s}
                />
              ))}
            </div>
            <div className="modal-actions">
              <Button variant="ghost" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button onClick={save}>Save changes</Button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
export function AdminOverview() {
  const { s } = useData();
  const tiles: [string, number][] = [
    ["Categories", s.categories.filter((x) => !x.archived).length],
    ["Subjects", s.subjects.filter((x) => !x.archived).length],
    ["Chapters", s.chapters.filter((x) => !x.archived).length],
    ["Topics", s.topics.filter((x) => !x.archived).length],
    ["Study tasks", s.tasks.filter((x) => !x.archived).length],
    ["Projects", s.projects.filter((x) => !x.archived).length],
  ];
  return (
    <>
      <div className="admin-page-head">
        <div>
          <span className="eyebrow">FOCUSPILOT OPERATIONS</span>
          <h1>Control center</h1>
          <p>Manage the entire learning application from one workspace.</p>
        </div>
      </div>
      <div className="admin-stat-grid">
        {tiles.map(([k, n]) => (
          <Stat key={k} label={k} value={String(n)} />
        ))}
      </div>
      <Section title="Recent changes">
        {s.audit.length ? (
          <Card className="activity-list">
            {s.audit.slice(0, 12).map((a) => (
              <div className="activity-item" key={a.id}>
                <span className="activity-dot" />
                <div>
                  <b>{a.message}</b>
                  <small>{new Date(a.at).toLocaleString("en-IN")}</small>
                </div>
              </div>
            ))}
          </Card>
        ) : (
          <Empty title="No changes recorded" />
        )}
      </Section>
      <Card className="admin-notice">
        <ShieldCheck size={20} />
        <div>
          <b>Local owner workspace</b>
          <p>
            Admin is visually separated, not securely authenticated. For real
            private access, a hosted backend with server-enforced authorization
            is required.
          </p>
        </div>
      </Card>
    </>
  );
}
export function AdminGoals() {
  const { s, update } = useData();
  return (
    <>
      <div className="admin-page-head">
        <div>
          <span className="eyebrow">PERSONAL TARGETS</span>
          <h1>Study goals</h1>
          <p>Targets are flexible and never compulsory.</p>
        </div>
      </div>
      {s.categories
        .filter((x) => !x.archived)
        .map((c) => (
          <Card className="goal-card" key={c.id}>
            <span className="goal-dot" style={{ background: c.color }} />
            <div>
              <b>{c.name}</b>
              <small>Daily focused minutes</small>
            </div>
            <input
              type="number"
              min="0"
              max="1440"
              value={c.target}
              onChange={(e) => {
                const n = Number(e.target.value);
                if (Number.isFinite(n) && n >= 0 && n <= 1440)
                  update(
                    (v) => ({
                      ...v,
                      categories: v.categories.map((x) =>
                        x.id === c.id ? { ...x, target: n } : x,
                      ),
                    }),
                    "Daily target changed",
                  );
              }}
            />
          </Card>
        ))}
      <Card className="admin-notice">
        <b>
          Total planned:{" "}
          {fmt(
            s.categories
              .filter((x) => !x.archived)
              .reduce((n, c) => n + c.target, 0),
          )}
        </b>
        <p>
          Actual focused time is recorded separately. Changing goals does not
          rewrite historical sessions.
        </p>
      </Card>
    </>
  );
}
export function AdminData() {
  const { s, update } = useData();
  const input = useRef<HTMLInputElement>(null);
  const curriculumInput = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState("");
  const [curriculumPreview, setCurriculumPreview] = useState<CurriculumImportPreview | null>(null);
  const [curriculumMessage, setCurriculumMessage] = useState("");
  const backup = () =>
    triggerDownload(
      "focuspilot-backup-" + localDate() + ".json",
      JSON.stringify(s, null, 2),
    );
  const importFile = async (f: File) => {
    try {
      const raw = JSON.parse(await f.text());
      const result = validateImport(raw);
      if (!result.valid || !result.data) {
        setMsg(result.error || "Invalid backup");
        return;
      }
      if (
        !confirm(
          "Replace the current local data with the imported backup? Export your current backup first.",
        )
      )
        return;
      update(() => result.data!, "Backup restored");
      setMsg("Backup restored successfully");
    } catch (e) {
      setMsg("Invalid JSON file: " + String(e));
    }
  };
  const previewCurriculumFile = async (file: File) => {
    try {
      const raw: unknown = JSON.parse(await file.text());
      const result = previewCurriculumImport(raw, s);
      if (!result.valid) {
        setCurriculumPreview(null);
        setCurriculumMessage(result.error);
        return;
      }
      setCurriculumPreview(result.data);
      setCurriculumMessage("");
    } catch (error) {
      setCurriculumPreview(null);
      setCurriculumMessage(`Invalid curriculum JSON: ${String(error)}`);
    }
  };
  const applyCurriculum = () => {
    if (!curriculumPreview) return;
    if (!window.confirm(`Import ${curriculumPreview.chapters.length} chapters and ${curriculumPreview.topics.length} topics? Existing curriculum items and all progress will be preserved.`)) return;
    update((value) => migrateStore({
      ...value,
      chapters: [...value.chapters, ...curriculumPreview.chapters],
      topics: [...value.topics, ...curriculumPreview.topics],
    }), "Curriculum items imported");
    setCurriculumMessage("Curriculum imported. Existing items and progress were preserved.");
    setCurriculumPreview(null);
  };
  return (
    <>
      <div className="admin-page-head">
        <div>
          <span className="eyebrow">KEEP YOUR DATA SAFE</span>
          <h1>Data & backup</h1>
          <p>Export often. Browser data is not cloud synchronized.</p>
        </div>
      </div>
      <Card className="form-card">
        <h2>Backup & restore</h2>
        <p className="muted">
          Download your curriculum, progress, timer, tasks, settings and any opted-in profile/location details as JSON.
        </p>
        <Button onClick={backup}>
          <Download size={17} /> Download full backup
        </Button>
        <input
          ref={input}
          type="file"
          accept=".json,application/json"
          style={{ display: "none" }}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void importFile(f);
            e.target.value = "";
          }}
        />
        <Button variant="ghost" onClick={() => input.current?.click()}>
          <Upload size={17} /> Restore JSON backup
        </Button>
        {msg && <p>{msg}</p>}
      </Card>
      <Card className="form-card">
        <h2>Bulk import curriculum</h2>
        <p className="muted">Import a JSON object with <code>chapters</code> and <code>topics</code> arrays. Preview additions and duplicates before applying; matching items are never overwritten.</p>
        <input ref={curriculumInput} type="file" accept=".json,application/json" hidden onChange={(event) => { const file = event.target.files?.[0]; if (file) void previewCurriculumFile(file); event.target.value = ""; }} />
        <Button variant="ghost" onClick={() => curriculumInput.current?.click()}><Upload size={17}/> Choose curriculum JSON</Button>
        {curriculumPreview&&<div className="import-preview" role="status">
          <b>Preview</b>
          <span>{curriculumPreview.chapters.length} new chapters · {curriculumPreview.topics.length} new topics</span>
          <small>{curriculumPreview.duplicateChapters} duplicate chapters and {curriculumPreview.duplicateTopics} duplicate topics will be skipped.</small>
          <Button onClick={applyCurriculum}>Import previewed items</Button>
        </div>}
        {curriculumMessage&&<p className="admin-form-message" role="status">{curriculumMessage}</p>}
      </Card>
      <Card className="form-card">
        <h2>CSV exports</h2>
        <Button
          variant="ghost"
          onClick={() =>
            triggerDownload(
              "focuspilot-sessions.csv",
              csv([
                ["Date", "Subject ID", "Seconds", "Notes"],
                ...s.sessions.map((x) => [
                  x.date,
                  x.subjectId,
                  x.seconds,
                  x.notes,
                ]),
              ]),
              "text/csv",
            )
          }
        >
          <Download size={17} /> Export study sessions
        </Button>
        <Button
          variant="ghost"
          onClick={() =>
            triggerDownload(
              "focuspilot-tasks.csv",
              csv([
                ["Date", "Task", "Subject", "Minutes", "Done"],
                ...s.tasks.map((x) => [
                  x.date,
                  x.title,
                  x.subjectId,
                  x.minutes,
                  x.done,
                ]),
              ]),
              "text/csv",
            )
          }
        >
          <Download size={17} /> Export study tasks
        </Button>
      </Card>
      <p className="safety-note">
        Backup import validates the current StudyOS v1 structure to preserve
        compatibility with your previous app. It replaces all local records
        after confirmation.
      </p>
    </>
  );
}
export function AdminSettings() {
  const { s, update } = useData();
  const [name, setName] = useState(s.settings.ownerName);
  return (
    <>
      <div className="admin-page-head">
        <div>
          <span className="eyebrow">APP PREFERENCES</span>
          <h1>Settings</h1>
          <p>FocusPilot 2027 · Dark-only edition</p>
        </div>
      </div>
      <Card className="form-card">
        <label className="field-label">
          Owner display name
          <input value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <Button
          onClick={() =>
            update(
              (v) => ({
                ...v,
                settings: {
                  ...v.settings,
                  ownerName: name,
                  appName: "FocusPilot 2027",
                  theme: "dark",
                },
              }),
              "Settings updated",
            )
          }
        >
          Save settings
        </Button>
        <div className="field-label">
          Timezone <b>Asia/Kolkata</b>
        </div>
        <div className="field-label">
          Appearance <b>Dark</b>
        </div>
      </Card>
    </>
  );
}
export function AdminActivity() {
  const { s, update } = useData();
  const [thresholds, setThresholds] = useState(s.activitySettings.thresholds.map(String));
  const [dailyTarget, setDailyTarget] = useState(String(s.activitySettings.dailyTargetMinutes));
  const [message, setMessage] = useState("");
  const [editing, setEditing] = useState<Session | null>(null);
  const [editDate, setEditDate] = useState("");
  const [editMinutes, setEditMinutes] = useState("");
  const [editNotes, setEditNotes] = useState("");
  const saveActivitySettings = () => {
    const values = thresholds.map(Number);
    const target = Number(dailyTarget);
    if (
      values.some((value) => !Number.isFinite(value) || value < 1) ||
      values.some((value, index) => index > 0 && value <= values[index - 1]) ||
      !Number.isFinite(target) ||
      target < 0 ||
      target > 1440
    ) {
      setMessage("Thresholds must be positive and strictly increasing. Target must be 0–1440 minutes.");
      return;
    }
    update(
      (value) => ({
        ...value,
        activitySettings: {
          ...value.activitySettings,
          thresholds: values as [number, number, number, number],
          dailyTargetMinutes: target,
        },
      }),
      "Study activity settings updated",
    );
    setMessage("Activity settings saved.");
  };
  const openSession = (session: Session) => {
    setEditing(session);
    setEditDate(sessionStudyDate(session, s.activitySettings.timeZone));
    setEditMinutes(String(session.seconds / 60));
    setEditNotes(session.notes);
  };
  const saveSessionCorrection = () => {
    if (!editing || !/^\d{4}-\d{2}-\d{2}$/.test(editDate)) return;
    const seconds = Math.round(Number(editMinutes) * 60);
    if (!Number.isFinite(seconds) || seconds <= 0) {
      setMessage("Focused minutes must be greater than zero.");
      return;
    }
    if (!window.confirm("Correct this recorded session? Its activity date and focused duration will change.")) return;
    const originalDate = sessionStudyDate(editing, s.activitySettings.timeZone);
    update(
      (value) => ({
        ...value,
        sessions: value.sessions.map((session) =>
          session.id === editing.id
            ? {
                ...session,
                date: editDate,
                seconds,
                notes: editNotes,
                dateCorrected: editing.dateCorrected || editDate !== originalDate,
              }
            : session,
        ),
      }),
      "Study session corrected",
    );
    setEditing(null);
  };
  return (
    <>
      <div className="admin-page-head">
        <div>
          <span className="eyebrow">STUDY ACTIVITY CONTROLS</span>
          <h1>Activity settings</h1>
          <p>Configure activity levels and correct real timer records.</p>
        </div>
      </div>
      <Card className="form-card">
        <h2>Heatmap thresholds</h2>
        <p className="muted">Minutes per day for intensity levels 1 through 4. Zero minutes remains no activity.</p>
        <div className="editor-pair">
          {thresholds.map((value, index) => (
            <label className="field-label" key={index}>
              Level {index + 1} starts at (minutes)
              <input type="number" min="1" value={value} onChange={(event) => setThresholds((current) => current.map((item, position) => position === index ? event.target.value : item))} />
            </label>
          ))}
        </div>
        <label className="field-label">Optional daily study target (minutes)<input type="number" min="0" max="1440" value={dailyTarget} onChange={(event) => setDailyTarget(event.target.value)} /></label>
        <Button onClick={saveActivitySettings}>Save activity settings</Button>
        {message && <p role="status" className="admin-form-message">{message}</p>}
      </Card>
      <Section title={`Recorded study sessions (${s.sessions.length})`}>
        {s.sessions.length ? (
          <Card className="admin-list">
            {[...s.sessions].sort((a, b) => b.createdAt - a.createdAt).map((session) => (
              <div className="admin-item" key={session.id}>
                <div>
                  <b>{s.subjects.find((subject) => subject.id === session.subjectId)?.name || "Study session"}</b>
                  <small>{sessionStudyDate(session, s.activitySettings.timeZone)} · {Math.round(session.seconds / 60)} min{session.notes ? ` · ${session.notes}` : ""}</small>
                </div>
                <button className="icon-btn" aria-label="Correct study session" onClick={() => openSession(session)}><Pencil size={16} /></button>
              </div>
            ))}
          </Card>
        ) : <Empty title="No recorded sessions" subtitle="Only focused timer sessions count as study activity." />}
      </Section>
      <Section title="Recent admin changes">
        {s.audit.length ? <Card className="activity-list">{s.audit.slice(0, 20).map((audit) => (
          <div className="activity-item" key={audit.id}><span className="activity-dot" /><div><b>{audit.message}</b><small>{new Date(audit.at).toLocaleString("en-IN")}</small></div></div>
        ))}</Card> : <Empty title="No changes recorded" />}
      </Section>
      {editing && <div className="modal-backdrop"><section className="modal" role="dialog" aria-modal="true" aria-label="Correct study session">
        <h2>Correct study session</h2>
        <label className="field-label">Activity date ({s.activitySettings.timeZone})<input type="date" value={editDate} onChange={(event) => setEditDate(event.target.value)} /></label>
        <label className="field-label">Focused minutes<input type="number" min="0.1" step="0.1" value={editMinutes} onChange={(event) => setEditMinutes(event.target.value)} /></label>
        <label className="field-label">Session notes<textarea rows={3} value={editNotes} onChange={(event) => setEditNotes(event.target.value)} /></label>
        <div className="modal-actions"><Button variant="ghost" onClick={() => setEditing(null)}>Cancel</Button><Button onClick={saveSessionCorrection}>Confirm correction</Button></div>
      </section></div>}
    </>
  );
}
