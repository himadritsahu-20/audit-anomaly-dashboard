
import { useEffect, useMemo, useState } from "react";
import * as XLSX from "xlsx";
import {
  LayoutDashboard, ClipboardList, ChartNoAxesCombined, Download, Search,
  ShieldAlert, Activity, CircleAlert, ArrowUpRight, RefreshCw, Menu, X, Filter,
} from "lucide-react";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, Cell, BarChart, Bar, Legend,
} from "recharts";
import "./App.css";

const COLORS = ["#ef6464", "#f3ae50", "#35b99a"];

// Previously reported evaluation metrics.
// Verify against the final evaluation output before formal reporting.
const modelMetrics = [
  {
    model: "Isolation Forest",
    precision: 11.80,
    recall: 14.24,
    f1: 12.91,
    averagePrecision: 6.29,
  },
  {
    model: "Local Outlier Factor",
    precision: 10.83,
    recall: 13.06,
    f1: 11.84,
    averagePrecision: 3.69,
  },
  {
    model: "Combined System",
    precision: 11.22,
    recall: 13.53,
    f1: 12.27,
    averagePrecision: 6.51,
  },
];

const chartTooltipStyle = {
  background: "#171e2b",
  border: "1px solid #303b50",
  borderRadius: 10,
  color: "#fff",
};

