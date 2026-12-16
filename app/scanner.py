
from urllib.parse import urlparse
from playwright.async_api import async_playwright

TRACKER_SIGNATURES = {
    "google-analytics.com": ("Google Analytics", "Analytics"),
    "googletagmanager.com": ("Google Tag Manager", "Tag Manager"),
    "doubleclick.net": ("Google DoubleClick", "Advertising"),
    "googleadservices.com": ("Google Ads", "Advertising"),
    "connect.facebook.net": ("Meta Pixel", "Advertising"),
    "facebook.com/tr": ("Meta Pixel", "Advertising"),
    "hotjar.com": ("Hotjar", "Behavior Analytics"),
    "clarity.ms": ("Microsoft Clarity", "Behavior Analytics"),
    "segment.io": ("Segment", "Customer Data Platform"),
    "segment.com": ("Segment", "Customer Data Platform"),
    "mixpanel.com": ("Mixpanel", "Product Analytics"),
    "amplitude.com": ("Amplitude", "Product Analytics"),
    "adservice.google.com": ("Google Ad Services", "Advertising"),
    "analytics.tiktok.com": ("TikTok Analytics", "Advertising"),
    "snap.licdn.com": ("LinkedIn Insight", "Advertising"),
    "scorecardresearch.com": ("Comscore", "Audience Measurement"),
    "quantserve.com": ("Quantcast", "Audience Measurement"),
    "ophan.theguardian.com": ("Ophan", "Analytics"),
    "sourcepoint.com": ("Sourcepoint", "Consent Management"),
    "privacy-mgmt.com": ("Sourcepoint", "Consent Management"),
    "onetrust.com": ("OneTrust", "Consent Management"),
    "cookielaw.org": ("OneTrust", "Consent Management"),
    "newrelic.com": ("New Relic", "Performance Monitoring"),
    "nr-data.net": ("New Relic", "Performance Monitoring"),
    "sentry.io": ("Sentry", "Error Monitoring"),
}

def identify_signature(url):
    candidate = url.lower()

    for pattern, (name, category) in TRACKER_SIGNATURES.items():
        if pattern in candidate:
            return {
                "name": name,
                "category": category,
                "signature": pattern,
                "confidence": "Pattern match"
            }

    return None


async def scan_website(url: str):
    if not url.startswith(("http://", "https://")):
        url = "https://" + url

    parsed = urlparse(url)

    if not parsed.hostname:
        raise ValueError("Invalid website URL")

    requests_data = []
    redirects = []
    page_errors = []

    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)

        context = await browser.new_context(
            ignore_https_errors=False,
            service_workers="block"
        )

        page = await context.new_page()

        def capture_request(req):
            try:
                frame_url = req.frame.url if req.frame else ""
            except Exception:
                frame_url = ""

            requests_data.append({
                "url": req.url,
                "method": req.method,
                "resource": req.resource_type,
                "domain": urlparse(req.url).hostname or "",
                "from": frame_url
            })

        page.on("request", capture_request)

        page.on(
            "response",
            lambda res: redirects.append({
                "url": res.url,
                "status": res.status
            }) if res.status in [301, 302, 303, 307, 308] else None
        )

        page.on("pageerror", lambda error: page_errors.append(str(error)))

        try:
            response = await page.goto(
                url,
                wait_until="domcontentloaded",
                timeout=25000
            )

            await page.wait_for_timeout(4000)

            final_url = page.url
            title = await page.title()

        except Exception as exc:
            final_url = page.url
            title = ""
            page_errors.append(str(exc))
            response = None

        await browser.close()

    requests_data = list({
        item["url"]: item for item in requests_data
    }.values())

    trackers = []

    for item in requests_data:
        match = identify_signature(item["url"])

        if match:
            trackers.append({
                **item,
                **match
            })

    domains = sorted({
        item["domain"] for item in requests_data
        if item["domain"]
    })

    first_party = parsed.hostname.lower()

    third_party = [
        domain for domain in domains
        if domain != first_party
    ]

    nodes = [{"id": first_party, "type": "target"}]

    nodes += [
        {"id": domain, "type": "third-party"}
        for domain in third_party
    ]

    edges = [
        {
            "source": first_party,
            "target": domain,
            "label": "connection"
        }
        for domain in third_party
    ]

    domain_intelligence = []

    for domain in domains:
        matching_requests = [
            item for item in requests_data
            if item["domain"] == domain
        ]

        signatures = [
            identify_signature(item["url"])
            for item in matching_requests
        ]

        signatures = [s for s in signatures if s]

        categories = sorted({
            signature["category"]
            for signature in signatures
        })

        domain_intelligence.append({
            "domain": domain,
            "request_count": len(matching_requests),
            "type": "Target" if domain == first_party else "External host",
            "categories": categories,
            "identified_services": sorted({
                signature["name"] for signature in signatures
            })
        })

    return {
        "target": url,
        "final_url": final_url,
        "title": title,
        "status": response.status if response else None,
        "total_requests": len(requests_data),
        "unique_domains": len(domains),
        "third_party_count": len(third_party),
        "tracker_count": len(trackers),
        "requests": requests_data,
        "trackers": trackers,
        "domains": domains,
        "domain_intelligence": domain_intelligence,
        "redirects": redirects,
        "errors": page_errors,
        "nodes": nodes,
        "edges": edges
    }
