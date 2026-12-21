import React, { useEffect, useState } from "react";
import { Technology, TechnologyCatalog } from "../../lib/resume";
import CmsLayout from "../../components/cms/Layout";
import Icon from "../../components/portfolio/Icon";
import {
  ContentStatus,
  Experience,
  ExperienceDetails,
} from "../../lib/portfolio";

const empty: ExperienceDetails = {
  title: "",
  company: "",
  location: "",
  technologyIds: [],
  startDate: "",
  endDate: null,
  current: false,
  datesConfirmed: false,
  description: "",
  technologies: [],
  responsibilities: [],
  achievements: [],
  status: "draft",
};

function errorMessage(payload: {
  message?: string;
  title?: string;
  errors?: Record<string, string[]>;
}): string {
  return payload.errors
    ? Object.values(payload.errors).flat().join(" ")
    : payload.message || payload.title || "The request could not be completed.";
}

export default function ExperienceEditor() {
  const [entries, setEntries] = useState<Experience[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [form, setForm] = useState<ExperienceDetails>({ ...empty });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [technology, setTechnology] = useState("");
  const [catalog, setCatalog] = useState<Technology[]>([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [menu, setMenu] = useState<number | null>(null);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const [response, catalogResponse] = await Promise.all([
        fetch("/api/cms/experience"),
        fetch("/api/cms/technologies"),
      ]);
      const [payload, catalogPayload] = await Promise.all([
        response.json(),
        catalogResponse.json(),
      ]);
      if (!response.ok) throw new Error(errorMessage(payload));
      if (!catalogResponse.ok) throw new Error(errorMessage(catalogPayload));
      setCatalog((catalogPayload as TechnologyCatalog).technologies);
      const records = payload as Experience[];
      setEntries(records);
      if (records.length) {
        setSelected(records[0].id);
        setForm(records[0].details);
      }
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Could not load experience.",
      );
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    void load();
  }, []);
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (dirty) {
        event.preventDefault();
        event.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function change<K extends keyof ExperienceDetails>(
    key: K,
    value: ExperienceDetails[K],
  ) {
    setForm((previous) => ({ ...previous, [key]: value }));
    setDirty(true);
    setNotice("");
  }
  function choose(entry?: Experience) {
    if (saving || (dirty && !window.confirm("Discard your unsaved changes?")))
      return;
    setSelected(entry ? entry.id : null);
    setForm(entry ? { ...entry.details } : { ...empty });
    setTechnology("");
    setDirty(false);
    setError("");
    setNotice("");
    setMenu(null);
  }
  function addTechnology() {
    const value = technology.trim();
    if (
      !value ||
      form.technologies.some(
        (item) => item.toLowerCase() === value.toLowerCase(),
      )
    ) {
      setTechnology("");
      return;
    }
    if (form.technologies.length >= 30) {
      setError("Use at most 30 technologies.");
      return;
    }
    const match = catalog.find(
      (item) => item.name.toLowerCase() === value.toLowerCase(),
    );
    if (!match) {
      setError("Choose a technology from the shared catalog.");
      return;
    }
    change("technologies", [...form.technologies, match.name]);
    setTechnology("");
  }
  async function save(event: React.FormEvent, target: ContentStatus) {
    event.preventDefault();
    setError("");
    setNotice("");
    setSaving(true);
    const technologies =
      technology.trim() && !form.technologies.includes(technology.trim())
        ? [...form.technologies, technology.trim()]
        : form.technologies;
    const matches = technologies.map((name) =>
      catalog.find((item) => item.name.toLowerCase() === name.toLowerCase()),
    );
    if (matches.some((item) => !item)) {
      setError("Choose technologies from the shared catalog before saving.");
      setSaving(false);
      return;
    }
    const details = {
      ...form,
      technologies,
      technologyIds: matches.map((item) => item!.id),
      responsibilities: form.responsibilities
        .map((item) => item.trim())
        .filter(Boolean),
      achievements: form.achievements
        .map((item) => item.trim())
        .filter(Boolean),
      title: form.title.trim(),
      company: form.company.trim(),
      description: form.description.trim(),
      status: target,
      endDate: form.current ? null : form.endDate,
    };
    try {
      const response = await fetch(
        `/api/cms/experience${selected !== null ? `/${selected}` : ""}`,
        {
          method: selected === null ? "POST" : "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(details),
        },
      );
      const payload = await response.json();
      if (!response.ok) throw new Error(errorMessage(payload));
      const entry = payload as Experience;
      setEntries((previous) =>
        selected === null
          ? [entry, ...previous]
          : previous.map((item) => (item.id === selected ? entry : item)),
      );
      setSelected(entry.id);
      setForm(entry.details);
      setTechnology("");
      setDirty(false);
      setNotice(
        target === "published"
          ? "Experience published. It is now visible on your public site."
          : "Draft saved. It is hidden from the public site.",
      );
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Could not save experience.",
      );
    } finally {
      setSaving(false);
    }
  }
  async function remove(entry: Experience) {
    if (
      !window.confirm(
        `Delete “${entry.details.title}”? This removes the experience from your portfolio.`,
      )
    )
      return;
    setSaving(true);
    setError("");
    setMenu(null);
    try {
      const response = await fetch(`/api/cms/experience/${entry.id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error(errorMessage(await response.json()));
      setEntries((previous) => previous.filter((item) => item.id !== entry.id));
      if (selected === entry.id) {
        setSelected(null);
        setForm({ ...empty });
        setDirty(false);
      }
      setNotice("Experience deleted.");
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Could not delete experience.",
      );
    } finally {
      setSaving(false);
    }
  }
  const filtered = entries.filter(
    (entry) =>
      (status === "all" || entry.details.status === status) &&
      `${entry.details.title} ${entry.details.company}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );

  return (
    <CmsLayout
      title="Experience"
      subtitle="Manage your professional history."
      action={
        <button
          className="button button-primary"
          onClick={() => choose()}
          disabled={saving}
        >
          <Icon name="plus" />
          Add experience
        </button>
      }
    >
      <div className="experience-workspace">
        <section className="experience-list" aria-label="Experience records">
          <div className="cms-filters">
            <label className="search-input">
              <Icon name="search" size={21} />
              <input
                aria-label="Search experience by role or company"
                placeholder="Search experience by role or company..."
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </label>
            <label className="select-wrap">
              <select
                aria-label="Filter by status"
                value={status}
                onChange={(event) => setStatus(event.target.value)}
              >
                <option value="all">All statuses</option>
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
              <Icon name="chevron" size={17} />
            </label>
          </div>
          <div className="cms-table-wrap">
            <table className="cms-table">
              <thead>
                <tr>
                  <th>Role</th>
                  <th>Company</th>
                  <th>Status</th>
                  <th>Last updated</th>
                  <th className="actions-column">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((entry) => (
                  <tr
                    key={entry.id}
                    className={selected === entry.id ? "selected" : ""}
                  >
                    <td>
                      <button
                        className="record-link"
                        onClick={() => choose(entry)}
                      >
                        <strong>{entry.details.title}</strong>
                        <span>
                          {entry.details.current
                            ? "Current role"
                            : "Previous role"}
                        </span>
                      </button>
                    </td>
                    <td>{entry.details.company}</td>
                    <td>
                      <span className={`status-pill ${entry.details.status}`}>
                        <span className="status-dot" />
                        {entry.details.status === "published"
                          ? "Published"
                          : "Draft"}
                      </span>
                    </td>
                    <td className="updated-cell">
                      {new Date(entry.updatedAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                        timeZone: "UTC",
                      })}
                    </td>
                    <td className="row-actions">
                      <button
                        className="ellipsis"
                        aria-label={`Actions for ${entry.details.title}`}
                        aria-expanded={menu === entry.id}
                        onClick={() =>
                          setMenu(menu === entry.id ? null : entry.id)
                        }
                      >
                        •••
                      </button>
                      {menu === entry.id && (
                        <div className="action-menu">
                          <button onClick={() => choose(entry)}>
                            <Icon name="edit" size={15} />
                            Edit
                          </button>
                          <button
                            className="danger"
                            disabled={saving}
                            onClick={() => void remove(entry)}
                          >
                            <Icon name="trash" size={15} />
                            Delete
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {loading ? (
              <p className="table-empty" role="status">
                Loading experience…
              </p>
            ) : (
              !filtered.length && (
                <p className="table-empty">
                  {entries.length
                    ? "No experience matches your filters."
                    : "No experience yet. Add your first role."}
                </p>
              )
            )}
          </div>
          <p className="list-caption">
            {!loading &&
              `${filtered.length} ${filtered.length === 1 ? "experience" : "experiences"}`}
            {dirty && <span>Unsaved changes</span>}
          </p>
        </section>
        <aside className="experience-editor">
          <h2>{selected === null ? "Add experience" : "Edit experience"}</h2>
          {error && (
            <div className="form-message error" role="alert">
              {error}
              {!entries.length && !loading && (
                <button className="text-button" onClick={() => void load()}>
                  Retry loading
                </button>
              )}
            </div>
          )}
          {notice && (
            <div className="form-message success" role="status">
              {notice}
            </div>
          )}
          <form
            onSubmit={(event) => {
              const submitter = (
                event.nativeEvent as Event & { submitter?: HTMLButtonElement }
              ).submitter;
              void save(
                event,
                submitter?.value === "draft" ? "draft" : "published",
              );
            }}
          >
            <fieldset disabled={loading || saving}>
              <label>
                Title <span className="required">*</span>
                <input
                  required
                  maxLength={120}
                  value={form.title}
                  onChange={(event) => change("title", event.target.value)}
                  placeholder="e.g. Software Engineer"
                />
              </label>
              <label>
                Company <span className="required">*</span>
                <input
                  required
                  maxLength={160}
                  value={form.company}
                  onChange={(event) => change("company", event.target.value)}
                  placeholder="Company name"
                />
              </label>
              <label>
                Location
                <input
                  maxLength={160}
                  value={form.location || ""}
                  onChange={(event) => change("location", event.target.value)}
                  placeholder="e.g. Remote"
                />
              </label>
              <div className="form-row">
                <label>
                  Start date <span className="required">*</span>
                  <input
                    type="month"
                    required
                    value={form.startDate}
                    onChange={(event) =>
                      change("startDate", event.target.value)
                    }
                  />
                </label>
                <label>
                  End date
                  <input
                    type="month"
                    required={!form.current}
                    disabled={form.current}
                    min={form.startDate || undefined}
                    value={form.endDate || ""}
                    onChange={(event) =>
                      change("endDate", event.target.value || null)
                    }
                  />
                </label>
              </div>
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={form.current}
                  onChange={(event) => change("current", event.target.checked)}
                />
                Currently working here
              </label>
              <label>
                Description <span className="required">*</span>
                <textarea
                  required
                  rows={5}
                  maxLength={8000}
                  value={form.description}
                  onChange={(event) =>
                    change("description", event.target.value)
                  }
                  placeholder="Describe your role and contributions..."
                />
              </label>
              <label>
                Technologies
                <div className="technology-input">
                  <div className="tags">
                    {form.technologies.map((item) => (
                      <span className="technology-tag" key={item}>
                        {item}
                        <button
                          type="button"
                          aria-label={`Remove ${item}`}
                          onClick={() =>
                            change(
                              "technologies",
                              form.technologies.filter(
                                (technology) => technology !== item,
                              ),
                            )
                          }
                        >
                          <Icon name="close" size={13} />
                        </button>
                      </span>
                    ))}
                  </div>
                  <input
                    list="experience-technologies"
                    aria-label="Add a technology"
                    placeholder="Add a technology…"
                    maxLength={100}
                    value={technology}
                    onChange={(event) => setTechnology(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === ",") {
                        event.preventDefault();
                        addTechnology();
                      }
                    }}
                    onBlur={addTechnology}
                  />
                  <datalist id="experience-technologies">
                    {catalog.map((item) => (
                      <option key={item.id} value={item.name} />
                    ))}
                  </datalist>
                </div>
                <span className="technology-catalog-hint">
                  Choose from the shared technology catalog.
                </span>
              </label>
              <details className="experience-extra">
                <summary>Responsibilities &amp; achievements</summary>
                <label>
                  Responsibilities <small>One per line</small>
                  <textarea
                    rows={4}
                    value={form.responsibilities.join("\n")}
                    onChange={(event) =>
                      change("responsibilities", event.target.value.split("\n"))
                    }
                  />
                </label>
                <label>
                  Achievements <small>One per line</small>
                  <textarea
                    rows={4}
                    value={form.achievements.join("\n")}
                    onChange={(event) =>
                      change("achievements", event.target.value.split("\n"))
                    }
                  />
                </label>
              </details>
              <label className="checkbox-label confirmed-check">
                <input
                  type="checkbox"
                  checked={form.datesConfirmed}
                  onChange={(event) =>
                    change("datesConfirmed", event.target.checked)
                  }
                />
                Dates are confirmed
              </label>
              <label>
                Status <span className="required">*</span>
                <span className="select-wrap">
                  <select
                    value={form.status}
                    onChange={(event) =>
                      change("status", event.target.value as ContentStatus)
                    }
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                  <Icon name="chevron" size={17} />
                </span>
              </label>
              <div className="editor-actions">
                <button
                  type="submit"
                  className="button button-outline"
                  name="intent"
                  value="draft"
                  disabled={saving}
                >
                  {saving ? "Saving…" : "Save draft"}
                </button>
                <button
                  type="submit"
                  className="button button-primary"
                  name="intent"
                  value="published"
                  disabled={saving}
                >
                  {saving ? "Saving…" : "Publish"}
                </button>
              </div>
            </fieldset>
          </form>
        </aside>
      </div>
    </CmsLayout>
  );
}
