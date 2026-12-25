#!/usr/bin/env python3
"""Download AEMET RSS/CAP messages and publish a compact JSON snapshot."""
import datetime as dt
import json
import re
import sys
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path

FEED_URL = "https://www.aemet.es/documentos_d/eltiempo/prediccion/avisos/rss/CAP_AFAE_wah_RSS.xml"
ZONES = {
    "692501": ("Valle de Arán", ["valle de arán", "valle de aran"]),
    "722801": ("Sierra de Madrid", ["sierra de madrid"]),
    "633301": ("Litoral occidental asturiano", ["litoral occidental asturiano"]),
}
OUT = Path("data/alerts.json")
NS = {"cap": "urn:oasis:names:tc:emergency:cap:1.2"}

def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": "MeteoStation/0.6.0 (personal weather dashboard)"})
    with urllib.request.urlopen(req, timeout=25) as response:
        return response.read()

def text(node, path, default=""):
    found = node.find(path, NS)
    return (found.text or "").strip() if found is not None else default

def parse_time(value):
    if not value:
        return None
    try:
        return dt.datetime.fromisoformat(value.replace("Z", "+00:00"))
    except ValueError:
        return None

def zone_for(area):
    normalized = (area or "").lower()
    for code, (name, aliases) in ZONES.items():
        if any(alias in normalized for alias in aliases):
            return code, name
    return None, None

def severity_level(severity):
    return {"Extreme": "Rojo", "Severe": "Naranja", "Moderate": "Amarillo", "Minor": "Verde"}.get(severity, "Aviso")

def parse_cap(data):
    root = ET.fromstring(data)
    identifier = text(root, "cap:identifier")
    sent = text(root, "cap:sent")
    output = []
    now = dt.datetime.now(dt.timezone.utc)
    for info in root.findall("cap:info", NS):
        event = text(info, "cap:event", "Fenómeno meteorológico")
        severity = text(info, "cap:severity", "Unknown")
        description = text(info, "cap:description")
        instruction = text(info, "cap:instruction")
        onset = text(info, "cap:onset")
        expires = text(info, "cap:expires")
        onset_dt, expires_dt = parse_time(onset), parse_time(expires)
        # Keep currently valid and imminent alerts; discard expired messages.
        if expires_dt and expires_dt <= now:
            continue
        if onset_dt and onset_dt > now + dt.timedelta(days=3):
            continue
        for area_node in info.findall("cap:area", NS):
            area = text(area_node, "cap:areaDesc", "")
            code, zone_name = zone_for(area)
            if not code:
                continue
            output.append({
                "id": identifier,
                "zone_code": code,
                "zone": zone_name,
                "area": area,
                "event": event,
                "severity": severity,
                "level": severity_level(severity),
                "description": description[:900],
                "instruction": instruction[:500],
                "onset": onset,
                "expires": expires,
                "sent": sent,
            })
    return output

def main():
    feed = ET.fromstring(fetch(FEED_URL))
    links = []
    # RSS 2.0 and Atom link support.
    for item in feed.findall(".//item"):
        link = item.findtext("link")
        if link:
            links.append(link.strip())
    for entry in feed.findall(".//{http://www.w3.org/2005/Atom}entry"):
        link_node = entry.find("{http://www.w3.org/2005/Atom}link")
        if link_node is not None and link_node.get("href"):
            links.append(link_node.get("href"))
    if not links:
        raise RuntimeError("AEMET RSS response contains no CAP links")
    alerts, errors = [], []
    # First item is often the full active-state CAP file; other entries can
    # contain individual messages. De-duplicate by CAP identifier + zone + event.
    for link in links[:100]:
        try:
            alerts.extend(parse_cap(fetch(link)))
        except Exception as exc:
            errors.append(str(exc))
    unique = {}
    for alert in alerts:
        key = (alert["id"], alert["zone_code"], alert["event"], alert["area"])
        unique[key] = alert
    result = {
        "status": "ok",
        "source": "AEMET RSS/CAP",
        "source_url": FEED_URL,
        "generated_at": dt.datetime.now(dt.timezone.utc).isoformat(),
        "alerts": sorted(unique.values(), key=lambda x: (x["zone_code"], x["onset"] or "")),
        "partial_errors": errors[:5],
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("Published %d alert(s); %d CAP fetch error(s)." % (len(result["alerts"]), len(errors)))

if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        # Never overwrite the last known good data with an empty/no-alert state.
        print("AEMET update failed: %s" % exc, file=sys.stderr)
        raise
