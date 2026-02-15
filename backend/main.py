"""
LLM-Based Personalized Disease Risk Prediction API (MVP).
FastAPI backend with Claude AI for Type 2 Diabetes risk and explanation.
"""

import json
import os
from typing import Any

from dotenv import load_dotenv

load_dotenv()

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

# Lazy import to allow server to start without anthropic if only checking health
try:
    from anthropic import Anthropic
except ImportError:
    Anthropic = None

# ---------------------------------------------------------------------------
# Pydantic models
# ---------------------------------------------------------------------------


class DiabetesRiskRequest(BaseModel):
    """Input for Type 2 Diabetes risk prediction (multimodal: structured + notes)."""

    age: int = Field(..., ge=1, le=120, description="Patient age in years")
    bmi: float = Field(..., ge=10.0, le=80.0, description="Body Mass Index (kg/m²)")
    hba1c: float = Field(
        ...,
        ge=3.0,
        le=20.0,
        description="HbA1c percentage (e.g., 5.7 for 5.7%)",
    )
    clinical_notes: str = Field(
        default="",
        max_length=8000,
        description="Free-text clinical notes (symptoms, history, observations)",
    )


class DiabetesRiskResponse(BaseModel):
    """Output: risk score and personalized explanation."""

    risk_score: float = Field(..., ge=0, le=100, description="Type 2 Diabetes risk (0-100)")
    personalized_explanation: str = Field(
        ...,
        description="Patient-friendly, clinically grounded explanation",
    )


# ---------------------------------------------------------------------------
# Medical context for RAG (pre-defined guidelines per MVP)
# ---------------------------------------------------------------------------

MEDICAL_CONTEXT = """
## Type 2 Diabetes risk – reference context (for reasoning only)

- **HbA1c**: Normal <5.7%; prediabetes 5.7–6.4%; diabetes ≥6.5%. Higher values increase risk.
- **BMI**: Overweight 25–29.9; obese ≥30. Strong modifiable risk factor.
- **Age**: Risk increases with age; screening often recommended from 45, or earlier with risk factors.
- **Clinical notes**: Look for mentions of polyuria, polydipsia, fatigue, family history of diabetes, PCOS, gestational diabetes, hypertension, dyslipidemia, sedentary lifestyle, or high-carb diet. These can support or moderate the risk from numbers alone.
- **Explanation style**: Be patient-friendly (avoid jargon where possible) but clinically grounded. Reference specific values (e.g., "your HbA1c of 6.2%") and note whether structured data and notes agree or add nuance.
"""


def _build_cot_prompt(request: DiabetesRiskRequest) -> str:
    """Build a Chain-of-Thought prompt: tabular vs notes, medical context, then JSON output."""
    structured_summary = (
        f"Structured data: Age = {request.age} years, BMI = {request.bmi} kg/m², HbA1c = {request.hba1c}%."
    )
    notes_block = (
        request.clinical_notes.strip()
        if request.clinical_notes.strip()
        else "(No clinical notes provided.)"
    )

    return f"""You are a clinical decision-support assistant. Your task is to assess Type 2 Diabetes risk from the following patient information and produce a single JSON object.

{MEDICAL_CONTEXT}

---
Patient data (multimodal):

**Structured (tabular) data:**
{structured_summary}

**Clinical notes (unstructured):**
{notes_block}

---
Instructions:
1. Reason step-by-step: First analyze the structured data (age, BMI, HbA1c) in light of the guidelines above. Then consider the clinical notes and whether they reinforce, add nuance, or conflict with the numbers.
2. Synthesize a single risk assessment. Output a numeric risk_score between 0 and 100 (percentage) and a short, personalized_explanation that is patient-friendly but clinically grounded. Reference specific values (e.g., "your HbA1c of X%") and, if relevant, findings from the notes.
3. Respond with only a single JSON object, no other text before or after. Use this exact structure:
{{"risk_score": <number 0-100>, "personalized_explanation": "<your explanation string>"}}
"""


def _parse_claude_response(text: str) -> dict[str, Any]:
    """Extract JSON from Claude's response (allow markdown code block)."""
    text = text.strip()
    # Optional: strip markdown code block
    if "```json" in text:
        start = text.find("```json") + 7
        end = text.find("```", start)
        text = text[start:end].strip()
    elif "```" in text:
        start = text.find("```") + 3
        end = text.find("```", start)
        text = text[start:end].strip()
    # Find first { and last }
    first = text.find("{")
    last = text.rfind("}")
    if first == -1 or last == -1 or last <= first:
        raise ValueError("No JSON object found in model response")
    return json.loads(text[first : last + 1])


def predict_diabetes_risk_with_claude(request: DiabetesRiskRequest) -> DiabetesRiskResponse:
    """Call Claude with CoT prompt and return validated response."""
    if Anthropic is None:
        raise HTTPException(
            status_code=503,
            detail="Anthropic library not installed. Install with: pip install anthropic",
        )

    api_key = os.getenv("ANTHROPIC_API_KEY")
    if not api_key:
        raise HTTPException(
            status_code=503,
            detail="ANTHROPIC_API_KEY not set. Add it to your .env file.",
        )

    prompt = _build_cot_prompt(request)
    client = Anthropic(api_key=api_key)

    try:
        message = client.messages.create(
            model="claude-3-5-sonnet-20241022",
            max_tokens=1024,
            messages=[{"role": "user", "content": prompt}],
        )
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Claude API error: {str(e)}") from e

    content = message.content
    if not content or not hasattr(content[0], "text"):
        raise HTTPException(status_code=502, detail="Empty or invalid response from Claude")
    response_text = content[0].text

    try:
        parsed = _parse_claude_response(response_text)
    except (json.JSONDecodeError, ValueError) as e:
        raise HTTPException(
            status_code=502,
            detail=f"Could not parse Claude response as JSON: {e}",
        ) from e

    risk = parsed.get("risk_score")
    explanation = parsed.get("personalized_explanation")

    if risk is None or explanation is None:
        raise HTTPException(
            status_code=502,
            detail="Claude response missing 'risk_score' or 'personalized_explanation'",
        )

    try:
        risk_float = float(risk)
    except (TypeError, ValueError):
        risk_float = 0.0
    risk_float = max(0.0, min(100.0, risk_float))

    if not isinstance(explanation, str):
        explanation = str(explanation)

    return DiabetesRiskResponse(
        risk_score=round(risk_float, 1),
        personalized_explanation=explanation.strip(),
    )


# ---------------------------------------------------------------------------
# FastAPI app
# ---------------------------------------------------------------------------

app = FastAPI(
    title="Disease Risk Prediction API",
    description="MVP: Type 2 Diabetes risk prediction and explanation via Claude AI",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return {"status": "ok", "service": "disease-risk-api"}


@app.post("/predict_diabetes_risk", response_model=DiabetesRiskResponse)
def predict_diabetes_risk(request: DiabetesRiskRequest):
    """
    Predict Type 2 Diabetes risk from age, BMI, HbA1c, and clinical notes.
    Returns risk_score (0-100) and a personalized_explanation.
    """
    return predict_diabetes_risk_with_claude(request)
