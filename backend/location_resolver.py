from __future__ import annotations

import math
import re
from dataclasses import dataclass
from typing import Callable


@dataclass(frozen=True)
class LocationCandidate:
    name: str
    query: str
    address: str
    kind: str


PROPER_WORD = r"[A-ZÀ-ÖØ-Ý](?:[A-Za-zÀ-ÖØ-öø-ÿ'’.-]+)?"
NUMBER_WORD = r"\d+[A-Za-z]?"
NAME_WORD = rf"(?:{PROPER_WORD}|{NUMBER_WORD})"
SPACED_CONNECTORS = (
    r"(?:di|del|dello|della|delle|dei|degli|da|dal|dalla|de|"
    r"san|santa|santi|monte|porta|regina|papa|padre|don|"
    r"la|lo|le|il|i|gli)"
)
APOSTROPHE_CONNECTORS = r"(?:dell['’]|dall['’]|sant['’]|all['’]|d['’]|l['’]|un['’])"
NAME_TOKEN = rf"(?:{APOSTROPHE_CONNECTORS})?{NAME_WORD}"
NAME_BODY = rf"{NAME_TOKEN}(?:\s+(?:{SPACED_CONNECTORS}\s+)?{NAME_TOKEN}){{0,5}}"
STREET_NAME = rf"(?:(?:{SPACED_CONNECTORS})\s+)?{NAME_BODY}"
PLACE_END = (
    r"(?=\s*[,.;:!?)\]\"»”’]|\s+(?i:"
    r"all'altezza|all'angolo|nei pressi|nelle vicinanze|davanti|di fronte|"
    r"angolo|incrocio|vicino|presso|"
    r"nel|nella|nello|nei|nelle|negli|sul|sulla|sullo|sui|sulle|sugli|"
    r"tra|fra|dove|quando|che|con|per|senza|"
    r"da|dal|dalla|dallo|dai|dalle|dagli|dei|del|della|dello|delle|degli|di|"
    r"in|su|verso|fino|entro|durante|mentre|dopo|prima|"
    r"altezza|civico|numero|km|chilometro|chilometri|"
    r"a|ad|al|allo|alla|ai|alle|agli|"
    r"e|ed|o|od|ma|se|non"
    r")\b|\s*$)"
)

BLOCKED_PLACE_NAMES = {
    "italia", "europa", "lombardia", "lazio", "campania", "veneto",
    "emilia-romagna", "emilia romagna", "toscana", "piemonte", "sicilia",
    "sardegna", "puglia", "calabria", "liguria", "marche", "abruzzo",
    "molise", "umbria", "basilicata", "trentino", "alto adige",
    "friuli", "friuli venezia giulia", "valle d'aosta",
    "comune", "regione", "provincia", "stato", "governo", "ministero",
    "lunedi", "lunedì", "martedi", "martedì", "mercoledi", "mercoledì",
    "giovedi", "giovedì", "venerdi", "venerdì", "sabato", "domenica",
    "gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio",
    "agosto", "settembre", "ottobre", "novembre", "dicembre",
    "oggi", "ieri", "domani", "mattina", "pomeriggio", "sera", "serata",
    "notte", "notte fonda", "centro", "centro storico", "periferia",
    "fonte", "sentinel", "cronaca", "attualita", "attualità",
}

ROAD_TYPES = (
    r"strada\s+provinciale|strada\s+regionale|strada\s+statale|"
    r"autostrada|tangenziale|raccordo|"
    r"provinciale|regionale|statale|"
    r"sp|s\.p\.|sr|s\.r\.|ss|s\.s\."
)
STREET_TYPES = (
    r"via|viale|v\.le\.?|piazza|p\.zza\.?|piazzale|p\.le\.?|"
    r"largo|l\.go\.?|corso|c\.so\.?|vicolo|v\.lo\.?|lungomare|"
    r"strada|contrada|rotonda|circonvallazione|tangenziale|autostrada|"
    r"salita|calata|molo|riva|banchina|stradone|alzaia"
)
LOCALITY_TYPES = (
    r"località|localita|frazione|borgata|borgo|quartiere|zona|rione"
)
LANDMARK_TYPES = (
    r"centro\s+commerciale|centro\s+sportivo|stazione|aeroporto|porto|"
    r"casello|svincolo|ospedale|parco|stadio|palasport|ponte|galleria|"
    r"tunnel|fiume|torrente"
)
NAMED_PLACE_PREFIXES = (
    r"nei pressi di|nelle vicinanze di|all'altezza di|davanti a|"
    r"di fronte a|vicino a|presso|nei pressi|a|ad|in"
)


def _clean(value: str) -> str:
    return re.sub(r"\s+", " ", value or "").strip(" .,:;–—-")


def _append_unique(
    candidates: list[LocationCandidate],
    seen: set[str],
    name: str,
    municipality: str,
    kind: str,
    address_prefix: str = "",
) -> None:
    cleaned = _clean(name)
    key = cleaned.casefold()
    if len(cleaned) < 3 or key == municipality.casefold() or key in seen:
        return
    if key in BLOCKED_PLACE_NAMES:
        return
    seen.add(key)
    address = ", ".join(part for part in (address_prefix, cleaned, municipality) if part)
    candidates.append(LocationCandidate(
        name=cleaned,
        query=f"{cleaned}, {municipality}",
        address=address,
        kind=kind,
    ))


