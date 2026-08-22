"""Optional grounded Gemini generation for Qampus.

The mobile app never receives the provider credential. If Gemini is not
configured or cannot be reached, the API returns the deterministic answer
created from the local university data instead.
"""

from __future__ import annotations

from dataclasses import dataclass
import json
import os
import re

import httpx


@dataclass(frozen=True)
class AIResult:
    text: str
    provider: str
    grounded: bool


def _plain_text(value: str) -> str:
    text = re.sub(r"\*\*|__", "", value or "")
    return text.strip()


def _extract_gemini_text(payload: dict) -> str:
    candidates = payload.get("candidates") or []
    if not candidates:
        return ""

    parts = candidates[0].get("content", {}).get("parts", [])
    return "\n".join(
        str(part.get("text", "")).strip()
        for part in parts
        if part.get("text")
    ).strip()


async def generate_grounded_answer(
    query: str,
    local_answer: str,
    university_knowledge: dict,
) -> AIResult:
    """Improve a local answer with Gemini without making Gemini mandatory."""

    local_is_grounded = "couldn't find a matching answer" not in local_answer.lower()
    enabled = os.getenv("QAMPUS_ENABLE_GENERATIVE_AI", "true").lower() in {
        "1",
        "true",
        "yes",
    }
    api_key = os.getenv("GEMINI_API_KEY", "").strip()

    if not enabled or not api_key:
        return AIResult(
            text=_plain_text(local_answer),
            provider="local-knowledge",
            grounded=local_is_grounded,
        )

    model = os.getenv("GEMINI_MODEL", "gemini-2.5-flash").strip()
    timeout_seconds = float(os.getenv("QAMPUS_AI_TIMEOUT_SECONDS", "20"))
    knowledge_json = json.dumps(
        university_knowledge,
        ensure_ascii=False,
        separators=(",", ":"),
    )

    prompt = f"""
You are Qampus AI, an independent campus information assistant.

Answer the student's question using only the supplied university knowledge and
the local reference answer. Never invent fees, dates, availability, university
status, placement figures, or policies. If the information is missing, clearly
say that it is unavailable and recommend checking directly with the university.
Keep the response concise and readable on a phone. Use plain text and short
bullets; do not use markdown asterisks. Describe Qampus only as an independent
campus prototype.

STUDENT QUESTION:
{query}

LOCAL REFERENCE ANSWER:
{local_answer}

UNIVERSITY KNOWLEDGE:
{knowledge_json}
""".strip()

    endpoint = (
        "https://generativelanguage.googleapis.com/v1beta/models/"
        f"{model}:generateContent"
    )
    request_body = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "temperature": 0.2,
            "maxOutputTokens": 600,
        },
    }

    try:
        async with httpx.AsyncClient(timeout=timeout_seconds) as client:
            response = await client.post(
                endpoint,
                params={"key": api_key},
                json=request_body,
            )
            response.raise_for_status()

        generated_text = _plain_text(_extract_gemini_text(response.json()))
        if not generated_text:
            raise ValueError("Gemini returned an empty response")

        return AIResult(
            text=generated_text,
            provider="gemini",
            grounded=True,
        )
    except (httpx.HTTPError, ValueError, KeyError, TypeError):
        return AIResult(
            text=_plain_text(local_answer),
            provider="local-knowledge-fallback",
            grounded=local_is_grounded,
        )
