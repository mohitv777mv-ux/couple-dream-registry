"""
Couples Dream List & Shagun Registry - FastAPI Backend with Auth
"""
import os
import csv
import io
import urllib.parse
import uuid
from typing import List, Optional
from datetime import datetime, timedelta, timezone
from fastapi.responses import StreamingResponse
from fastapi.staticfiles import StaticFiles

from fastapi import FastAPI, UploadFile, File, Form, HTTPException, status, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, Field, EmailStr
from dotenv import load_dotenv
import bcrypt
from jose import JWTError, jwt

load_dotenv()

app = FastAPI(title="Couples Dream List API", version="1.0.0")

# ── Auth configuration ──────────────────────────────────────────────
SECRET_KEY = os.getenv("SECRET_KEY", "change-me-in-production-secret-key")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "10080"))  # 7 days

security = HTTPBearer()

FRONTEND_URL = os.getenv("FRONTEND_URL", "*")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_URL] if FRONTEND_URL != "*" else ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Uploads (physical gift photos) ────────────────────────────────────
UPLOAD_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

# ── In-memory user database ─────────────────────────────────────────
users_db: dict = {}          # email -> user record
user_data_db: dict = {}      # user_id -> {goals, contributions, physical_gifts}

# Single seed timestamp so default goals don't all share import-time clutter
SEED_NOW = datetime.now(timezone.utc).isoformat()

# ── Default seed data for new users ─────────────────────────────────
DEFAULT_GOALS = [
    {
        "id": "g1",
        "title": "Griha Pravesh - House Down Payment",
        "category": "Home",
        "target_amount": 500000,
        "raised_amount": 175000,
        "couple_saved": 420000,
        "image": "https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=600&q=80",
        "created_at": SEED_NOW,
    },
    {
        "id": "g2",
        "title": "Honeymoon in Bali & Switzerland",
        "category": "Travel",
        "target_amount": 250000,
        "raised_amount": 120000,
        "couple_saved": 135000,
        "image": "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=600&q=80",
        "created_at": SEED_NOW,
    },
    {
        "id": "g3",
        "title": "Sona & Gold Savings Fund",
        "category": "Gold",
        "target_amount": 200000,
        "raised_amount": 85000,
        "couple_saved": 65000,
        "image": "https://images.unsplash.com/photo-1610375461246-83df859d849d?auto=format&fit=crop&w=600&q=80",
        "created_at": SEED_NOW,
    },
]

BRAND_PARTNERS = [
    {"id": "amazon", "name": "Amazon India", "category": "Home & Living", "code_prefix": "AMZ", "desc": "Redeemable across millions of home, kitchen & electronics items."},
    {"id": "flipkart", "name": "Flipkart", "category": "Appliances & Tech", "code_prefix": "FLK", "desc": "Instant digital credit for electronics, furnishings & daily essentials."},
    {"id": "tanishq", "name": "Tanishq Gold Vouchers", "category": "22K Gold & Jewellery", "code_prefix": "TNQ", "desc": "Redeemable online & at pan-India partner stores for 22K gold coins & jewellery."},
    {"id": "makemytrip", "name": "MakeMyTrip Travel Cards", "category": "Flights & Resorts", "code_prefix": "MMT", "desc": "Valid on flights, international hotels & honeymoon holiday packages."},
    {"id": "ikea", "name": "IKEA India", "category": "Furniture & Decor", "code_prefix": "IKA", "desc": "Perfect for setting up modular storage, lighting & Griha Pravesh decor."},
    {"id": "croma", "name": "Croma", "category": "Smart Appliances", "code_prefix": "CRM", "desc": "Redeemable for refrigerators, smart TVs, espresso machines & gadgets."},
]

# ── Auth helpers ────────────────────────────────────────────────────
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")