def extract_location_candidates(
    title: str,
    description: str,
    municipality: str,
) -> list[LocationCandidate]:
    """Extract precise places from article prose, prioritizing explicit cues."""
    text = f"{description or ''}. {title or ''}"
    candidates: list[LocationCandidate] = []
    seen: set[str] = set()

    route_pattern = re.compile(
        rf"\b(?P<road>(?i:{ROAD_TYPES}))"
        rf"\s*(?P<number>\d+[a-zA-Z]?)\s+(?P<from>{NAME_BODY})"
        rf"\s*[-–—]\s*(?P<to>{NAME_BODY}){PLACE_END}"
    )
    for match in route_pattern.finditer(text):
        road = _road_label(match.group("road"), match.group("number"))
        _append_unique(candidates, seen, match.group("to"), municipality, "road-endpoint", road)
        _append_unique(candidates, seen, match.group("from"), municipality, "road-endpoint", road)

    road_only_pattern = re.compile(
        rf"\b(?P<road>(?i:{ROAD_TYPES}))"
        rf"\s*(?P<number>(?:[A-Za-z]{{0,2}}\s*)?\d+[a-zA-Z]?)\b"
    )
    for match in road_only_pattern.finditer(text):
        road = _road_label(match.group("road"), match.group("number"))
        _append_unique(candidates, seen, road, municipality, "road")

    motorway_pattern = re.compile(r"\b(?P<code>A\s?\d{1,2}[a-zA-Z]?)\b")
    for match in motorway_pattern.finditer(text):
        code = re.sub(r"\s+", "", match.group("code")).upper()
        _append_unique(candidates, seen, code, municipality, "road")

    locality_pattern = re.compile(
        rf"\b(?i:{LOCALITY_TYPES})\s+"
        rf"(?:(?i:di|del|della|dello|dei|degli)\s+)?"
        rf"(?P<name>{NAME_BODY}){PLACE_END}"
    )
    for match in locality_pattern.finditer(text):
        _append_unique(candidates, seen, match.group("name"), municipality, "locality")

    street_pattern = re.compile(
        rf"\b(?P<street>(?i:{STREET_TYPES}))\.?\s+"
        rf"(?P<name>{STREET_NAME}){PLACE_END}"
    )
    for match in street_pattern.finditer(text):
        street_type = _street_label(match.group("street"))
        street = f"{street_type} {match.group('name')}"
        _append_unique(candidates, seen, street, municipality, "street")

    landmark_pattern = re.compile(
        rf"\b(?P<kind>(?i:{LANDMARK_TYPES}))\s+"
        rf"(?:(?i:di|del|della|dello|dei|degli)\s+)?"
        rf"(?P<name>{NAME_BODY}){PLACE_END}"
    )
    for match in landmark_pattern.finditer(text):
        landmark = f"{match.group('kind')} {match.group('name')}"
        _append_unique(candidates, seen, landmark, municipality, "landmark")

    named_place_pattern = re.compile(
        rf"(?<![\w'])(?i:{NAMED_PLACE_PREFIXES})\s+"
        rf"(?P<name>{NAME_BODY}){PLACE_END}"
    )
    for match in named_place_pattern.finditer(text):
        _append_unique(candidates, seen, match.group("name"), municipality, "named-place")

    return candidates


def _street_label(street_type: str) -> str:
    cleaned = re.sub(r"\s+", " ", street_type or "").strip().rstrip(".").casefold()
    abbreviations = {
        "v.le": "viale",
        "vle": "viale",
        "p.zza": "piazza",
        "pzza": "piazza",
        "p.le": "piazzale",
        "l.go": "largo",
        "lgo": "largo",
        "c.so": "corso",
        "v.lo": "vicolo",
        "vlo": "vicolo",
    }
    return abbreviations.get(cleaned, cleaned)


def _road_label(road: str, number: str) -> str:
    cleaned_road = re.sub(r"\s+", " ", road or "").strip().replace(".", "").upper()
    cleaned_number = re.sub(r"\s+", " ", number or "").strip().upper()
    abbreviations = {
        "STRADA PROVINCIALE": "SP",
        "PROVINCIALE": "SP",
        "STRADA REGIONALE": "SR",
        "REGIONALE": "SR",
        "STRADA STATALE": "SS",
        "STATALE": "SS",
    }
    cleaned_road = abbreviations.get(cleaned_road, cleaned_road)
    return f"{cleaned_road} {cleaned_number}".strip()


def distance_km(first: tuple[float, float], second: tuple[float, float]) -> float:
    lat1, lon1 = first
    lat2, lon2 = second
    radius = 6371.0
    d_lat = math.radians(lat2 - lat1)
    d_lon = math.radians(lon2 - lon1)
    value = (
        math.sin(d_lat / 2) ** 2
        + math.cos(math.radians(lat1))
        * math.cos(math.radians(lat2))
        * math.sin(d_lon / 2) ** 2
    )
    return radius * 2 * math.atan2(math.sqrt(value), math.sqrt(1 - value))


def resolve_text_location(
    title: str,
    description: str,
    municipality: str,
    municipality_center: tuple[float, float] | None,
    geocode: Callable[[str], tuple[float, float] | None],
    max_distance_km: float = 25.0,
    max_attempts: int = 8,
) -> tuple[float, float, str, LocationCandidate] | None:
    for candidate in extract_location_candidates(title, description, municipality)[:max_attempts]:
        coordinates = geocode(candidate.query)
        if coordinates is None:
            continue
        if municipality_center and distance_km(municipality_center, coordinates) > max_distance_km:
            continue
        return coordinates[0], coordinates[1], candidate.address, candidate
    return None