function App() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [riskFilter, setRiskFilter] = useState("All");
  const [activePage, setActivePage] = useState("Overview");
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        const response = await fetch("/audit_queue.xlsx");

        if (!response.ok) {
          throw new Error("Could not find public/audit_queue.xlsx");
        }

        const buffer = await response.arrayBuffer();
        const workbook = XLSX.read(buffer, { type: "array" });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(sheet);

        setRecords(
          rows.map((row) => ({
            ...row,
            entry_amount: Number(row.entry_amount) || 0,
            risk_score: Number(row.risk_score) || 0,
            risk_rank: Number(row.risk_rank) || 0,
            entry_delay_days: Number(row.entry_delay_days) || 0,
            if_normalized: Number(row.if_normalized) || 0,
            lof_normalized: Number(row.lof_normalized) || 0,
          }))
        );
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  const stats = useMemo(() => {
    const total = records.length;
    const high = records.filter((r) => r.risk_score >= 0.7).length;
    const medium = records.filter(
      (r) => r.risk_score >= 0.55 && r.risk_score < 0.7
    ).length;

    const average = total
      ? records.reduce((sum, r) => sum + r.risk_score, 0) / total
      : 0;

    return { total, high, medium, average };
  }, [records]);

  const riskDistribution = useMemo(() => {
    const ranges = [
      { name: "0.40–0.50", min: 0.4, max: 0.5, value: 0 },
      { name: "0.50–0.60", min: 0.5, max: 0.6, value: 0 },
      { name: "0.60–0.70", min: 0.6, max: 0.7, value: 0 },
      { name: "0.70–0.80", min: 0.7, max: 0.8, value: 0 },
      { name: "0.80–0.90", min: 0.8, max: 0.9, value: 0 },
      { name: "0.90–1.00", min: 0.9, max: 1.01, value: 0 },
    ];

    records.forEach((record) => {
      const range = ranges.find(
        (item) =>
          record.risk_score >= item.min &&
          record.risk_score < item.max
      );

      if (range) range.value += 1;
    });

    return ranges;
  }, [records]);

  const riskBands = useMemo(
    () => [
      { name: "High risk", value: stats.high },
      { name: "Medium risk", value: stats.medium },
      {
        name: "Lower risk",
        value: stats.total - stats.high - stats.medium,
      },
    ],
    [stats]
  );

  const topUsers = useMemo(() => {
    const counts = {};

    records.forEach((record) => {
      const user = record.user || "Unknown";
      counts[user] = (counts[user] || 0) + 1;
    });

    return Object.entries(counts)
      .map(([user, count]) => ({ user, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [records]);

  const filteredRecords = useMemo(
    () =>
      records.filter((record) => {
        const query = search.toLowerCase();

        const matchesSearch =
          String(record.posting_id || "").toLowerCase().includes(query) ||
          String(record.user || "").toLowerCase().includes(query) ||
          String(record.audit_reason || "").toLowerCase().includes(query);

        const matchesRisk =
          riskFilter === "All" ||
          (riskFilter === "High" && record.risk_score >= 0.7) ||
          (riskFilter === "Medium" &&
            record.risk_score >= 0.55 &&
            record.risk_score < 0.7) ||
          (riskFilter === "Lower" && record.risk_score < 0.55);

        return matchesSearch && matchesRisk;
      }),
    [records, search, riskFilter]
  );

  function downloadCSV() {
    const worksheet = XLSX.utils.json_to_sheet(
      filteredRecords.map(
        ({
          posting_id,
          entry_amount,
          user,
          entry_delay_days,
          risk_score,
          risk_rank,
          audit_reason,
        }) => ({
          posting_id,
          entry_amount,
          user,
          entry_delay_days,
          risk_score,
          risk_rank,
          audit_reason,
        })
      )
    );

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Audit Queue");
    XLSX.writeFile(workbook, "audit_exception_report.xlsx");
  }

  function riskLabel(score) {
    if (score >= 0.7) return "High";
    if (score >= 0.55) return "Medium";
    return "Lower";
  }

  function formatAmount(value) {
    return Number(value).toLocaleString("en-IN", {
      maximumFractionDigits: 2,
      minimumFractionDigits: 2,
    });
  }

  const navigation = [
    { name: "Overview", icon: LayoutDashboard },
    { name: "Exception Queue", icon: ClipboardList },
    { name: "Anomaly Analysis", icon: ChartNoAxesCombined },
  ];

  if (loading) {
    return (
      <div className="loading-screen">
        <RefreshCw className="spin" size={30} />
        <h2>Loading audit intelligence...</h2>
        <p>Reading your Excel audit exception queue</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="loading-screen">
        <CircleAlert size={36} color="#ef6464" />
        <h2>Unable to load audit data</h2>
        <p>{error}</p>
        <p>Check that audit_queue.xlsx is inside the public folder.</p>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon">
            <Activity size={23} />
          </div>

          <div>
            <h2>
              Audit<span>IQ</span>
            </h2>
            <p>INTELLIGENCE SYSTEM</p>
          </div>

          <button
            className="close-menu"
            onClick={() => setMobileMenu(false)}
          >
            <X size={20} />
          </button>
        </div>

        <div className="nav-label">WORKSPACE</div>

        <nav>
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`nav-item ${
                  activePage === item.name ? "active" : ""
                }`}
                onClick={() => {
                  setActivePage(item.name);
                  setMobileMenu(false);
                }}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="system-status">
            <div className="status-dot" />
            <div>
              <strong>System operational</strong>
              <span>Dataset connected</span>
            </div>
          </div>

          <p className="sidebar-footer">
            GENERAL LEDGER AUDIT • v1.0
          </p>
        </div>
      </aside>

      {mobileMenu && (
        <div
          className="mobile-overlay"
          onClick={() => setMobileMenu(false)}
        />
      )}

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="menu-button"
              onClick={() => setMobileMenu(true)}
            >
              <Menu size={22} />
            </button>

            <div>
              <span className="breadcrumb">Workspace /</span>
              <strong>{activePage}</strong>
            </div>
          </div>

          <div className="topbar-right">
            <div className="live-indicator">
              <span />
              LIVE DATA
            </div>
            <div className="profile-avatar">AI</div>
          </div>
        </header>

        <div className="page-content">
          <section className="page-heading">
            <div>
              <p className="eyebrow">
                GENERAL LEDGER • AUDIT ANALYTICS
              </p>

              <h1>
                {activePage === "Overview"
                  ? "Audit Overview"
                  : activePage}
              </h1>

              <p className="heading-subtitle">
                Monitor, investigate and prioritize potentially
                anomalous journal entries.
              </p>
            </div>

            <button className="export-button" onClick={downloadCSV}>
              <Download size={17} />
              Export Report
            </button>
          </section>

          {activePage === "Overview" && (
            <>
              <section className="stats-grid">
                <div className="stat-card">
                  <div className="stat-top">
                    <span>Total Flagged Entries</span>
                    <div className="stat-icon purple">
                      <ClipboardList size={20} />
                    </div>
                  </div>

                  <h2>{stats.total.toLocaleString("en-IN")}</h2>
                  <p>Prioritized audit exceptions</p>

                  <div className="stat-bottom">
                    <span className="stat-note">
                      Top 1% review queue
                    </span>
                    <ArrowUpRight size={16} />
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <span>High Risk Entries</span>
                    <div className="stat-icon red">
                      <ShieldAlert size={20} />
                    </div>
                  </div>

                  <h2>{stats.high.toLocaleString("en-IN")}</h2>
                  <p>Risk score ≥ 0.70</p>

                  <div className="stat-bottom red-text">
                    <span>Priority investigation</span>
                    <ArrowUpRight size={16} />
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <span>Medium Risk Entries</span>
                    <div className="stat-icon orange">
                      <CircleAlert size={20} />
                    </div>
                  </div>

                  <h2>{stats.medium.toLocaleString("en-IN")}</h2>
                  <p>Risk score 0.55–0.69</p>

                  <div className="stat-bottom orange-text">
                    <span>Further review recommended</span>
                    <ArrowUpRight size={16} />
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <span>Average Risk Score</span>
                    <div className="stat-icon green">
                      <Activity size={20} />
                    </div>
                  </div>

                  <h2>{stats.average.toFixed(3)}</h2>
                  <p>Across all flagged entries</p>

                  <div className="stat-bottom green-text">
                    <span>Combined risk model</span>
                    <ArrowUpRight size={16} />
                  </div>
                </div>
              </section>

              <section className="charts-grid">
                <div className="panel risk-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Risk Score Distribution</h3>
                      <p>
                        Distribution across the audit exception queue
                      </p>
                    </div>

                    <span className="panel-tag">MODEL OUTPUT</span>
                  </div>

                  <div className="chart-area">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={riskDistribution}>
                        <defs>
                          <linearGradient
                            id="riskGradient"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="0%"
                              stopColor="#8171ee"
                              stopOpacity={0.32}
                            />
                            <stop
                              offset="95%"
                              stopColor="#8171ee"
                              stopOpacity={0}
                            />
                          </linearGradient>
                        </defs>

                        <CartesianGrid
                          strokeDasharray="3 3"
                          vertical={false}
                          stroke="#263044"
                        />

                        <XAxis
                          dataKey="name"
                          tick={{ fill: "#8993a7", fontSize: 11 }}
                          axisLine={false}
                          tickLine={false}
                        />

                        <YAxis
                          allowDecimals={false}
                          tick={{ fill: "#8993a7", fontSize: 11 }}
                          axisLine={false}
                          tickLine={false}
                        />

                        <Tooltip contentStyle={chartTooltipStyle} />

                        <Area
                          type="monotone"
                          dataKey="value"
                          stroke="#8c7cf6"
                          strokeWidth={3}
                          fill="url(#riskGradient)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="panel breakdown-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Risk Classification</h3>
                      <p>Dashboard risk bands</p>
                    </div>
                  </div>

                  <div className="donut-area">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={riskBands}
                          dataKey="value"
                          nameKey="name"
                          innerRadius={67}
                          outerRadius={91}
                          paddingAngle={4}
                          stroke="none"
                        >
                          {riskBands.map((entry, index) => (
                            <Cell
                              key={entry.name}
                              fill={COLORS[index]}
                            />
                          ))}
                        </Pie>

                        <Tooltip contentStyle={chartTooltipStyle} />
                      </PieChart>
                    </ResponsiveContainer>

                    <div className="donut-center">
                      <strong>{stats.total}</strong>
                      <span>ENTRIES</span>
                    </div>
                  </div>

                  <div className="legend">
                    {riskBands.map((item, index) => (
                      <div className="legend-row" key={item.name}>
                        <span
                          className="legend-dot"
                          style={{ background: COLORS[index] }}
                        />
                        <span>{item.name}</span>
                        <strong>{item.value}</strong>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              <section className="panel users-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Flagged Entries by User</h3>
                    <p>
                      Users with the highest number of queued entries
                    </p>
                  </div>
                </div>

                <div className="user-chart">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={topUsers}
                      layout="vertical"
                      margin={{ left: 10, right: 20 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        horizontal={false}
                        stroke="#263044"
                      />

                      <XAxis
                        type="number"
                        allowDecimals={false}
                        tick={{ fill: "#8993a7", fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                      />

                      <YAxis
                        dataKey="user"
                        type="category"
                        width={80}
                        tick={{ fill: "#c2cada", fontSize: 12 }}
                        axisLine={false}
                        tickLine={false}
                      />

                      <Tooltip contentStyle={chartTooltipStyle} />

                      <Bar
                        dataKey="count"
                        fill="#8171ee"
                        radius={[0, 6, 6, 0]}
                        barSize={20}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </section>
            </>
          )}

          {activePage === "Anomaly Analysis" && (
            <>
              <section className="panel">
                <div className="panel-heading">
                  <div>
                    <h3>Model Performance Comparison</h3>
                    <p>
                      Precision, recall and F1-score across the
                      evaluated models
                    </p>
                  </div>

                  <span className="panel-tag">
                    EVALUATION METRICS
                  </span>
                </div>

                <div className="chart-area large-chart">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={modelMetrics}
                      margin={{
                        top: 12,
                        right: 20,
                        left: 0,
                        bottom: 8,
                      }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#263044"
                      />

                      <XAxis
                        dataKey="model"
                        tick={{ fill: "#c2cada", fontSize: 11 }}
                      />

                      <YAxis
                        domain={[0, 20]}
                        tickFormatter={(value) => `${value}%`}
                        tick={{ fill: "#8993a7" }}
                      />

                      <Tooltip
                        contentStyle={chartTooltipStyle}
                        formatter={(value) => [
                          `${Number(value).toFixed(2)}%`,
                        ]}
                      />

                      <Legend />

                      <Bar
                        dataKey="precision"
                        name="Precision"
                        fill="#8171ee"
                        radius={[5, 5, 0, 0]}
                      />

                      <Bar
                        dataKey="recall"
                        name="Recall"
                        fill="#35b99a"
                        radius={[5, 5, 0, 0]}
                      />

                      <Bar
                        dataKey="f1"
                        name="F1-score"
                        fill="#f3ae50"
                        radius={[5, 5, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="analysis-metrics-grid">
                  {modelMetrics.map((item) => (
                    <div className="stat-card" key={item.model}>
                      <div className="stat-top">
                        <span>{item.model}</span>
                        <div className="stat-icon purple">
                          <Activity size={20} />
                        </div>
                      </div>

                      <h2>
                        {item.averagePrecision.toFixed(2)}%
                      </h2>

                      <p>Average Precision (AP)</p>

                      <div className="stat-bottom">
                        <span className="stat-note">
                          P {item.precision.toFixed(2)}% · R{" "}
                          {item.recall.toFixed(2)}% · F1{" "}
                          {item.f1.toFixed(2)}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="analysis-note">
                  <Activity size={20} />
                  <p>
                    <strong>Evaluation methodology:</strong>{" "}
                    Precision, Recall and F1-score are calculated
                    using the top 1% of journal entries ranked by
                    anomaly score (1,025 entries). Average Precision
                    evaluates ranking quality across anomaly scores.
                    These metrics indicate potential anomalies, not
                    confirmed fraud. Risk scores prioritize entries
                    for human review.
                  </p>
                </div>
              </section>

              <section className="panel">
                <div className="panel-heading">
                  <div>
                    <h3>Risk Score Distribution</h3>
                    <p>
                      Combined model risk scores across the audit
                      exception queue
                    </p>
                  </div>
                </div>

                <div className="chart-area large-chart">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={riskDistribution}>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#263044"
                      />

                      <XAxis
                        dataKey="name"
                        tick={{ fill: "#8993a7" }}
                      />

                      <YAxis
                        allowDecimals={false}
                        tick={{ fill: "#8993a7" }}
                      />

                      <Tooltip contentStyle={chartTooltipStyle} />

                      <Area
                        type="monotone"
                        dataKey="value"
                        stroke="#8c7cf6"
                        fill="#8171ee"
                        fillOpacity={0.2}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </section>
            </>
          )}

          {activePage === "Exception Queue" && (
            <section className="panel queue-panel">
              <div className="panel-heading queue-heading">
                <div>
                  <h3>Audit Exception Queue</h3>
                  <p>
                    Search and review the prioritized journal entries
                  </p>
                </div>

                <button
                  className="export-button"
                  onClick={downloadCSV}
                >
                  <Download size={16} />
                  Export
                </button>
              </div>

              <div className="table-toolbar">
                <div className="search-box">
                  <Search size={17} />

                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search posting ID, user or audit reason..."
                  />
                </div>

                <div className="filter-box">
                  <Filter size={16} />

                  <select
                    value={riskFilter}
                    onChange={(e) => setRiskFilter(e.target.value)}
                  >
                    <option value="All">All risk levels</option>
                    <option value="High">High risk</option>
                    <option value="Medium">Medium risk</option>
                    <option value="Lower">Lower risk</option>
                  </select>
                </div>
              </div>

              <p className="results-count">
                Showing {filteredRecords.length} of {records.length} entries
              </p>

              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>RANK</th>
                      <th>POSTING ID</th>
                      <th>USER</th>
                      <th>AMOUNT</th>
                      <th>DELAY (DAYS)</th>
                      <th>RISK SCORE</th>
                      <th>RISK LEVEL</th>
                      <th>AUDIT REASON</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredRecords.slice(0, 100).map((record) => (
                      <tr key={record.posting_id}>
                        <td>#{record.risk_rank}</td>
                        <td className="posting-id">
                          {record.posting_id}
                        </td>
                        <td>{record.user}</td>
                        <td>{formatAmount(record.entry_amount)}</td>
                        <td>{record.entry_delay_days}</td>
                        <td className="score-value">
                          {record.risk_score.toFixed(4)}
                        </td>
                        <td>
                          <span
                            className={`risk-badge ${riskLabel(
                              record.risk_score
                            ).toLowerCase()}`}
                          >
                            {riskLabel(record.risk_score)}
                          </span>
                        </td>
                        <td className="reason-cell">
                          {record.audit_reason}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {filteredRecords.length > 100 && (
                <p className="table-footnote">
                  Showing the first 100 matching records. Export the
                  report to download all {filteredRecords.length} matching
                  entries.
                </p>
              )}

              {filteredRecords.length === 0 && (
                <div className="empty-state">
                  No matching audit entries found.
                </div>
              )}
            </section>
          )}

          <section className="panel recent-panel">
            <div className="panel-heading">
              <div>
                <h3>Highest Priority Exceptions</h3>
                <p>
                  Top 5 entries ranked by combined risk score
                </p>
              </div>

              <button
                className="text-button"
                onClick={() => setActivePage("Exception Queue")}
              >
                View full queue <ArrowUpRight size={15} />
              </button>
            </div>

            <div className="priority-list">
              {records.slice(0, 5).map((record) => (
                <div
                  className="priority-row"
                  key={record.posting_id}
                >
                  <div className="priority-rank">
                    {String(record.risk_rank).padStart(2, "0")}
                  </div>

                  <div className="priority-info">
                    <strong>{record.posting_id}</strong>
                    <span>
                      {record.user} · {record.entry_delay_days} days delay
                    </span>
                  </div>

                  <div className="priority-score">
                    <strong>{record.risk_score.toFixed(4)}</strong>
                    <span>Risk score</span>
                  </div>

                  <span
                    className={`risk-badge ${riskLabel(
                      record.risk_score
                    ).toLowerCase()}`}
                  >
                    {riskLabel(record.risk_score)}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <footer className="page-footer">
            <span>
              AuditIQ · General Ledger Anomaly Detection
            </span>
            <span>
              Powered by Machine Learning & Audit Rules
            </span>
          </footer>
        </div>
      </main>
    </div>
  );
}

export default App;