def verify_password(plain: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))
    except ValueError:
        return False

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + (expires_delta or timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def get_user_by_email(email: str):
    return users_db.get(email.lower())

def init_user_data(user_id: str):
    if user_id not in user_data_db:
        user_data_db[user_id] = {
            "goals": [dict(g) for g in DEFAULT_GOALS],
            "contributions": [],
            "physical_gifts": [],
        }

def get_user_data(user_id: str):
    init_user_data(user_id)
    return user_data_db[user_id]

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise HTTPException(status_code=401, detail="Invalid token")
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    user = get_user_by_email(email)
    if user is None:
        raise HTTPException(status_code=401, detail="User not found")
    return user

class CreateGoalRequest(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    category: str = Field(..., min_length=1, max_length=100)
    target_amount: float = Field(..., gt=0)
    image_url: Optional[str] = None

class UPICashContribution(BaseModel):
    goal_id: str
    guest_name: str = Field(..., min_length=1)
    guest_phone: str = Field(..., min_length=10)
    amount: float = Field(..., gt=0)
    shagun_blessing: Optional[str] = ""
    payment_method: str

class GiftVoucherContribution(BaseModel):
    brand: str
    guest_name: str
    amount: float = Field(..., gt=0)
    message: Optional[str] = ""

class BrandPartnerResponse(BaseModel):
    id: str
    name: str
    category: str
    code_prefix: str
    desc: str


# ── Auth request/response models ────────────────────────────────────
class UserSignup(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    email: EmailStr
    password: str = Field(..., min_length=6)

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: str
    name: str
    email: str
    created_at: str

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse

# ── Goal / contribution models (user-scoped) ────────────────────────
class UpdateGoalRequest(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    category: Optional[str] = Field(None, min_length=1, max_length=100)
    target_amount: Optional[float] = Field(None, gt=0)
    image_url: Optional[str] = None
    couple_saved: Optional[float] = Field(None, ge=0)
    achieved: Optional[bool] = None
    milestoneNote: Optional[str] = None

@app.get("/")
def root():
    return {"status": "success", "message": "Couples Dream Registry API is running 🎉"}


# ── Auth routes ─────────────────────────────────────────────────────
@app.post("/api/auth/signup", status_code=status.HTTP_201_CREATED)
def signup(user: UserSignup):
    email = user.email.lower()
    if email in users_db:
        raise HTTPException(status_code=400, detail="Email already registered")

    user_id = str(uuid.uuid4())[:8]
    user_record = {
        "id": user_id,
        "name": user.name,
        "email": email,
        "password_hash": hash_password(user.password),
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    users_db[email] = user_record
    init_user_data(user_id)

    access_token = create_access_token(data={"sub": email, "user_id": user_id})
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": user_id,
            "name": user.name,
            "email": email,
            "created_at": user_record["created_at"],
        },
    }


@app.post("/api/auth/login")
def login(user: UserLogin):
    email = user.email.lower()
    user_record = get_user_by_email(email)
    if not user_record or not verify_password(user.password, user_record["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    access_token = create_access_token(data={"sub": email, "user_id": user_record["id"]})
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": user_record["id"],
            "name": user_record["name"],
            "email": user_record["email"],
            "created_at": user_record["created_at"],
        },
    }


@app.get("/api/auth/me")
def get_current_user_profile(current_user: dict = Depends(get_current_user)):
    return {
        "id": current_user["id"],
        "name": current_user["name"],
        "email": current_user["email"],
        "created_at": current_user["created_at"],
    }


# ── Public goals (guest view) ───────────────────────────────────────
@app.get("/api/goals")
def get_goals():
    """Fetch all dream goals with current progress (public)."""
    return {"status": "success", "data": DEFAULT_GOALS, "count": len(DEFAULT_GOALS)}


@app.post("/api/goals", status_code=status.HTTP_201_CREATED)
def create_goal(goal: CreateGoalRequest, current_user: dict = Depends(get_current_user)):
    """Add a new life goal bucket (auth required)."""
    user_data = get_user_data(current_user["id"])
    new_goal = {
        "id": str(uuid.uuid4())[:8],
        "title": goal.title,
        "category": goal.category,
        "target_amount": goal.target_amount,
        "raised_amount": 0.0,
        "couple_saved": 0.0,
        "image": goal.image_url or "https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=600&q=80",
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    user_data["goals"].append(new_goal)
    return {"status": "success", "data": new_goal}


@app.put("/api/goals/{goal_id}")
def update_goal(goal_id: str, goal_update: UpdateGoalRequest, current_user: dict = Depends(get_current_user)):
    """Update a goal (auth required)."""
    user_data = get_user_data(current_user["id"])
    goal = next((g for g in user_data["goals"] if g["id"] == goal_id), None)
    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")

    update_data = goal_update.model_dump(exclude_unset=True)
    goal.update(update_data)
    return {"status": "success", "data": goal}


@app.delete("/api/goals/{goal_id}")
def delete_goal(goal_id: str, current_user: dict = Depends(get_current_user)):
    """Delete a goal (auth required)."""
    user_data = get_user_data(current_user["id"])
    user_data["goals"] = [g for g in user_data["goals"] if g["id"] != goal_id]
    return {"status": "success", "message": "Goal deleted"}


@app.post("/api/contribute/upi")
def record_upi_contribution(payload: UPICashContribution):
    """Record cash Shagun contribution and update goal progress (public)."""
    goal = next((g for g in DEFAULT_GOALS if g["id"] == payload.goal_id), None)
    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")

    goal["raised_amount"] = round(goal["raised_amount"] + payload.amount, 2)

    contrib_id = str(uuid.uuid4())[:8]
    contribution = {
        "id": contrib_id,
        "goal_id": payload.goal_id,
        "goal_title": goal["title"],
        "guest_name": payload.guest_name,
        "guest_phone": payload.guest_phone,
        "amount": payload.amount,
        "blessing": payload.shagun_blessing,
        "payment_method": payload.payment_method,
        "type": "cash_shagun",
        "thankYouSent": False,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }

    if "_global_contributions" not in user_data_db:
        user_data_db["_global_contributions"] = []
    user_data_db["_global_contributions"].append(contribution)

    message = (
        f"Namaste {payload.guest_name} ji! 🙏\n\n"
        f"Thank you so much for your generous Shagun of ₹{payload.amount:,.0f} "
        f"towards our '{goal['title']}' fund!\n"
        f"Your blessings mean the world to us.\n\n"
        f"- With love, Aarav & Ananya"
    )
    whatsapp_url = f"https://wa.me/{payload.guest_phone}?text={urllib.parse.quote(message)}"

    return {
        "status": "success",
        "contribution": contribution,
        "whatsapp_thankyou_url": whatsapp_url,
    }


# ── Couple dashboard data (auth required) ───────────────────────────
@app.get("/api/contributions")
def get_contributions(current_user: dict = Depends(get_current_user)):
    """Fetch all contributions for the logged-in couple (auth required)."""
    user_data = get_user_data(current_user["id"])
    all_contribs = list(user_data["contributions"])
    if "_global_contributions" in user_data_db:
        all_contribs.extend(user_data_db["_global_contributions"])
    return {"status": "success", "data": all_contribs, "count": len(all_contribs)}


@app.post("/api/contributions/{contribution_id}/thank-you")
def toggle_thank_you(contribution_id: str, current_user: dict = Depends(get_current_user)):
    """Mark a contribution's thank-you note as sent or pending (auth required)."""
    user_data = get_user_data(current_user["id"])
    all_contribs = list(user_data["contributions"])
    if "_global_contributions" in user_data_db:
        all_contribs.extend(user_data_db["_global_contributions"])
    contribution = next((c for c in all_contribs if c.get("id") == contribution_id), None)
    if not contribution:
        raise HTTPException(status_code=404, detail="Contribution not found")
    contribution["thankYouSent"] = not contribution.get("thankYouSent", False)
    return {"status": "success", "data": contribution}


@app.post("/api/user/reset-data")
def reset_user_data(current_user: dict = Depends(get_current_user)):
    """Reset the logged-in couple's data to default seed data (demo helper)."""
    user_id = current_user["id"]
    user_data_db[user_id] = {
        "goals": [dict(g) for g in DEFAULT_GOALS],
        "contributions": [],
        "physical_gifts": [],
    }
    return {"status": "success", "message": "Data reset to defaults"}


@app.post("/api/gifts/upload-physical", status_code=status.HTTP_201_CREATED)
async def upload_physical_gift(
    guest_name: str = Form(...),
    guest_phone: str = Form(...),
    gift_title: str = Form(...),
    brand_store: Optional[str] = Form(None),
    blessing_note: Optional[str] = Form(None),
    photo: UploadFile = File(...),
):
    """Upload photo and details of a physical gift brought by a guest (public)."""
    gift_id = str(uuid.uuid4())[:8]

    # Save the uploaded photo to /uploads so it can be served back to the couple
    file_bytes = await photo.read()
    safe_name = f"{uuid.uuid4().hex[:8]}_{photo.filename}"
    file_path = os.path.join(UPLOAD_DIR, safe_name)
    with open(file_path, "wb") as f:
        f.write(file_bytes)
    photo_url = f"/uploads/{safe_name}"

    gift_record = {
        "id": gift_id,
        "guest_name": guest_name,
        "guest_phone": guest_phone,
        "gift_title": gift_title,
        "brand_store": brand_store,
        "blessing_note": blessing_note,
        "filename": photo.filename,
        "content_type": photo.content_type,
        "photo_url": photo_url,
        "uploaded_at": datetime.now(timezone.utc).isoformat(),
    }
    if "_global_physical_gifts" not in user_data_db:
        user_data_db["_global_physical_gifts"] = []
    user_data_db["_global_physical_gifts"].append(gift_record)
    return {"status": "success", "data": gift_record}


@app.get("/api/gifts/physical")
def get_physical_gifts(current_user: dict = Depends(get_current_user)):
    """Fetch all physical gifts for the logged-in couple (auth required)."""
    user_data = get_user_data(current_user["id"])
    all_gifts = list(user_data["physical_gifts"])
    if "_global_physical_gifts" in user_data_db:
        all_gifts.extend(user_data_db["_global_physical_gifts"])
    return {"status": "success", "data": all_gifts, "count": len(all_gifts)}


@app.post("/api/gifts/voucher", status_code=status.HTTP_201_CREATED)
def purchase_gift_voucher(payload: GiftVoucherContribution):
    """Record a digital brand gift card purchase (public)."""
    record = {
        "id": str(uuid.uuid4())[:8],
        "type": "brand_voucher",
        "brand": payload.brand,
        "guest_name": payload.guest_name,
        "amount": payload.amount,
        "message": payload.message,
        "redeemed": False,
        "thankYouSent": False,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    if "_global_contributions" not in user_data_db:
        user_data_db["_global_contributions"] = []
    user_data_db["_global_contributions"].append(record)
    return {"status": "success", "data": record}


@app.get("/api/brands")
def get_brands():
    """Fetch all brand voucher partners."""
    return {"status": "success", "data": BRAND_PARTNERS, "count": len(BRAND_PARTNERS)}


@app.post("/api/vouchers/{voucher_id}/redeem")
def redeem_voucher(voucher_id: str, current_user: dict = Depends(get_current_user)):
    """Mark a brand voucher as redeemed (auth required)."""
    user_data = get_user_data(current_user["id"])
    all_contribs = list(user_data["contributions"])
    if "_global_contributions" in user_data_db:
        all_contribs.extend(user_data_db["_global_contributions"])
    contribution = next((c for c in all_contribs if c.get("id") == voucher_id and c.get("type") == "brand_voucher"), None)
    if not contribution:
        raise HTTPException(status_code=404, detail="Voucher not found")
    contribution["redeemed"] = True
    return {"status": "success", "data": contribution}


@app.get("/api/export/csv")
def export_csv(current_user: dict = Depends(get_current_user)):
    """Export all contributions as CSV (auth required)."""
    user_data = get_user_data(current_user["id"])
    all_contribs = list(user_data["contributions"])
    if "_global_contributions" in user_data_db:
        all_contribs.extend(user_data_db["_global_contributions"])

    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["Date", "Type", "Guest/Group", "Gift/Goal", "Amount (INR)", "Message", "Thank-You Sent"])
    for c in all_contribs:
        writer.writerow([
            c.get("created_at", ""),
            c.get("type", ""),
            c.get("guest_name", ""),
            c.get("goal_title", c.get("brand", c.get("gift_title", ""))),
            c.get("amount", 0),
            c.get("blessing", c.get("message", c.get("blessing_note", ""))),
            "Yes" if c.get("thankYouSent") else "No",
        ])
    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": 'attachment; filename="aarav-meera-shagun-registry.csv"'},
    )


@app.get("/api/dashboard/stats")
def get_dashboard_stats(current_user: dict = Depends(get_current_user)):
    """Get aggregated stats for the couple's dashboard (auth required)."""
    user_data = get_user_data(current_user["id"])
    all_contribs = list(user_data["contributions"])
    if "_global_contributions" in user_data_db:
        all_contribs.extend(user_data_db["_global_contributions"])

    total_cash = sum(c["amount"] for c in all_contribs if c.get("type") == "cash_shagun")
    total_vouchers = sum(c["amount"] for c in all_contribs if c.get("type") == "brand_voucher")
    physical_count = len(user_data["physical_gifts"])
    if "_global_physical_gifts" in user_data_db:
        physical_count += len(user_data_db["_global_physical_gifts"])
    total_couple_saved = sum(g.get("couple_saved", 0) for g in user_data["goals"])
    total_goal_shagun = sum(g.get("raised_amount", 0) for g in user_data["goals"])
    total_goal_targets = sum(g.get("target_amount", 0) for g in user_data["goals"])
    achieved_count = sum(1 for g in user_data["goals"] if g.get("achieved", False))

    return {
        "status": "success",
        "data": {
            "total_cash_shagun": round(total_cash, 2),
            "total_gift_vouchers": round(total_vouchers, 2),
            "total_couple_saved": round(total_couple_saved, 2),
            "physical_gifts_logged": physical_count,
            "total_goals": len(user_data["goals"]),
            "total_goal_shagun": round(total_goal_shagun, 2),
            "total_goal_targets": round(total_goal_targets, 2),
            "achieved_count": achieved_count,
        },
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=int(os.getenv("PORT", 8000)))