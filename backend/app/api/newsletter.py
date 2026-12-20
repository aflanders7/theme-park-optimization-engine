import re
import logging
import requests
from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel, Field
from app.core.app import limiter, app
from app.config import get_settings
from slowapi.errors import RateLimitExceeded
from slowapi import _rate_limit_exceeded_handler

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/newsletter", tags=["newsletter"])
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

class NewsletterSubscription(BaseModel):
    email: str = Field(min_length=3, max_length=254)
    marketing_consent: bool

@router.post("/subscribe", status_code=202)
@limiter.limit("5/minute")
@limiter.limit("10/hour")
def subscribe(request: Request, payload: NewsletterSubscription):
    if not payload.marketing_consent:
        raise HTTPException(status_code=422, detail="Marketing email consent is required.")

    email = payload.email.strip()
    if not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", email):
        raise HTTPException(status_code=422, detail="Enter a valid email address.")

    settings = get_settings()
    api_key = settings.BREVO_API_KEY.strip()
    list_id = str(settings.BREVO_LIST_ID).strip()

    try:
        body = {"email": email, "updateEnabled": True, "listIds": [int(list_id)]}
    except ValueError as exc:
        logger.error("Newsletter signup is not configured; BREVO_LIST_ID must be an integer.")
        raise HTTPException(status_code=503, detail="Newsletter signup is not configured.") from exc

    try:
        response = requests.post(
            "https://api.brevo.com/v3/contacts",
            headers={"api-key": api_key, "accept": "application/json", "content-type": "application/json"},
            json=body,
            timeout=8,
        )
        logger.info("Brevo response status: %s", response.status_code)
    except requests.RequestException as exc:
        logger.exception("Could not reach Brevo while processing newsletter signup.")
        raise HTTPException(status_code=502, detail="Could not reach the newsletter service.") from exc

    if response.status_code not in (201, 204):
        logger.error("Brevo API request failed with HTTP status %s.", response.status_code)
        # Keep provider responses and credentials out of client-facing errors.
        raise HTTPException(status_code=502, detail="Could not complete newsletter signup. Please try again.")

    return {"message": "Subscription received."}
