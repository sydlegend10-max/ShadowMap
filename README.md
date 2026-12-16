<img width="2172" height="724" alt="Shadowmap Network Tech Banner" src="https://github.com/user-attachments/assets/553981d9-1077-40a8-9fb9-1aa892c02400" />

# ShadowMap PREVIEW
## Preview

### Network topology

Real browser-observed connections from a scan of The Guardian.

<img width="934" height="474" alt="Screenshot 2026-12-16 144400" src="https://github.com/user-attachments/assets/eb2c257c-e001-4ec9-b31c-e66a00908b09" />


*One website. Multiple external connections. Captured and visualized by ShadowMap.*

### What you're seeing

- **Target:** `www.theguardian.com`
- **External domains:** 5
- **Observed nodes:** 6
- **Observed connections:** 5
- **Tracker signature:** `ophan.theguardian.com`


### Every website has a shadow.

You visit a website. Your browser connects to more than just that website.

ShadowMap helps you see what's happening behind the scenes.

It's a local web intelligence tool that opens a website in Chromium, captures its network activity, discovers external domains, identifies known third-party services and maps the connections it observes.

No fake hacker animations. No made-up network activity. Just browser-observed data.

## What it does

- **Network capture** — Records requests made while a website loads.
- **Domain discovery** — Finds the different hosts contacted by a page.
- **Third-party detection** — Highlights connections to external domains.
- **Tracker signatures** — Checks observed URLs against known analytics, advertising and monitoring service patterns.
- **Network topology** — Visualizes the observed connections.
- **Request explorer** — Browse captured URLs, methods and resource types.
- **Redirect and error notes** — Displays relevant scan observations.

## Built with

- Python
- FastAPI
- Playwright
- Chromium
- HTML, CSS and JavaScript
- vis-network

## Getting started

### Requirements

- Windows
- Python 3.10+
- Internet connection for installing dependencies and scanning public websites

### Installation

Clone the repository:

```bash
git clone https://github.com/sydlegend10-max/ShadowMap.git
cd ShadowMap
```

Create a virtual environment:

```bash
python -m venv venv
```

Install dependencies:

```bash
venv\Scripts\activate
pip install -r requirements.txt
```

Install Chromium:

```bash
playwright install chromium
```

### Run ShadowMap

Double-click:

```text
start.bat
```

Or launch manually:

```bash
uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Open:

```text
http://127.0.0.1:8000
```

Enter a public website URL and click **ANALYZE**.

## A note about detection

Tracker identification uses URL pattern matching against known service signatures. A match is an indicator, not proof that a service collected personal data or tracked a particular visitor.

Results represent activity observed during the browser scan, not every possible connection a website could make.

## Security and scope

ShadowMap is designed for local analysis of public websites.

Keep the application bound to localhost. Do not expose the scanner as a public service without implementing stronger protections against server-side request forgery and unsafe redirects or subresource requests.

## Project

Built as an independent web intelligence and transparency project.

**Author:** [sydlegend10-max](https://github.com/sydlegend10-max)

**Repository:** https://github.com/sydlegend10-max/ShadowMap

---

*Look beyond the page. See the connections.*
