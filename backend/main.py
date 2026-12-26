import asyncio
import datetime
import os
import re
import threading
import uuid
from contextlib import asynccontextmanager, suppress
from typing import List, Optional

from fastapi import FastAPI, Depends, Header, HTTPException, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from sqlalchemy.orm import Session, selectinload

from . import models, schemas
from .database import ensure_schema_compatibility, get_db
from .moderation import moderate_user_report, ModerationAction, evaluate_report_for_moderation
from .incident_enrichment import synchronize_location_note
from .retention import MAX_NEWS_AGE, utc_now
from sqlalchemy import or_, text

AUTO_REFRESH_MINUTES = max(5, int(os.getenv("SENTINEL_AUTO_REFRESH_MINUTES", "15")))
AUTO_REFRESH_ENABLED = os.getenv("SENTINEL_AUTO_REFRESH_ENABLED", "true").strip().lower() in {
    "1", "true", "yes", "on"
}
_refresh_lock = threading.Lock()
_refresh_state = {
    "running": False,
    "last_started_at": None,
    "last_finished_at": None,
    "last_error": None,
    "last_result": None,
}

ADMIN_SECRET_KEY = os.getenv("ADMIN_SECRET_KEY")
ip_rate_limits: dict[str, list[float]] = {}


def check_rate_limit(request: Request) -> None:
    client_ip = request.client.host if request.client else "127.0.0.1"
    now = datetime.datetime.now(datetime.timezone.utc).timestamp()
    timestamps = [timestamp for timestamp in ip_rate_limits.get(client_ip, []) if now - timestamp < 60]
    if len(timestamps) >= 5:
        raise HTTPException(
            status_code=429,
            detail="Troppe segnalazioni inviate in poco tempo. Riprova tra 1 minuto.",
        )
    timestamps.append(now)
    ip_rate_limits[client_ip] = timestamps


def verify_admin_key(x_admin_key: Optional[str] = Header(None, alias="X-Admin-Key")) -> None:
    if not ADMIN_SECRET_KEY:
        raise HTTPException(status_code=503, detail="ADMIN_SECRET_KEY non configurata.")
    if not x_admin_key:
        raise HTTPException(status_code=401, detail="Header X-Admin-Key mancante.")
    if x_admin_key != ADMIN_SECRET_KEY:
        raise HTTPException(status_code=403, detail="Chiave Admin non valida.")


def run_incident_refresh() -> dict:
    if not _refresh_lock.acquire(blocking=False):
        return {"status": "already_running", **_refresh_state}

    _refresh_state.update(
        running=True,
        last_started_at=datetime.datetime.now(datetime.timezone.utc).isoformat(),
        last_error=None,
    )
    try:
        from .fetch_live_incidents import main as fetch_live_incidents

        result = fetch_live_incidents()
        _refresh_state["last_result"] = result
        return {"status": "completed", **result}
    except Exception as exc:
        _refresh_state["last_error"] = str(exc)
        raise
    finally:
        _refresh_state.update(
            running=False,
            last_finished_at=datetime.datetime.now(datetime.timezone.utc).isoformat(),
        )
        _refresh_lock.release()


async def automatic_incident_refresh() -> None:
    await asyncio.sleep(2)
    while True:
        try:
            await asyncio.to_thread(run_incident_refresh)
        except Exception as exc:
            print(f"Aggiornamento automatico notizie fallito: {exc}")
        await asyncio.sleep(AUTO_REFRESH_MINUTES * 60)


