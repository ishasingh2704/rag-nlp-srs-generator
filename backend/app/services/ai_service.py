import json
import os
import re
from app.prompts.srs_prompt import SRS_SYSTEM_PROMPT, build_user_prompt
from app.services.nlp_service import extract_entities, detect_project_type
from app.services.rag_service import rag_service

# Lazy-init Groq client to avoid import-time errors when key is missing
_groq_client = None


def _get_groq_client():
    global _groq_client
    if _groq_client is None:
        from groq import Groq
        api_key = os.getenv("GROQ_API_KEY", "")
        if not api_key or api_key == "your_groq_api_key_here":
            raise RuntimeError(
                "GROQ_API_KEY not configured. Get a free key from https://console.groq.com "
                "and set it in backend/.env"
            )
        _groq_client = Groq(api_key=api_key)
    return _groq_client


def calculate_quality_score(content: dict) -> int:
    score = 0
    if content.get("introduction", {}).get("purpose"):
        score += 10
    if content.get("introduction", {}).get("scope"):
        score += 10
    fr_count = len(content.get("functional_requirements", []))
    score += min(fr_count * 5, 40)
    nfr_count = len(content.get("non_functional_requirements", []))
    score += min(nfr_count * 4, 20)
    if content.get("overall_description", {}).get("constraints"):
        score += 10
    if content.get("external_interfaces"):
        score += 10
    return min(score, 100)


async def generate_srs(title: str, description: str) -> dict:
    entities = extract_entities(title, description)
    project_type = detect_project_type(title, description)
    context_examples = rag_service.retrieve_similar(
        f"{title} {description}", n_results=2
    )
    user_prompt = build_user_prompt(
        title=title,
        description=description,
        context_examples=context_examples,
        extracted_entities=entities,
    )

    client = _get_groq_client()
    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {"role": "system", "content": SRS_SYSTEM_PROMPT},
            {"role": "user", "content": user_prompt},
        ],
        temperature=0.3,
        max_tokens=4000,
    )

    raw_output = response.choices[0].message.content.strip()
    # Clean any markdown code fences
    raw_output = raw_output.replace("```json", "").replace("```", "").strip()
    # Try to extract JSON if there's surrounding text
    json_match = re.search(r'\{.*\}', raw_output, re.DOTALL)
    if json_match:
        raw_output = json_match.group()

    content = json.loads(raw_output)
    content["project_type"] = project_type
    quality_score = calculate_quality_score(content)

    return {
        "content": content,
        "quality_score": quality_score,
        "entities": entities,
    }
