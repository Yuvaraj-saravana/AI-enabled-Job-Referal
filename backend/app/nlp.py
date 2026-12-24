"""Local NLP utilities for referral note summarization and resume skill extraction."""

import re
from collections import Counter

STOPWORDS = {
    "a", "an", "the", "and", "or", "but", "if", "while", "with", "of", "at", "by",
    "for", "to", "from", "in", "on", "out", "over", "under", "into", "through",
    "is", "are", "was", "were", "be", "been", "being", "have", "has", "had", "do",
    "does", "did", "will", "would", "could", "should", "can", "may", "might",
    "this", "that", "these", "those", "it", "its", "he", "she", "they", "them",
    "their", "his", "her", "we", "our", "i", "my", "me", "you", "your", "as",
    "very", "really", "also", "just", "very", "who", "whom", "which", "what",
    "when", "where", "why", "how", "all", "any", "both", "each", "more", "most",
    "some", "such", "no", "not", "only", "same", "so", "than", "too", "up", "down",
}

SIGNAL_WORDS = {
    "recommend", "recommended", "strong", "expert", "expertise", "experienced",
    "led", "lead", "architected", "built", "designed", "delivered", "launched",
    "scaled", "improved", "optimized", "mentored", "managed", "production",
    "reliable", "ownership", "collaborative", "fast", "impact", "award",
    "senior", "principal", "years", "shipped", "reduced", "increased",
}

# Canonical skill name -> list of lowercase matching patterns
SKILL_TAXONOMY: dict[str, list[str]] = {
    "Python": ["python"],
    "JavaScript": ["javascript", "js"],
    "TypeScript": ["typescript", "ts"],
    "Java": ["java"],
    "C++": ["c++"],
    "C#": ["c#", "csharp"],
    "Go": ["golang", "go"],
    "Rust": ["rust"],
    "SQL": ["sql"],
    "HTML/CSS": ["html", "css", "html5", "css3"],
    "React": ["react", "react.js", "reactjs"],
    "Next.js": ["next.js", "nextjs"],
    "Vue.js": ["vue", "vue.js", "vuejs"],
    "Angular": ["angular"],
    "Tailwind CSS": ["tailwind", "tailwind css", "tailwindcss"],
    "Node.js": ["node.js", "nodejs", "node"],
    "Express.js": ["express", "express.js", "expressjs"],
    "FastAPI": ["fastapi"],
    "Django": ["django"],
    "Flask": ["flask"],
    "Spring Boot": ["spring boot", "spring"],
    "GraphQL": ["graphql"],
    "REST APIs": ["rest", "rest api", "rest apis", "restful"],
    "PostgreSQL": ["postgresql", "postgres"],
    "MySQL": ["mysql"],
    "MongoDB": ["mongodb", "mongo"],
    "Redis": ["redis"],
    "Elasticsearch": ["elasticsearch"],
    "Docker": ["docker"],
    "Kubernetes": ["kubernetes", "k8s"],
    "AWS": ["aws", "amazon web services"],
    "GCP": ["gcp", "google cloud", "google cloud platform"],
    "Azure": ["azure", "microsoft azure"],
    "Terraform": ["terraform"],
    "CI/CD": ["ci/cd", "cicd", "github actions", "jenkins", "gitlab ci"],
    "Git": ["git", "github", "gitlab"],
    "Linux": ["linux", "unix"],
    "Microservices": ["microservices", "microservice"],
    "System Design": ["system design", "distributed systems"],
    "Machine Learning": ["machine learning", "ml"],
    "Deep Learning": ["deep learning", "dl"],
    "NLP": ["nlp", "natural language processing"],
    "LLMs": ["llm", "llms", "large language models", "generative ai", "genai"],
    "PyTorch": ["pytorch"],
    "TensorFlow": ["tensorflow"],
    "Scikit-learn": ["scikit-learn", "sklearn"],
    "Pandas": ["pandas"],
    "NumPy": ["numpy"],
    "spaCy": ["spacy"],
    "NLTK": ["nltk"],
    "LangChain": ["langchain"],
    "RAG": ["rag", "retrieval-augmented generation"],
    "Data Engineering": ["data engineering", "etl", "airflow", "spark", "kafka"],
    "Testing / QA": ["pytest", "jest", "cypress", "playwright", "unit testing", "tdd"],
    "Agile / Scrum": ["agile", "scrum"],
    "Leadership": ["leadership", "mentoring", "team lead", "tech lead"],
}