def cleanup_expired_news_on_startup() -> int:
    from .database import SessionLocal

    db = SessionLocal()
    try:
        cutoff = utc_now() - MAX_NEWS_AGE
        expired = (
            db.query(models.Incident)
            .filter(
                models.Incident.source.isnot(None),
                models.Incident.source != "user",
                or_(
                    models.Incident.created_date < cutoff,
                    models.Incident.created_date.is_(None),
                ),
            )
            .all()
        )
        for incident in expired:
            db.delete(incident)
        db.commit()
        return len(expired)
    finally:
        db.close()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    ensure_schema_compatibility()
    try:
        removed_expired = cleanup_expired_news_on_startup()
        if removed_expired:
            print(f"Notizie oltre {MAX_NEWS_AGE.days} giorni rimosse all'avvio: {removed_expired}")
    except Exception as exc:
        print(f"Pulizia eventi scaduti all'avvio non riuscita: {exc}")
    refresh_task = asyncio.create_task(automatic_incident_refresh()) if AUTO_REFRESH_ENABLED else None
    try:
        yield
    finally:
        if refresh_task is not None:
            refresh_task.cancel()
            with suppress(asyncio.CancelledError):
                await refresh_task


allowed_origins_raw = os.getenv("ALLOWED_ORIGINS", "*").strip()
allowed_origins = (
    ["*"]
    if allowed_origins_raw == "*"
    else [origin.strip() for origin in allowed_origins_raw.split(",") if origin.strip()]
)

app = FastAPI(title="Sentinel API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=allowed_origins != ["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)
app.add_middleware(GZipMiddleware, minimum_size=1000)


@app.get("/api/health")
def health_check(db: Session = Depends(get_db)):
    db_status = "connected"
    total_incidents = 0
    try:
        total_incidents = db.query(models.Incident).count()
    except Exception as exc:
        db_status = f"error: {exc}"

    return {
        "status": "ok",
        "app": "Sentinel API",
        "version": "1.0.0-mvp",
        "mode": os.getenv("SENTINEL_MODE", "pilot"),
        "database": db_status,
        "total_incidents": total_incidents,
        "auto_refresh": AUTO_REFRESH_ENABLED,
        "last_refresh": _refresh_state.get("last_finished_at"),
    }



def incident_in_allowed_area(incident: models.Incident) -> bool:
    # Always allow user-submitted community reports regardless of region
    if incident.reported_by_id or incident.source in ["Utente Sentinel", "user", "community", "Utente"] or getattr(incident, "source_trust", "") == "user_reported":
        return True
    try:
        from .fetch_live_incidents import is_allowed_area

        return is_allowed_area(incident.city or "", float(incident.latitude), float(incident.longitude))
    except Exception:
        return False


def attach_incident_metadata(incident: models.Incident) -> models.Incident:
    incident.media_urls = [media.url for media in incident.media]
    if not incident.source_url:
        incident.source_url = next(
            (
                media.url
                for media in incident.media
                if media.url and re.match(r"^https?://", media.url)
            ),
            None,
        )
    if not incident.location_precision or incident.location_precision == "unknown":
        has_precise_address = bool(
            incident.address
            and incident.city
            and incident.address.strip().casefold() != incident.city.strip().casefold()
        )
        incident.location_precision = "precise" if has_precise_address else "municipality"
    incident.description = synchronize_location_note(
        incident.description,
        incident.city or "",
        incident.address or "",
    )
    match = re.search(
        r"\bFonte:\s*(.+?)\.\s+Localizzazione:",
        incident.description or "",
        flags=re.I,
    )
    incident.source_label = match.group(1).strip() if match else incident.source
    return incident

# OTP Storage in-memory
otp_store: dict[str, dict] = {}
otp_rate_limits: dict[str, list[float]] = {}

from .auth_utils import create_access_token, verify_access_token, normalize_email, normalize_phone

def get_current_user_from_auth_header(
    request: Request,
    db: Session = Depends(get_db)
) -> models.User:
    sentinel_mode = os.getenv("SENTINEL_MODE", "pilot").lower()
    auth_header = request.headers.get("Authorization")
    
    if auth_header and auth_header.startswith("Bearer "):
        token = auth_header.split(" ", 1)[1].strip()
        user_id = verify_access_token(token)
        if user_id:
            user = db.query(models.User).filter(models.User.id == user_id).first()
            if user:
                return user
    
    # In demo mode ONLY, fallback to demo user if no token present
    if sentinel_mode == "demo" and not auth_header:
        user = db.query(models.User).filter(models.User.id == "user-1").first()
        if not user:
            user = models.User(id="user-1", name="Utente Sentinel Demo", karma=100, role="user")
            db.add(user)
            db.commit()
            db.refresh(user)
        return user

    raise HTTPException(status_code=401, detail="Token di autenticazione non valido o sessione scaduta. Effettua il login.")

