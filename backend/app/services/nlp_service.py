import spacy

try:
    nlp = spacy.load("en_core_web_sm")
except OSError:
    from spacy.cli import download
    download("en_core_web_sm")
    nlp = spacy.load("en_core_web_sm")


TECH_KEYWORDS = {
    "web": [
        "react", "angular", "vue", "html", "css", "javascript",
        "django", "flask", "fastapi", "node", "express",
    ],
    "mobile": [
        "android", "ios", "flutter", "react native", "swift", "kotlin", "mobile",
    ],
    "database": [
        "mysql", "postgresql", "mongodb", "redis", "sqlite", "firebase",
    ],
    "cloud": ["aws", "azure", "gcp", "docker", "kubernetes"],
    "ai_ml": [
        "machine learning", "deep learning", "nlp", "ai", "tensorflow", "pytorch",
    ],
}

DOMAIN_KEYWORDS = {
    "E-commerce": [
        "shop", "product", "cart", "payment", "order", "sell", "buy",
        "store", "inventory",
    ],
    "Healthcare": [
        "patient", "doctor", "medical", "hospital", "diagnosis",
        "health", "prescription",
    ],
    "Education": [
        "student", "teacher", "course", "exam", "grade", "learn",
        "university", "quiz",
    ],
    "Finance": [
        "bank", "payment", "transaction", "invoice", "budget",
        "accounting", "wallet",
    ],
    "Social Media": [
        "post", "follow", "like", "share", "profile", "feed",
        "comment", "friend",
    ],
    "IoT System": [
        "sensor", "device", "iot", "raspberry", "arduino",
        "embedded", "hardware",
    ],
}

STAKEHOLDER_ROLES = [
    "admin", "user", "manager", "student", "teacher",
    "customer", "employee", "doctor", "patient",
]


def extract_entities(title: str, description: str) -> dict:
    text = f"{title} {description}".lower()
    doc = nlp(f"{title} {description}")

    technologies = []
    for category, keywords in TECH_KEYWORDS.items():
        for kw in keywords:
            if kw in text:
                technologies.append(kw)

    domain = "Web Application"
    max_score = 0
    for dom, keywords in DOMAIN_KEYWORDS.items():
        score = sum(1 for kw in keywords if kw in text)
        if score > max_score:
            max_score = score
            domain = dom

    stakeholders = [role.title() for role in STAKEHOLDER_ROLES if role in text]
    features = [
        chunk.text
        for chunk in doc.noun_chunks
        if len(chunk.text.split()) <= 4
    ][:10]

    return {
        "domain": domain,
        "technologies": list(set(technologies))[:8],
        "stakeholders": list(set(stakeholders))[:5],
        "features": features,
    }


def detect_project_type(title: str, description: str) -> str:
    text = f"{title} {description}".lower()
    if any(w in text for w in ["mobile", "android", "ios", "app store"]):
        return "Mobile App"
    if any(w in text for w in ["api", "microservice", "rest", "endpoint"]):
        return "API Service"
    if any(w in text for w in ["iot", "sensor", "device", "embedded"]):
        return "IoT System"
    if any(w in text for w in ["desktop", "windows app", "electron"]):
        return "Desktop App"
    return "Web Application"