def _split_sentences(text: str) -> list[str]:
    """Split free-form text into clean sentences."""
    cleaned = re.sub(r"\s+", " ", text.strip())
    if not cleaned:
        return []
    # Split on sentence-ending punctuation followed by whitespace and uppercase/digit
    parts = re.split(r"(?<=[.!?])\s+(?=[A-Z0-9])", cleaned)
    return [p.strip() for p in parts if p.strip()]


def _tokenize(text: str) -> list[str]:
    return re.findall(r"[a-zA-Z0-9+#.]+", text.lower())


def summarize_referral_note(note: str, max_sentences: int = 2) -> str:
    """
    Summarize a referral note into 1-2 high-signal sentences using
    extractive frequency + signal-word + position scoring.
    """
    sentences = _split_sentences(note)
    if not sentences:
        return ""
    if len(sentences) <= max_sentences:
        return " ".join(sentences)

    all_tokens = [
        tok for tok in _tokenize(note) if tok not in STOPWORDS and len(tok) > 2
    ]
    if not all_tokens:
        return " ".join(sentences[:max_sentences])

    freq = Counter(all_tokens)
    max_freq = max(freq.values()) or 1
    norm_freq = {word: count / max_freq for word, count in freq.items()}

    scored: list[tuple[int, float, str]] = []
    total = len(sentences)
    for idx, sent in enumerate(sentences):
        tokens = _tokenize(sent)
        content_tokens = [t for t in tokens if t not in STOPWORDS and len(t) > 2]
        if not content_tokens:
            scored.append((idx, 0.0, sent))
            continue

        tf_score = sum(norm_freq.get(t, 0.0) for t in content_tokens) / len(
            content_tokens
        )
        signal_hits = sum(1 for t in tokens if t in SIGNAL_WORDS)
        metric_bonus = 0.25 if re.search(r"\d+%|\d+\+?\s*years?", sent.lower()) else 0.0
        position_bonus = 0.2 if idx == 0 else (0.1 if idx == total - 1 else 0.0)

        score = tf_score + (0.18 * signal_hits) + metric_bonus + position_bonus
        scored.append((idx, score, sent))

    top = sorted(scored, key=lambda item: item[1], reverse=True)[:max_sentences]
    # Keep original narrative order
    top_ordered = sorted(top, key=lambda item: item[0])
    return " ".join(item[2] for item in top_ordered)


def _pattern_matches(text_lower: str, pattern: str) -> bool:
    """Match skill pattern with safe word/symbol boundaries."""
    escaped = re.escape(pattern)
    # Use non-alphanumeric boundaries so C++, C#, Node.js, Go, SQL match accurately
    regex = rf"(?<![a-z0-9]){escaped}(?![a-z0-9])"
    return re.search(regex, text_lower) is not None


def extract_skills(
    resume_text: str, required_skills: list[str] | None = None
) -> dict:
    """
    Extract canonical skills from resume text and compute match against
    a job's required skills.
    """
    text_lower = resume_text.lower()
    extracted: list[str] = []

    for canonical, patterns in SKILL_TAXONOMY.items():
        if any(_pattern_matches(text_lower, pat) for pat in patterns):
            extracted.append(canonical)

    # Also check any custom required skills not already in taxonomy
    req_list = [s.strip() for s in (required_skills or []) if s.strip()]
    extracted_lower = {s.lower() for s in extracted}

    for req in req_list:
        if req.lower() not in extracted_lower and _pattern_matches(
            text_lower, req.lower()
        ):
            extracted.append(req)
            extracted_lower.add(req.lower())

    matched: list[str] = []
    missing: list[str] = []
    for req in req_list:
        req_l = req.lower()
        # Match either exact canonical name or via taxonomy alias
        is_match = req_l in extracted_lower
        if not is_match:
            for canonical, patterns in SKILL_TAXONOMY.items():
                if req_l in patterns and canonical.lower() in extracted_lower:
                    is_match = True
                    break
        if is_match:
            matched.append(req)
        else:
            missing.append(req)

    match_score = round((len(matched) / len(req_list)) * 100) if req_list else 100

    return {
        "extracted_skills": extracted,
        "matched_skills": matched,
        "missing_skills": missing,
        "match_score": match_score,
    }