@app.post("/api/auth/send-otp")
def send_otp(req: schemas.OTPSendRequest, request: Request):
    import hashlib
    import random
    import time

    raw_target = (req.email or req.phone or "").strip()
    if "@" in raw_target:
        target = normalize_email(raw_target)
    else:
        target = normalize_phone(raw_target)

    if not target or len(target) < 3:
        raise HTTPException(status_code=400, detail="Numero di telefono o indirizzo email non valido.")

    now = time.time()
    # Rate limit: max 3 requests per target per 5 minutes
    timestamps = [t for t in otp_rate_limits.get(target, []) if now - t < 300]
    if len(timestamps) >= 3:
        raise HTTPException(status_code=429, detail="Troppi tentativi OTP inviati. Riprova tra 5 minuti.")
    timestamps.append(now)
    otp_rate_limits[target] = timestamps

    sentinel_mode = os.getenv("SENTINEL_MODE", "pilot").lower()

    # Generate 6-digit random code
    code = f"{random.randint(100000, 999999)}"
    code_hash = hashlib.sha256(f"{target}:{code}".encode()).hexdigest()

    # In pilot or production mode, dispatch code via real email/SMS provider
    if sentinel_mode in ["pilot", "production"]:
        if "@" in target:
            if not get_resend_api_key():
                print(f"[OTP Error] RESEND_API_KEY non configurata per l'invio OTP a {target}")
                raise HTTPException(
                    status_code=503,
                    detail="Servizio di invio OTP non configurato nel server (RESEND_API_KEY mancante)."
                )
            html_content = f"""
            <div style="font-family: Arial, sans-serif; background-color: #050505; color: #ffffff; padding: 40px 20px;">
              <div style="max-w: 500px; margin: 0 auto; background: #0c0c0c; border: 1px solid #333; padding: 30px; border-radius: 20px; text-align: center;">
                <h2 style="color: #10b981; margin-bottom: 10px;">Il tuo codice di verifica Sentinel</h2>
                <p style="color: #aaa; font-size: 14px;">Inserisci questo codice a 6 cifre per completare l'accesso sicuro:</p>
                <div style="font-size: 36px; font-weight: bold; letter-spacing: 6px; color: #10b981; background: #111; padding: 15px; border-radius: 12px; margin: 25px 0; border: 1px solid #10b981;">
                  {code}
                </div>
                <p style="color: #666; font-size: 12px;">Il codice scade tra 5 minuti. Non condividerlo con nessuno.</p>
              </div>
            </div>
            """
            success = send_resend_email(target, f"Codice OTP Sentinel: {code}", html_content)
            if not success:
                print(f"[OTP Error] Invio email OTP fallito tramite Resend per {target}")
                raise HTTPException(
                    status_code=500,
                    detail="Errore nell'invio dell'email OTP tramite il provider Resend."
                )
        else:
            # Phone number target in pilot/production mode: SMS provider is not active
            print(f"[OTP Error] Invio SMS tentato per {target} ma l'SMS gateway non è configurato in pilot/production mode.")
            raise HTTPException(
                status_code=400,
                detail="In modalità pilot l'invio OTP via SMS non è attivo. Seleziona la scheda 'Email OTP' per accedere con la tua email."
            )

    otp_store[target] = {
        "hash": code_hash,
        "expires_at": now + 300,  # 5 minutes
        "attempts": 0
    }

    res = {
        "message": "Codice OTP inviato con successo",
        "expires_in": 300
    }
    # NEVER return demo_code or otp in pilot or production mode
    if sentinel_mode == "demo":
        res["demo_code"] = code

    return res

