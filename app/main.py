
import asyncio
import ipaddress
import socket
from urllib.parse import urlparse
from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, HttpUrl
from app.scanner import scan_website

app = FastAPI(title="ShadowMap")

app.mount("/static", StaticFiles(directory="static"), name="static")


class ScanRequest(BaseModel):
    url: str


def validate_public_host(host):
    try:
        results = socket.getaddrinfo(host, None)
        for result in results:
            ip = ipaddress.ip_address(result[4][0])
            if not ip.is_global:
                raise ValueError("Private or non-public targets are not allowed")
    except socket.gaierror:
        raise ValueError("Could not resolve hostname")


@app.get("/")
async def home():
    return FileResponse("templates/index.html")


@app.post("/api/scan")
async def scan(request: ScanRequest):
    url = request.url.strip()

    if not url.startswith(("http://", "https://")):
        url = "https://" + url

    parsed = urlparse(url)

    if not parsed.hostname or parsed.scheme not in ("http", "https"):
        raise HTTPException(400, "Invalid URL")

    try:
        validate_public_host(parsed.hostname)
        result = await scan_website(url)
        return result
    except ValueError as exc:
        raise HTTPException(400, str(exc))
    except Exception as exc:
        raise HTTPException(500, f"Scan failed: {exc}")
