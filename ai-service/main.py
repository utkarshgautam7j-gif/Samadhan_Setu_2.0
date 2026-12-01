"""SamadhanSetu AI service: categorization, duplicate detection and university matching.
Pure-Python (keyword scoring + cosine similarity) so it runs anywhere; swap for ML models later."""
import math
import re
from collections import Counter

from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI(title="SamadhanSetu AI Service")

CATEGORIES = {
    "Water Management": "water drinking contaminated pump tap river well pipeline borewell sewage yellow smell tanker",
    "Sanitation": "garbage waste trash dustbin sanitation toilet drain cleaning dirty sweeping dump",
    "Infrastructure": "road streetlight light lights electricity power bridge pothole building transport lamp",
    "Agriculture": "crop farm farmer irrigation soil seed fertilizer yield harvest farming",
    "Healthcare": "hospital doctor medicine clinic disease fever health patients ambulance nurse",
    "Education": "school teacher student education classroom books literacy college",
}
DEPARTMENTS = {
    "Water Management": ("Environmental Engineering", 95), "Sanitation": ("Civil Engineering", 90),
    "Infrastructure": ("Electrical Engineering", 88), "Agriculture": ("Agricultural Engineering", 94),
    "Healthcare": ("Biomedical Engineering", 90), "Education": ("Computer Science", 85),
}
URGENT = {"sick", "illness", "disease", "dangerous", "unsafe", "urgent", "death", "died", "contaminated", "emergency", "weeks", "months", "accident"}
STOP = {"the", "a", "an", "is", "are", "in", "on", "of", "and", "to", "for", "has", "have", "been", "not", "no", "near", "our", "we", "with", "at", "from"}


def stem(t: str) -> str:
    return t[:-1] if len(t) > 4 and t.endswith("s") and not t.endswith("ss") else t


def tokens(text: str):
    return [stem(t) for t in re.findall(r"[a-z]+", text.lower()) if t not in STOP]


def cosine(a: Counter, b: Counter) -> float:
    dot = sum(a[k] * b[k] for k in a)
    na, nb = math.sqrt(sum(v * v for v in a.values())), math.sqrt(sum(v * v for v in b.values()))
    return dot / (na * nb) if na and nb else 0.0


class Text(BaseModel):
    text: str


class Existing(BaseModel):
    id: int
    text: str


class DupReq(BaseModel):
    text: str
    existing: list[Existing] = []


class MatchReq(BaseModel):
    category: str


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/categorize")
def categorize(r: Text):
    toks = set(tokens(r.text))
    scores = {c: len(toks & {stem(k) for k in kw.split()}) for c, kw in CATEGORIES.items()}
    best = max(scores, key=scores.get)
    category = best if scores[best] > 0 else "General"
    hits = len(toks & URGENT)
    priority = "High" if hits >= 1 else "Medium"
    return {"category": category, "priority": priority, "keywords": sorted(toks & {stem(k) for k in CATEGORIES.get(category, "").split()})}


@app.post("/duplicates")
def duplicates(r: DupReq):
    me = Counter(tokens(r.text))
    best = max(((cosine(me, Counter(tokens(e.text))), e.id) for e in r.existing), default=(0, None))
    if best[1] is not None and best[0] >= 0.5:
        return {"match": {"id": best[1], "similarity": round(best[0] * 100)}}
    return {"match": None}


@app.post("/match")
def match(r: MatchReq):
    dept, score = DEPARTMENTS.get(r.category, ("Computer Science", 60))
    return {"department": dept, "score": score}