@app.post("/api/auth/verify-otp")
def verify_otp(req: schemas.OTPVerifyRequest, db: Session = Depends(get_db)):
    import hashlib
    import time

    raw_target = (req.email or req.phone or "").strip()
    if "@" in raw_target:
        target = normalize_email(raw_target)
    else:
        target = normalize_phone(raw_target)

    code = req.code.strip()
    now = time.time()
    sentinel_mode = os.getenv("SENTINEL_MODE", "pilot").lower()

    if not target or not code:
        raise HTTPException(status_code=400, detail="Target o codice OTP mancante.")

    record = otp_store.get(target)

    # In demo mode ONLY, bypass with 1234/123456 is allowed if no record exists
    if not record:
        if sentinel_mode == "demo" and code in ["1234", "123456"]:
            user_id = f"usr-{hashlib.md5(target.encode()).hexdigest()[:12]}"
            user = db.query(models.User).filter(models.User.id == user_id).first()
            if not user:
                first_name = (req.first_name or "").strip() or None
                last_name = (req.last_name or "").strip() or None
                full_name = f"{first_name} {last_name}".strip() if (first_name and last_name) else "Pioniere Sentinel Demo"
                user = models.User(
                    id=user_id,
                    name=full_name,
                    first_name=first_name,
                    last_name=last_name,
                    birth_year=req.birth_year,
                    email=target if "@" in target else None,
                    phone=target if "@" not in target else None,
                    karma=100,
                    role="user",
                    created_at=datetime.datetime.utcnow(),
                    last_login_at=datetime.datetime.utcnow()
                )
                db.add(user)
                db.commit()
                db.refresh(user)
            token = create_access_token(user.id)
            return {"status": "authenticated", "user": schemas.User.model_validate(user), "token": token}
        raise HTTPException(status_code=400, detail="Nessun codice OTP inviato per questo utente o codice scaduto.")

    if now > record["expires_at"]:
        otp_store.pop(target, None)
        raise HTTPException(status_code=400, detail="Codice OTP scaduto. Richiedine uno nuovo.")

    if record["attempts"] >= 5:
        otp_store.pop(target, None)
        raise HTTPException(status_code=429, detail="Troppi tentativi errati. Richiedi un nuovo codice OTP.")

    target_hash = hashlib.sha256(f"{target}:{code}".encode()).hexdigest()
    
    # In pilot or production mode, bypass with 1234 is STRICTLY REJECTED!
    if target_hash != record["hash"]:
        if sentinel_mode == "demo" and code in ["1234", "123456"]:
            pass  # demo mode exception
        else:
            record["attempts"] += 1
            raise HTTPException(status_code=400, detail="Codice OTP non corretto.")

    otp_store.pop(target, None)
    user_id = f"usr-{hashlib.md5(target.encode()).hexdigest()[:12]}"
    user = (
        db.query(models.User)
        .filter(
            (models.User.id == user_id) |
            (models.User.email == target) |
            (models.User.phone == target)
        )
        .first()
    )

    first_name = (req.first_name or "").strip() or None
    last_name = (req.last_name or "").strip() or None
    birth_year = req.birth_year

    if not user:
        full_name = f"{first_name} {last_name}".strip() if (first_name and last_name) else "Pioniere Sentinel"
        user = models.User(
            id=user_id,
            name=full_name,
            first_name=first_name,
            last_name=last_name,
            birth_year=birth_year,
            email=target if "@" in target else None,
            phone=target if "@" not in target else None,
            karma=100,
            role="user",
            created_at=datetime.datetime.utcnow(),
            last_login_at=datetime.datetime.utcnow()
        )
        db.add(user)
    else:
        user.last_login_at = datetime.datetime.utcnow()
        if first_name:
            user.first_name = first_name
        if last_name:
            user.last_name = last_name
        if first_name and last_name:
            user.name = f"{first_name} {last_name}"
        if birth_year:
            user.birth_year = birth_year
        if "@" in target and not user.email:
            user.email = target
        if "@" not in target and not user.phone:
            user.phone = target

    db.commit()
    db.refresh(user)

    token = create_access_token(user.id)
    return {
        "status": "authenticated",
        "user": schemas.User.model_validate(user),
        "token": token
    }

