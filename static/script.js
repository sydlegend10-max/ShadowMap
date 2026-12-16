
let scanData = null;
let network = null;

const $ = id => document.getElementById(id);

async function startScan() {
    const url = $("urlInput").value.trim();

    if (!url) {
        alert("Enter a website URL first.");
        return;
    }

    $("results").classList.add("hidden");
    $("loading").classList.remove("hidden");
    $("scanBtn").disabled = true;
    $("scanBtn").textContent = "SCANNING...";

    try {
        const response = await fetch("/api/scan", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ url })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Scan failed");
        }

        scanData = data;
        renderResults(data);

    } catch (error) {
        alert(error.message);
    } finally {
        $("loading").classList.add("hidden");
        $("scanBtn").disabled = false;
        $("scanBtn").innerHTML = 'ANALYZE <span>↗</span>';
    }
}

function renderResults(data) {
    $("results").classList.remove("hidden");

    $("siteTitle").textContent = data.title || "Untitled website";
    $("siteUrl").textContent = data.final_url || data.target;

    animateNumber("totalRequests", data.total_requests);
    animateNumber("totalDomains", data.unique_domains);
    animateNumber("thirdParties", data.third_party_count);
    animateNumber("trackers", data.tracker_count);

    $("domainCount").textContent =
        `${data.nodes.length} NODES / ${data.edges.length} CONNECTIONS`;

    renderNetwork(data);
    renderDomains(data);
    renderTrackers(data);
    renderRequests(data.requests);
    renderErrors(data.errors);

    $("results").scrollIntoView({ behavior: "smooth", block: "start" });
}

function animateNumber(id, target) {
    const element = $(id);
    const start = performance.now();
    const duration = 700;

    function update(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);

        element.textContent = Math.round(target * eased);

        if (progress < 1) requestAnimationFrame(update);
    }

    requestAnimationFrame(update);
}

function renderNetwork(data) {
    if (typeof vis === "undefined") {
        $("network").textContent = "Network visualization library unavailable.";
        return;
    }

    const nodes = new vis.DataSet(
        data.nodes.map((node, index) => ({
            id: node.id,
            label: node.id,
            color: node.type === "target"
                ? {
                    background: "#123d4b",
                    border: "#39d9f2",
                    highlight: { background: "#1b6276", border: "#ffffff" }
                }
                : {
                    background: "#30264e",
                    border: "#a78bfa",
                    highlight: { background: "#514080", border: "#ffffff" }
                },
            font: { color: "#dbeafe", size: 11, face: "DM Mono" },
            shape: node.type === "target" ? "dot" : "dot",
            size: node.type === "target" ? 27 : 13,
            borderWidth: 2,
            title: node.id
        }))
    );

    const edges = new vis.DataSet(
        data.edges.map((edge, index) => ({
            id: index,
            from: edge.source,
            to: edge.target,
            color: { color: "#3c5872", highlight: "#39d9f2" },
            width: 1.2,
            smooth: { type: "continuous" }
        }))
    );

    const container = $("network");

    if (network) network.destroy();

    network = new vis.Network(
        container,
        { nodes, edges },
        {
            physics: {
                stabilization: { iterations: 100 },
                barnesHut: {
                    gravitationalConstant: -3500,
                    springLength: 145,
                    springConstant: 0.035
                }
            },
            interaction: {
                hover: true,
                tooltipDelay: 150,
                zoomView: true
            },
            nodes: { shadow: true },
            edges: { shadow: false }
        }
    );
}

function renderDomains(data) {
    const container = $("domainList");
    container.innerHTML = "";

    const domains = data.domains.filter(
        domain => domain !== new URL(data.target).hostname
    );

    if (!domains.length) {
        container.innerHTML = '<div class="data-item">No external domains detected.</div>';
        return;
    }

    domains.forEach(domain => {
        const count = data.requests.filter(
            request => request.domain === domain
        ).length;

        const item = document.createElement("div");
        item.className = "data-item";

        const name = document.createElement("span");
        name.textContent = domain;

        const countLabel = document.createElement("small");
        countLabel.textContent = `${count} REQUESTS`;

        item.append(name, countLabel);
        container.appendChild(item);
    });
}

function renderTrackers(data) {
    const container = $("trackerList");
    container.innerHTML = "";

    if (!data.trackers.length) {
        container.innerHTML = '<div class="data-item">No known tracker signatures detected.</div>';
        return;
    }

    const unique = [...new Set(
        data.trackers.map(item => item.domain)
    )];

    unique.forEach(domain => {
        const item = document.createElement("div");
        item.className = "data-item";

        const name = document.createElement("span");
        name.textContent = domain;

        const tag = document.createElement("small");
        tag.className = "tag";
        tag.textContent = "MATCH";

        item.append(name, tag);
        container.appendChild(item);
    });
}

function renderRequests(requests) {
    const container = $("requestRows");
    container.innerHTML = "";

    requests.forEach(request => {
        const row = document.createElement("tr");

        [
            request.domain,
            request.resource,
            request.method,
            request.url
        ].forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value || "—";
            row.appendChild(cell);
        });

        container.appendChild(row);
    });
}

function filterRequests() {
    if (!scanData) return;

    const query = $("requestSearch").value.toLowerCase();

    const filtered = scanData.requests.filter(request =>
        `${request.domain} ${request.resource} ${request.method} ${request.url}`
            .toLowerCase()
            .includes(query)
    );

    renderRequests(filtered);
}

function renderErrors(errors) {
    const panel = $("errorPanel");
    const list = $("errorList");

    list.innerHTML = "";

    if (!errors || !errors.length) {
        panel.classList.add("hidden");
        return;
    }

    panel.classList.remove("hidden");

    errors.slice(0, 10).forEach(error => {
        const item = document.createElement("div");
        item.textContent = "• " + error;
        list.appendChild(item);
    });
}

$("urlInput").addEventListener("keydown", event => {
    if (event.key === "Enter") startScan();
});
