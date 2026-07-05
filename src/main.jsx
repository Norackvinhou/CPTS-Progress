import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { modules } from "./data/modules.js";
import { labs } from "./data/labs.js";
import { commands } from "./data/commands.js";
import "./styles.css";

const tabs = [
  { id: "overview", label: "Overview", icon: "Home" },
  { id: "modules", label: "Modules", icon: "Map" },
  { id: "labs", label: "Labs", icon: "Lab" },
  { id: "cheatsheet", label: "Cheat Sheet", icon: "Cmd" },
];

const statusClass = (status) => status.replaceAll(" ", "-").toLowerCase();

function App() {
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedModule, setSelectedModule] = useState("pivoting");
  const [selectedLab, setSelectedLab] = useState(labs[0]?.id);
  const [commandView, setCommandView] = useState("usage");
  const [commandGroup, setCommandGroup] = useState("All");
  const [selectedCommandId, setSelectedCommandId] = useState(commands[0]?.id);
  const [query, setQuery] = useState("");

  const stats = useMemo(() => {
    const covered = modules.filter((module) => module.status === "Covered").length;
    const started = modules.filter((module) => module.status === "Started").length;
    const notStarted = modules.filter((module) => module.status === "Not Yet Started").length;
    const coveredSections = modules
      .filter((module) => module.status === "Covered" || module.status === "Started")
      .reduce((sum, module) => sum + module.sections, 0);
    const totalSections = modules.reduce((sum, module) => sum + module.sections, 0);
    const labCounts = labs.reduce((counts, lab) => {
      counts[lab.moduleId] = (counts[lab.moduleId] ?? 0) + 1;
      return counts;
    }, {});
    const mostPracticed = modules
      .map((module) => ({ ...module, labCount: labCounts[module.id] ?? 0 }))
      .sort((a, b) => b.labCount - a.labCount)[0];

    return {
      covered,
      started,
      notStarted,
      total: modules.length,
      coveredSections,
      totalSections,
      percent: Math.round(((covered + started * 0.5) / modules.length) * 100),
      mostPracticed,
    };
  }, []);

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">C</div>
          <div>
            <p className="eyebrow">HTB CPTS</p>
            <h1>Norackvinhou</h1>
          </div>
        </div>

        <nav className="tab-list" aria-label="Dashboard sections">
          {tabs.map((tab) => (
            <button
              className={activeTab === tab.id ? "tab active" : "tab"}
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              title={tab.label}
              type="button"
            >
              <span aria-hidden="true">{tab.icon}</span>
              <strong>{tab.label}</strong>
            </button>
          ))}
        </nav>

        <div className="sidebar-panel">
          <p className="eyebrow">Current Boundary</p>
          <strong>Using Web Proxies</strong>
          <span>Next: Attacking Web Applications with Ffuf</span>
        </div>
      </aside>

      <section className="content">
        {activeTab === "overview" && <Overview stats={stats} setActiveTab={setActiveTab} />}
        {activeTab === "modules" && (
          <Modules selectedModule={selectedModule} setSelectedModule={setSelectedModule} />
        )}
        {activeTab === "labs" && <Labs selectedLab={selectedLab} setSelectedLab={setSelectedLab} />}
        {activeTab === "cheatsheet" && (
          <CheatSheet
            commandGroup={commandGroup}
            commandView={commandView}
            query={query}
            selectedCommandId={selectedCommandId}
            setCommandGroup={setCommandGroup}
            setCommandView={setCommandView}
            setQuery={setQuery}
            setSelectedCommandId={setSelectedCommandId}
          />
        )}
      </section>
    </main>
  );
}