@app.get("/api/users/me", response_model=schemas.User)
def get_current_user(current_user: models.User = Depends(get_current_user_from_auth_header)):
    return current_user

@app.patch("/api/users/me", response_model=schemas.User)
def update_current_user(
    update_data: schemas.UserUpdate,
    current_user: models.User = Depends(get_current_user_from_auth_header),
    db: Session = Depends(get_db)
):
    if update_data.first_name is not None:
        current_user.first_name = update_data.first_name.strip()
    if update_data.last_name is not None:
        current_user.last_name = update_data.last_name.strip()
    if update_data.first_name or update_data.last_name:
        current_user.name = f"{current_user.first_name or ''} {current_user.last_name or ''}".strip()
    if update_data.birth_year is not None:
        current_user.birth_year = update_data.birth_year
    if update_data.email is not None:
        current_user.email = normalize_email(update_data.email)
    if update_data.phone is not None:
        current_user.phone = normalize_phone(update_data.phone)

    current_user.updated_at = datetime.datetime.utcnow()
    db.commit()
    db.refresh(current_user)
    return current_user

@app.get("/api/incidents", response_model=List[schemas.Incident])
def get_incidents(
    response: Response,
    skip: int = 0,
    limit: int = 400,
    db: Session = Depends(get_db),
):
    safe_limit = min(max(limit, 1), 5000)
    safe_skip = max(skip, 0)
    target_count = safe_skip + safe_limit
    query_offset = 0
    batch_size = min(max(target_count * 2, 500), 5000)
    allowed_incidents = []
    cutoff = utc_now() - MAX_NEWS_AGE

    while len(allowed_incidents) < target_count:
        batch = (
            db.query(models.Incident)
            .options(selectinload(models.Incident.media))
            .filter(
                models.Incident.status.in_(["active", "monitoring"]),
                or_(
                    models.Incident.created_date >= cutoff,
                    models.Incident.source.is_(None),
                    models.Incident.source == "user",
                ),
            )
            .order_by(models.Incident.created_date.desc())
            .offset(query_offset)
            .limit(batch_size)
            .all()
        )
        if not batch:
            break
        allowed_incidents.extend(inc for inc in batch if incident_in_allowed_area(inc))
        query_offset += len(batch)
        if len(batch) < batch_size:
            break

    incidents = allowed_incidents[safe_skip:target_count]
    for inc in incidents:
        attach_incident_metadata(inc)
    response.headers["Cache-Control"] = "public, max-age=15, stale-while-revalidate=120"
    return incidents

@app.post("/api/incidents/refresh")
async def refresh_incidents():
    try:
        return await asyncio.to_thread(run_incident_refresh)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))


@app.get("/api/incidents/refresh/status")
def refresh_incidents_status():
    return {
        **_refresh_state,
        "interval_minutes": AUTO_REFRESH_MINUTES,
    }

@app.get("/api/incidents/{incident_id}", response_model=schemas.Incident)
def get_incident(incident_id: str, db: Session = Depends(get_db)):
    cutoff = utc_now() - MAX_NEWS_AGE
    incident = (
        db.query(models.Incident)
        .options(selectinload(models.Incident.media))
        .filter(
            models.Incident.id == incident_id,
            models.Incident.status.in_(["active", "monitoring"]),
            or_(
                models.Incident.created_date >= cutoff,
                models.Incident.source.is_(None),
                models.Incident.source == "user",
            ),
        )
        .first()
    )
    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")
    return attach_incident_metadata(incident)

