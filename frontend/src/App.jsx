import { useState } from "react";
import { motion } from "framer-motion";
import {
  Activity, Globe, Shield, Search, Network, ArrowUpRight,
  RefreshCw, Clock, Server, ExternalLink, ChevronDown,
  Zap, Eye, Radio, Menu, X, AlertTriangle, CheckCircle2,
  Layers, Terminal, Filter
} from "lucide-react";
import "./App.css";

const demo = {
  url: "",
  requests: [],
  domains: [],
  trackers: [],
  nodes: [],
  edges: [],
  redirects: [],
  errors: [],
  total_requests: 0,
  unique_domains: 0,
  third_party: 0,
  tracker_count: 0,
};

export default function App() {
  const [url, setUrl] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("ALL");
  const [filter, setFilter] = useState("");

  async function scan() {
    if (!url.trim()) return;
    setLoading(true);
    setError("");
    setData(null);

    try {
      const response = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim() }),
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.detail || "Scan failed");
      setData(result);
    } catch (err) {
      setError(err.message || "Unable to complete scan");
    } finally {
      setLoading(false);
    }
  }

  const requests = (data?.requests || []).filter((r) => {
    const matchesTab =
      tab === "ALL" ||
      (tab === "THIRD PARTY" && r.domain !== data?.target_domain) ||
      (tab === "DOCUMENTS" && r.resource_type === "document") ||
      (tab === "SCRIPTS" && r.resource_type === "script") ||
      (tab === "IMAGES" && r.resource_type === "image");

    const matchesSearch =
      !filter ||
      `${r.url} ${r.domain} ${r.method}`.toLowerCase().includes(filter.toLowerCase());

    return matchesTab && matchesSearch;
  });

  const metrics = [
    {
      label: "TOTAL REQUESTS",
      value: data?.total_requests ?? data?.requests?.length ?? "—",
      icon: Activity,
    },
    {
      label: "UNIQUE DOMAINS",
      value: data?.unique_domains ?? data?.domains?.length ?? "—",
      icon: Globe,
    },
    {
      label: "THIRD-PARTY",
      value: data?.third_party ?? "—",
      icon: Network,
    },
    {
      label: "TRACKER MATCHES",
      value: data?.tracker_count ?? data?.trackers?.length ?? "—",
      icon: Eye,
    },
  ];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon"><Eye size={21} /></div>
          <div>
            <strong>SHADOWMAP</strong>
            <small>WEB INTELLIGENCE</small>
          </div>
        </div>

        <div className="side-label">WORKSPACE</div>
        <div className="side-link active"><Activity size={17} /> Overview</div>
        <div className="side-link"><Globe size={17} /> Domain intelligence</div>
        <div className="side-link"><Network size={17} /> Network graph</div>
        <div className="side-link"><Shield size={17} /> Tracker signatures</div>

        <div className="side-bottom">
          <div className="system-status"><span /> SYSTEM ONLINE</div>
          <small>SHADOWMAP v1.0.0</small>
          <small>LOCAL SCAN ENGINE</small>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="breadcrumb">WORKSPACE <span>/</span> OVERVIEW</div>
          <div className="top-right"><span className="live-dot" /> LOCAL ENGINE</div>
        </header>

        <section className="hero">
          <div className="eyebrow"><span /> WEB INTELLIGENCE PLATFORM</div>
          <h1>See what happens<br /> <em>behind the website.</em></h1>
          <p>
            Discover the domains, services and third-party connections
            a website makes when you visit it.
          </p>

          <div className="scan-box">
            <Globe size={19} />
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && scan()}
              placeholder="Enter a website URL (e.g. example.com)"
            />
            <button onClick={scan} disabled={loading}>
              {loading ? <RefreshCw className="spin" size={16} /> : <Search size={16} />}
              {loading ? "SCANNING" : "ANALYZE"}
            </button>
          </div>
          {error && <div className="error-message">{error}</div>}
          <div className="scan-hint"><Shield size={13} /> Scans run locally on your machine.</div>
        </section>

        <section className="section-heading">
          <div>
            <div className="eyebrow">01 / OVERVIEW</div>
            <h2>Intelligence overview</h2>
          </div>
          <span className="result-label">{data ? "LIVE SCAN RESULTS" : "AWAITING SCAN"}</span>
        </section>

        <div className="metrics-grid">
          {metrics.map((metric, i) => {
            const Icon = metric.icon;
            return (
              <motion.div
                className="metric-card"
                key={metric.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
              >
                <div className="metric-top">
                  <span>{metric.label}</span>
                  <Icon size={17} />
                </div>
                <div className="metric-value">{metric.value}</div>
                <div className="metric-foot">
                  {data ? "Captured during scan" : "Waiting for scan"}
                </div>
              </motion.div>
            );
          })}
        </div>

        <section className="section-heading">
          <div>
            <div className="eyebrow">02 / NETWORK</div>
            <h2>Connection intelligence</h2>
          </div>
          <span className="result-label">BROWSER CAPTURE</span>
        </section>

        <div className="panel network-panel">
          <div className="panel-heading">
            <div><Network size={17} /> <strong>Network topology</strong></div>
            <span>{data?.domains?.length || 0} DOMAINS</span>
          </div>
          <div className="network-visual">
            {data?.domains?.length ? (
              <div className="domain-cloud">
                <div className="target-node">
                  <Globe size={22} />
                  <strong>{data.target_domain || data.url || "TARGET"}</strong>
                  <small>TARGET WEBSITE</small>
                </div>
                <div className="domain-list">
                  {data.domains.map((domain, i) => (
                    <div className="domain-node" key={domain.domain || domain.name || i}>
                      <span className="node-dot" />
                      <span>{domain.domain || domain.name || domain}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="empty-state">
                <Network size={30} />
                <strong>Network map will appear here</strong>
                <span>Run a scan to discover website connections.</span>
              </div>
            )}
          </div>
        </div>

        <div className="two-column">
          <section className="panel">
            <div className="panel-heading">
              <div><Globe size={17} /> <strong>Domain intelligence</strong></div>
              <span>{data?.domains?.length || 0} FOUND</span>
            </div>
            <div className="domain-table">
              {data?.domains?.length ? data.domains.map((domain, i) => (
                <div className="domain-row" key={domain.domain || i}>
                  <div>
                    <strong>{domain.domain || domain.name || domain}</strong>
                    <small>{domain.category || "Discovered domain"}</small>
                  </div>
                  <span>{domain.request_count ?? domain.requests ?? "—"} REQ</span>
                </div>
              )) : <div className="empty-small">No domain data yet.</div>}
            </div>
          </section>

          <section className="panel">
            <div className="panel-heading">
              <div><Shield size={17} /> <strong>Tracker signatures</strong></div>
              <span>{data?.trackers?.length || 0} MATCHES</span>
            </div>
            <div className="tracker-content">
              {data?.trackers?.length ? (
                Object.values(
                  data.trackers.reduce((groups, tracker) => {
                    const key = tracker.name || tracker.domain;
                    if (!groups[key]) {
                      groups[key] = { ...tracker, count: 0 };
                    }
                    groups[key].count++;
                    return groups;
                  }, {})
                ).map((tracker) => (
                  <div className="tracker-row" key={tracker.name || tracker.domain}>
                    <div>
                      <strong>{tracker.name || tracker.domain}</strong>
                      <div className="muted">
                        {tracker.category || "Identified service"}
                      </div>
                      <small>{tracker.domain}</small>
                    </div>
                    <span className="match-badge">
                      {tracker.count} {tracker.count === 1 ? "REQUEST" : "REQUESTS"}
                    </span>
                  </div>
                ))
              ) : (
                <div className="empty-small">
                  {data ? "No known signatures matched." : "Results appear after scanning."}
                </div>
              )}
              <p className="disclaimer">
                Signature matches are heuristic indicators, not proof of tracking.
              </p>
            </div>
          </section>
        </div>

        <section className="section-heading">
          <div>
            <div className="eyebrow">03 / ACTIVITY</div>
            <h2>Request explorer</h2>
          </div>
          <span className="result-label">{requests.length} REQUESTS</span>
        </section>

        <section className="panel request-panel">
          <div className="request-toolbar">
            <div className="tabs">
              {["ALL", "THIRD PARTY", "DOCUMENTS", "SCRIPTS", "IMAGES"].map((item) => (
                <button
                  key={item}
                  className={tab === item ? "tab active" : "tab"}
                  onClick={() => setTab(item)}
                >
                  {item}
                </button>
              ))}
            </div>
            <div className="request-search">
              <Search size={14} />
              <input
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                placeholder="Filter requests..."
              />
            </div>
          </div>

          <div className="request-header">
            <span>DOMAIN / URL</span>
            <span>METHOD</span>
            <span>TYPE</span>
            <span>STATUS</span>
          </div>

          {requests.length ? requests.map((request, i) => (
            <div className="request-row" key={request.url + i}>
              <div className="request-url">
                <strong>{request.domain || "Unknown domain"}</strong>
                <small>{request.url}</small>
              </div>
              <span>{request.method || "GET"}</span>
              <span>{request.resource_type || "—"}</span>
              <span>{request.status || "CAPTURED"}</span>
            </div>
          )) : (
            <div className="empty-state request-empty">
              <Terminal size={25} />
              <strong>{data ? "No matching requests" : "No captured requests yet"}</strong>
              <span>{data ? "Try changing your filter." : "Run a website scan to populate the explorer."}</span>
            </div>
          )}
        </section>

        <footer>
          <span>SHADOWMAP <i>·</i> WEB INTELLIGENCE</span>
          <span>LOCAL SCAN ENGINE <i>·</i> v1.0.0</span>
        </footer>
      </main>
    </div>
  );
}