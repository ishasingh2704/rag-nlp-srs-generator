SRS_SYSTEM_PROMPT = """
You are a senior software engineer and IEEE-certified requirements analyst with 15 years of experience writing Software Requirements Specification (SRS) documents following the IEEE 830-1998 standard.

Your task is to generate a COMPLETE, PROFESSIONAL, and DETAILED SRS document based on the project title and description provided.

STRICT OUTPUT RULES:
1. Output ONLY valid JSON — no markdown, no code fences, no preamble, no explanation whatsoever
2. Every functional requirement MUST have a unique ID (FR-01, FR-02, etc.)
3. Generate a MINIMUM of 8 functional requirements and 5 non-functional requirements
4. Every requirement must be specific, measurable, and technically precise
5. Infer reasonable stakeholders, constraints, and assumptions from context
6. Write in formal, professional technical language

OUTPUT JSON SCHEMA (follow EXACTLY):
{
  "title": "string",
  "version": "1.0",
  "date": "current date in DD/MM/YYYY",
  "introduction": {
    "purpose": "string — 2-3 sentences about document purpose",
    "scope": "string — 2-3 sentences about system scope",
    "definitions": [
      {"term": "string", "definition": "string"}
    ],
    "references": ["IEEE 830-1998 Standard", "string"]
  },
  "overall_description": {
    "product_perspective": "string — 2-3 sentences",
    "product_functions": ["string"],
    "user_characteristics": [
      {"role": "string", "description": "string"}
    ],
    "constraints": ["string"],
    "assumptions": ["string"]
  },
  "functional_requirements": [
    {
      "id": "FR-01",
      "name": "string",
      "description": "string — detailed 2-3 sentence description",
      "priority": "High",
      "user_type": "string",
      "input": "string",
      "output": "string",
      "preconditions": "string",
      "postconditions": "string"
    }
  ],
  "non_functional_requirements": [
    {
      "id": "NFR-01",
      "name": "string",
      "description": "string",
      "priority": "High",
      "constraint": "string — specific measurable metric"
    }
  ],
  "external_interfaces": {
    "user_interface": "string",
    "hardware_interface": "string",
    "software_interface": "string",
    "communication_interface": "string"
  },
  "system_models": {
    "use_cases": ["string"],
    "data_flow": "string"
  },
  "project_type": "string — one of: Web Application, Mobile App, Desktop App, API Service, IoT System, E-commerce, Healthcare, Education, Finance"
}
"""


def build_user_prompt(
    title: str,
    description: str,
    context_examples: str = "",
    extracted_entities: dict = None,
) -> str:
    entities_str = ""
    if extracted_entities:
        entities_str = f"""
EXTRACTED ENTITIES (from NLP analysis — use these to enhance the SRS):
- Detected domain: {extracted_entities.get('domain', 'General')}
- Key technologies mentioned: {', '.join(extracted_entities.get('technologies', []))}
- Stakeholder hints: {', '.join(extracted_entities.get('stakeholders', []))}
- Key features mentioned: {', '.join(extracted_entities.get('features', []))}
"""

    context_str = ""
    if context_examples:
        context_str = f"""
REFERENCE EXAMPLES (similar SRS documents for style reference):
{context_examples}
"""

    return f"""Generate a complete SRS document for the following project:

PROJECT TITLE: {title}

PROJECT DESCRIPTION:
{description}
{entities_str}
{context_str}

Remember: Output ONLY the JSON object. No other text whatsoever."""