@app.post("/api/incidents", response_model=schemas.Incident)
def create_incident(request: Request, incident: schemas.IncidentCreate, db: Session = Depends(get_db)):
    check_rate_limit(request)

    # Moderate report text, media, and critical severity
    has_media = bool(incident.media_urls and len(incident.media_urls) > 0)
    mod_result = evaluate_report_for_moderation(
        title=incident.title,
        description=incident.description,
        has_media=has_media,
        severity=incident.severity
    )

    combined_text = f"{incident.title} {incident.description}".strip()

    # Log BLOCK and FLAG_FOR_REVIEW to Audit Log
    if mod_result.action in (ModerationAction.BLOCK, ModerationAction.FLAG_FOR_REVIEW):
        audit = models.ModerationAuditLog(
            user_id=incident.reported_by_id or "anonymous",
            action=mod_result.action.value.upper(),
            reason=mod_result.reason,
            text=combined_text[:500],
            timestamp=datetime.datetime.utcnow()
        )
        db.add(audit)
        db.commit()

    if mod_result.action == ModerationAction.BLOCK:
        raise HTTPException(status_code=400, detail=mod_result.reason)

    initial_status = "pending_review" if mod_result.action == ModerationAction.FLAG_FOR_REVIEW else "active"
    verification_status = "pending_review" if initial_status == "pending_review" else "user_submitted"

    db_incident = models.Incident(
        id=incident.id,
        type=incident.type,
        title=incident.title,
        description=incident.description,
        severity=incident.severity,
        latitude=incident.latitude,
        longitude=incident.longitude,
        address=incident.address,
        city=incident.city,
        status=initial_status,
        verification_status=verification_status,
        reported_by_id=incident.reported_by_id,
        reporter_karma=incident.reporter_karma,
        created_date=datetime.datetime.utcnow()
    )
    db.add(db_incident)
    
    if incident.media_urls:
        for url in incident.media_urls:
            db_media = models.Media(url=url, type="image", incident_id=incident.id)
            db.add(db_media)
            
    db.commit()
    db.refresh(db_incident)
    db_incident.media_urls = incident.media_urls if incident.media_urls else []
    return db_incident

@app.post("/api/incidents/user-report", response_model=schemas.Incident)
def create_user_incident(request: Request, incident: schemas.IncidentCreate, db: Session = Depends(get_db)):
    check_rate_limit(request)

    user = db.query(models.User).filter(models.User.id == "user-1").first()
    if not user:
        user = models.User(id="user-1", name="User", karma=100)
        db.add(user)
        db.commit()
        db.refresh(user)

    if user.is_read_only:
        raise HTTPException(status_code=403, detail="Account in modalità Read-Only a causa di ripetute Fake News.")

    has_media = bool(incident.media_urls and len(incident.media_urls) > 0)
    mod_result = evaluate_report_for_moderation(
        title=incident.title,
        description=incident.description,
        has_media=has_media,
        severity=incident.severity
    )

    combined_text = f"{incident.title} {incident.description}".strip()

    if mod_result.action in (ModerationAction.BLOCK, ModerationAction.FLAG_FOR_REVIEW):
        audit = models.ModerationAuditLog(
            user_id=user.id,
            action=mod_result.action.value.upper(),
            reason=mod_result.reason,
            text=combined_text[:500],
            timestamp=datetime.datetime.utcnow()
        )
        db.add(audit)
        db.commit()

    if mod_result.action == ModerationAction.BLOCK:
        raise HTTPException(status_code=400, detail=mod_result.reason)

    initial_status = "pending_review" if mod_result.action == ModerationAction.FLAG_FOR_REVIEW else "active"
    verification_status = "pending_review" if initial_status == "pending_review" else "user_submitted"

    new_id = str(uuid.uuid4())
    
    db_incident = models.Incident(
        id=new_id,
        type=incident.type,
        title=incident.title,
        description=incident.description,
        severity=incident.severity,
        latitude=incident.latitude,
        longitude=incident.longitude,
        address=incident.address,
        city=incident.city,
        status=initial_status,
        verification_status=verification_status,
        reported_by_id=user.id,
        reporter_karma=user.karma,
        created_date=datetime.datetime.utcnow(),
        source="user",
        source_trust="user_reported"
    )
    db.add(db_incident)
    
    if incident.media_urls:
        for url in incident.media_urls:
            db_media = models.Media(url=url, type="image", incident_id=new_id)
            db.add(db_media)
            
    db.commit()
    db.refresh(db_incident)
    db_incident.media_urls = incident.media_urls if incident.media_urls else []
    return db_incident