function Overview({ stats, setActiveTab }) {
  const nextModules = modules.filter((module) => module.status === "Not Yet Started").slice(0, 4);
  const activeModules = modules.filter((module) => module.status !== "Not Yet Started");
  const labCounts = labs.reduce((counts, lab) => {
    counts[lab.moduleId] = (counts[lab.moduleId] ?? 0) + 1;
    return counts;
  }, {});

  return (
    <>
      <header className="page-header">
        <div>
          <p className="eyebrow">Progress Dashboard</p>
          <h2>CPTS study command center</h2>
        </div>
        <a className="source-link" href="https://academy.hackthebox.com/path/preview/penetration-tester" target="_blank" rel="noreferrer">
          HTB Academy Path
        </a>
      </header>

      <section className="overview-grid">
        <div className="hero-panel">
          <div>
            <p className="eyebrow">Overall Path Progress</p>
            <strong>{stats.percent}%</strong>
            <span>{stats.covered} covered, {stats.started} started, {stats.notStarted} not started</span>
          </div>
          <div className="progress-ring" style={{ "--progress": `${stats.percent}%` }}>
            <span>{stats.coveredSections}</span>
            <small>/ {stats.totalSections} sections touched</small>
          </div>
        </div>

        <Metric label="Modules" value={`${stats.covered}/${stats.total}`} detail="covered cleanly" />
        <Metric label="Labs" value={labs.length} detail="indexed from Notion" />
        <Metric label="Commands" value={commands.length} detail="mapped snippets" />
        <Metric label="Most Practiced" value={stats.mostPracticed.title} detail={`${stats.mostPracticed.labCount} labs indexed`} />
      </section>

      <section className="panel">
        <div className="section-title">
          <div>
            <p className="eyebrow">Start To Finish</p>
            <h3>Official CPTS module map</h3>
          </div>
          <button type="button" onClick={() => setActiveTab("modules")}>Open Modules</button>
        </div>
        <div className="module-timeline">
          {modules.map((module) => (
            <button
              className={`timeline-item ${statusClass(module.status)}`}
              key={module.id}
              onClick={() => setActiveTab("modules")}
              type="button"
            >
              <span>{module.order}</span>
              <strong>{module.title}</strong>
              <small>{module.status}</small>
            </button>
          ))}
        </div>
      </section>

      <section className="split-grid">
        <div className="panel">
          <div className="section-title">
            <h3>Lab Coverage</h3>
            <button type="button" onClick={() => setActiveTab("labs")}>Open Labs</button>
          </div>
          <div className="lab-density">
            {activeModules.map((module) => {
              const count = labCounts[module.id] ?? 0;
              return (
                <div className="density-row" key={module.id}>
                  <span>{module.title}</span>
                  <div><i style={{ width: `${Math.min(100, count * 9)}%` }} /></div>
                  <strong>{count}</strong>
                </div>
              );
            })}
          </div>
        </div>

        <div className="panel">
          <div className="section-title">
            <h3>Next Learning Block</h3>
            <button type="button" onClick={() => setActiveTab("modules")}>Review</button>
          </div>
          <div className="stack-list">
            {nextModules.map((module) => (
              <article className="list-row" key={module.id}>
                <span className="row-index">{module.order}</span>
                <div>
                  <strong>{module.title}</strong>
                  <p>{module.summary}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

function Metric({ label, value, detail }) {
  return (
    <div className="metric-card">
      <span>{label}</span>
      <strong>{value}</strong>
      <p>{detail}</p>
    </div>
  );
}

function Modules({ selectedModule, setSelectedModule }) {
  const module = modules.find((item) => item.id === selectedModule) ?? modules[0];

  return (
    <>
      <header className="page-header">
        <div>
          <p className="eyebrow">Lessons & Concepts</p>
          <h2>Concept-first module notes</h2>
        </div>
      </header>

      <div className="workspace-grid modules-workspace">
        <section className="module-list panel">
          {modules.map((item) => (
            <button
              className={item.id === module.id ? "module-row active" : "module-row"}
              key={item.id}
              onClick={() => setSelectedModule(item.id)}
              type="button"
            >
              <span>{item.order}</span>
              <div>
                <strong>{item.title}</strong>
                <small>{item.status} | Confidence {item.confidence}/5</small>
              </div>
            </button>
          ))}
        </section>

        <section className="detail-panel panel">
          <div className="detail-head">
            <div>
              <p className="eyebrow">{module.difficulty} | {module.sections} sections</p>
              <h3>{module.title}</h3>
            </div>
            <span className={`status ${statusClass(module.status)}`}>{module.status}</span>
          </div>

          <p className="summary-copy">{module.summary}</p>
          <ConceptDiagram steps={module.diagram ?? ["Concept", "Practice", "Review"]} />

          <h4>Concepts From Your Notes</h4>
          <div className="concept-grid">
            {(module.concepts ?? [module.purpose]).map((concept) => (
              <article key={concept}>
                <p>{concept}</p>
              </article>
            ))}
          </div>

          {module.conceptSections?.length > 0 && (
            <>
              <h4>Important Sections To Understand</h4>
              <div className="section-chip-grid">
                {module.conceptSections.map((section) => <span key={section}>{section}</span>)}
              </div>
            </>
          )}

          <InfoGrid items={[
            ["Purpose", module.purpose],
            ["When It Shows Up", module.scenario],
            ["Study Methodology", module.methodology],
            ["Next Action", module.nextAction],
          ]} />

          <h4>Review Questions</h4>
          <ul className="review-list">
            {module.reviewQuestions.map((question) => <li key={question}>{question}</li>)}
          </ul>

          {module.notionUrl && (
            <a className="source-link" href={module.notionUrl} target="_blank" rel="noreferrer">
              Open Notion Note
            </a>
          )}
        </section>
      </div>
    </>
  );
}

function Labs({ selectedLab, setSelectedLab }) {
  const labGroups = modules
    .map((module) => ({
      module,
      labs: labs.filter((lab) => lab.moduleId === module.id),
    }))
    .filter((group) => group.labs.length > 0);
  const lab = labs.find((item) => item.id === selectedLab) ?? labGroups[0]?.labs[0];

  return (
    <>
      <header className="page-header">
        <div>
          <p className="eyebrow">Lab Write-ups</p>
          <h2>Practice indexed by module</h2>
        </div>
      </header>

      <div className="labs-layout">
        <section className="panel lab-module-list">
          {labGroups.map((group) => (
            <div className="lab-module-group" key={group.module.id}>
              <div className="lab-module-title">
                <strong>{group.module.title}</strong>
                <span>{group.labs.length}</span>
              </div>
              {group.labs.map((item) => (
                <button
                  className={item.id === lab.id ? "lab-row active" : "lab-row"}
                  key={item.id}
                  onClick={() => setSelectedLab(item.id)}
                  type="button"
                >
                  <span>{item.type}</span>
                  <strong>{item.title}</strong>
                </button>
              ))}
            </div>
          ))}
        </section>

        <section className="detail-panel panel">
          <div className="detail-head">
            <div>
              <p className="eyebrow">{lab.module} | {lab.type}</p>
              <h3>{lab.title}</h3>
            </div>
            <span className="status started">{lab.status}</span>
          </div>

          <p className="summary-copy">{lab.summary}</p>
          <InfoGrid items={[
            ["Goal", lab.objectives?.[0] ?? lab.summary],
            ["Methodology", lab.steps?.join(" -> ")],
            ["Lesson Learned", lab.notes?.join(" ")],
          ]} />

          <h4>Objectives</h4>
          <ul className="review-list">
            {(lab.objectives ?? []).map((item) => <li key={item}>{item}</li>)}
          </ul>

          <h4>Write-up Steps</h4>
          <ol className="step-list">
            {(lab.steps ?? []).map((step) => <li key={step}>{step}</li>)}
          </ol>

          <h4>Commands Used</h4>
          <div className="lab-command-grid">
            {(lab.commands ?? []).map((command) => <CodeBlock command={command} key={command} />)}
          </div>

          <h4>Notes</h4>
          <ul className="review-list">
            {(lab.notes ?? []).map((note) => <li key={note}>{note}</li>)}
          </ul>

          {lab.notionUrl && (
            <a className="source-link" href={lab.notionUrl} target="_blank" rel="noreferrer">
              Open Original Notion Lab
            </a>
          )}
        </section>
      </div>
    </>
  );
}

function CheatSheet({
  commandGroup,
  commandView,
  query,
  selectedCommandId,
  setCommandGroup,
  setCommandView,
  setQuery,
  setSelectedCommandId,
}) {
  const searchable = commands.filter((command) => {
    const haystack = `${command.command} ${command.purpose} ${command.category} ${command.context}`.toLowerCase();
    return haystack.includes(query.toLowerCase());
  });
  const groups = commandView === "usage" ? usageGroups(searchable) : moduleGroups(searchable);
  const groupNames = ["All", ...groups.map((group) => group.name)];
  const visibleCommands = commandGroup === "All"
    ? searchable
    : groups.find((group) => group.name === commandGroup)?.items ?? [];
  const selected = visibleCommands.find((command) => command.id === selectedCommandId) ?? visibleCommands[0];

  useEffect(() => {
    if (selected?.id && selected.id !== selectedCommandId) {
      setSelectedCommandId(selected.id);
    }
  }, [selected, selectedCommandId, setSelectedCommandId]);

  return (
    <>
      <header className="page-header">
        <div>
          <p className="eyebrow">Cheat Sheet</p>
          <h2>Compact command finder</h2>
        </div>
      </header>

      <section className="toolbar panel">
        <div className="segmented">
          <button className={commandView === "usage" ? "active" : ""} onClick={() => { setCommandView("usage"); setCommandGroup("All"); }} type="button">By Usage</button>
          <button className={commandView === "module" ? "active" : ""} onClick={() => { setCommandView("module"); setCommandGroup("All"); }} type="button">By Module</button>
        </div>
        <input
          aria-label="Search commands"
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search tool, command, purpose, or context"
          type="search"
          value={query}
        />
      </section>

      <section className="cheatsheet-layout">
        <aside className="panel command-sidebar">
          {groupNames.map((name) => {
            const count = name === "All" ? searchable.length : groups.find((group) => group.name === name)?.items.length ?? 0;
            return (
              <button
                className={commandGroup === name ? "active" : ""}
                key={name}
                onClick={() => setCommandGroup(name)}
                type="button"
              >
                <span>{name}</span>
                <strong>{count}</strong>
              </button>
            );
          })}
        </aside>

        <section className="panel command-results">
          <div className="section-title">
            <h3>{commandGroup}</h3>
            <span>{visibleCommands.length} commands</span>
          </div>
          <div className="command-list">
            {visibleCommands.map((command) => (
              <button
                className={selected?.id === command.id ? "command-item active" : "command-item"}
                key={command.id}
                onClick={() => setSelectedCommandId(command.id)}
                type="button"
              >
                <strong>{command.purpose}</strong>
                <code>{command.command}</code>
                <small>{command.category}</small>
              </button>
            ))}
          </div>
        </section>

        <section className="panel command-detail">
          {selected ? (
            <>
              <p className="eyebrow">{selected.category}</p>
              <h3>{selected.purpose}</h3>
              <CodeBlock command={selected.command} copyable />
              <InfoGrid items={[
                ["When To Use", selected.context],
                ["Output To Notice", selected.notice],
                ["Mapped Modules", selected.modules.map((id) => modules.find((module) => module.id === id)?.title ?? id).join(", ")],
              ]} />
            </>
          ) : (
            <p className="empty-state">No commands match the current filters.</p>
          )}
        </section>
      </section>
    </>
  );
}

function InfoGrid({ items }) {
  return (
    <div className="info-grid">
      {items.map(([label, value]) => (
        <div key={label}>
          <span>{label}</span>
          <p>{value}</p>
        </div>
      ))}
    </div>
  );
}

function ConceptDiagram({ steps }) {
  return (
    <div className="concept-diagram" aria-label="Concept flow">
      {steps.map((step, index) => (
        <React.Fragment key={step}>
          <span>{step}</span>
          {index < steps.length - 1 && <i aria-hidden="true" />}
        </React.Fragment>
      ))}
    </div>
  );
}

function CodeBlock({ command, copyable = false }) {
  return (
    <div className="code-block">
      <code>{command}</code>
      {copyable && (
        <button type="button" onClick={() => navigator.clipboard?.writeText(command)} title="Copy command">
          Copy
        </button>
      )}
    </div>
  );
}

function usageGroups(items) {
  const byCategory = new Map();
  items.forEach((item) => {
    byCategory.set(item.category, [...(byCategory.get(item.category) ?? []), item]);
  });
  return [...byCategory.entries()].map(([name, groupItems]) => ({ name, items: groupItems }));
}

function moduleGroups(items) {
  return modules
    .map((module) => ({
      name: `${module.order}. ${module.title}`,
      items: items.filter((item) => item.modules.includes(module.id)),
    }))
    .filter((group) => group.items.length);
}

createRoot(document.getElementById("root")).render(<App />);