@app.patch("/api/incidents/{incident_id}/vote")
def vote_incident(incident_id: str, upvote: bool, db: Session = Depends(get_db)):
    incident = db.query(models.Incident).filter(models.Incident.id == incident_id).first()
    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")
    
    user = db.query(models.User).filter(models.User.id == incident.reported_by_id).first()
    if user:
        if upvote:
            user.karma += 5
        else:
            user.karma -= 2
        db.commit()
        
    return {"success": True}

@app.post("/api/incidents/{incident_id}/report-fake")
def report_fake_incident(incident_id: str, db: Session = Depends(get_db)):
    incident = db.query(models.Incident).filter(models.Incident.id == incident_id).first()
    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")
    
    incident.fake_votes += 1
    
    if incident.reported_by_id:
        user = db.query(models.User).filter(models.User.id == incident.reported_by_id).first()
        if user:
            if incident.fake_votes >= 2:
                user.strikes += 1
                if user.strikes >= 2:
                    user.is_read_only = True
                
    db.commit()
    return {"success": True, "fake_votes": incident.fake_votes}

# --- ADMIN ENDPOINTS (Protected by X-Admin-Key) ---

@app.get("/api/admin/pending-reviews", response_model=List[schemas.Incident], dependencies=[Depends(verify_admin_key)])
@app.get("/api/admin/pending-incidents", response_model=List[schemas.Incident], dependencies=[Depends(verify_admin_key)])
def get_pending_reviews(db: Session = Depends(get_db)):
    incidents = db.query(models.Incident).filter(models.Incident.status == "pending_review").all()
    for inc in incidents:
        inc.media_urls = [m.url for m in inc.media]
    return incidents

@app.post("/api/admin/moderate-incident", dependencies=[Depends(verify_admin_key)])
def moderate_incident_admin(req: schemas.ModerateIncidentRequest, db: Session = Depends(get_db)):
    incident = db.query(models.Incident).filter(models.Incident.id == req.incident_id).first()
    if not incident:
        raise HTTPException(status_code=404, detail="Incidente non trovato")

    action = req.action.lower()
    if action not in ["approve", "reject"]:
        raise HTTPException(status_code=400, detail="Azione non valida. Usare 'approve' o 'reject'")

    if action == "approve":
        incident.status = "active"
        incident.verification_status = "verified"
        incident.last_verified_at = datetime.datetime.utcnow()
    else:
        incident.status = "rejected"
        incident.verification_status = "rejected"

    audit = models.ModerationAuditLog(
        user_id="admin",
        action=f"ADMIN_{action.upper()}",
        reason=req.reason or f"Moderazione manuale admin: {action}",
        text=f"{incident.title} - {incident.description}"[:500],
        timestamp=datetime.datetime.utcnow()
    )
    db.add(audit)
    db.commit()

    return {
        "success": True,
        "incident_id": incident.id,
        "status": incident.status,
        "message": f"Incidente impostato su '{incident.status}'."
    }

@app.post("/api/admin/incidents/{incident_id}/approve", dependencies=[Depends(verify_admin_key)])
def approve_incident(incident_id: str, db: Session = Depends(get_db)):
    return moderate_incident_admin(schemas.ModerateIncidentRequest(incident_id=incident_id, action="approve"), db)

@app.post("/api/admin/incidents/{incident_id}/reject", dependencies=[Depends(verify_admin_key)])
def reject_incident(incident_id: str, db: Session = Depends(get_db)):
    return moderate_incident_admin(schemas.ModerateIncidentRequest(incident_id=incident_id, action="reject"), db)

# --- REAL EMAIL & OTP RESEND INTEGRATION ---

RESEND_API_KEY = os.environ.get("RESEND_API_KEY")

def get_resend_api_key() -> str | None:
    return os.getenv("RESEND_API_KEY") or RESEND_API_KEY

def send_resend_email(to_email: str, subject: str, html_content: str):
    resend_key = get_resend_api_key()
    if not resend_key:
        print("[Resend] API Key missing.")
        return False
    try:
        import requests
        headers = {
            "Authorization": f"Bearer {resend_key}",
            "Content-Type": "application/json",
            "User-Agent": "SentinelApp/1.0"
        }
        payload = {
            "from": "Sentinel <onboarding@resend.dev>",
            "to": [to_email],
            "subject": subject,
            "html": html_content
        }
        res = requests.post("https://api.resend.com/emails", headers=headers, json=payload, timeout=10)
        return res.status_code == 200
    except Exception as e:
        print(f"[Resend Error] {e}")
        return False

@app.post("/api/waitlist")
def handle_waitlist_signup(data: dict):
    email = data.get("email")
    city = data.get("city", "Milano")
    if not email or "@" not in email:
        raise HTTPException(status_code=400, detail="Email non valida.")

    html = f"""
    <div style="font-family: Arial, sans-serif; background-color: #050505; color: #ffffff; padding: 40px 20px; border-radius: 16px;">
      <div style="max-w: 600px; margin: 0 auto; background: #0c0c0c; border: 1px solid #333; padding: 30px; border-radius: 20px;">
        <h1 style="color: #10b981; font-size: 26px; margin-bottom: 10px;">Benvenuto in Sentinel! 🛡️</h1>
        <p style="font-size: 15px; color: #ccc; line-height: 1.6;">
          Hai iscritto con successo la tua città <strong>{city}</strong> e ti sei garantito il <strong>Founder Badge (+100 Punti Karma)</strong> per il primo giorno di lancio!
        </p>
        <div style="background: #10b98115; border: 1px solid #10b98140; padding: 15px; border-radius: 12px; margin: 20px 0; text-align: center;">
          <span style="color: #10b981; font-weight: bold; font-size: 14px;">Stato Città: In Scalata Prioritaria su {city}</span>
        </div>
        <p style="font-size: 14px; color: #888;">
          Grazie per aver scelto di proteggere la tua serenità con dati reali e zero pregiudizi.
        </p>
      </div>
    </div>
    """
    success = send_resend_email(email, f"Benvenuto in Sentinel — Conferma Founder & Sblocco {city}", html)
    return {"success": success, "message": f"Email inviata a {email}"}



@app.post("/api/contact")
def handle_contact_submit(data: dict):
    name = data.get("name", "Utente")
    email = data.get("email", "")
    message = data.get("message", "")
    if not email or "@" not in email:
        raise HTTPException(status_code=400, detail="Email non valida.")

    admin_html = f"""
    <div style="font-family: Arial, sans-serif; background-color: #050505; color: #ffffff; padding: 40px 20px;">
      <div style="max-w: 600px; margin: 0 auto; background: #0c0c0c; border: 1px solid #333; padding: 30px; border-radius: 20px;">
        <h2 style="color: #10b981; margin-bottom: 10px;">Nuovo Messaggio da {name} 📩</h2>
        <p style="color: #aaa; font-size: 14px;"><strong>Email Mittente:</strong> {email}</p>
        <div style="background: #111; border: 1px solid #333; padding: 20px; border-radius: 12px; margin: 20px 0; color: #fff;">
          {message}
        </div>
      </div>
    </div>
    """
    send_resend_email("sentinelappsecurity@gmail.com", f"Nuovo Messaggio Contatti da {name}", admin_html)
    
    user_html = f"""
    <div style="font-family: Arial, sans-serif; background-color: #050505; color: #ffffff; padding: 40px 20px;">
      <div style="max-w: 600px; margin: 0 auto; background: #0c0c0c; border: 1px solid #333; padding: 30px; border-radius: 20px;">
        <h2 style="color: #10b981; margin-bottom: 10px;">Abbiamo ricevuto il tuo messaggio! 🛡️</h2>
        <p style="color: #ccc; font-size: 14px; line-height: 1.6;">Ciao <strong>{name}</strong>,<br>grazie per aver contattato Sentinel. Il nostro team ha preso in carico la tua richiesta e ti risponderà al più presto su questo indirizzo.</p>
      </div>
    </div>
    """
    send_resend_email(email, "Conferma Ricezione Messaggio — Sentinel", user_html)
    return {"success": True, "message": "Messaggio inviato con successo."}


