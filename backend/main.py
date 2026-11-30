"""
Couples Dream List & Shagun Registry - FastAPI Backend
"""
import os
import csv
import io
import urllib.parse
import uuid
from typing import List, Optional
from datetime import datetime
from fastapi.responses import StreamingResponse

from fastapi import FastAPI, UploadFile, File, Form, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="Couples Dream List API", version="1.0.0")

FRONTEND_URL = os.getenv("FRONTEND_URL", "*")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_URL] if FRONTEND_URL != "*" else ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

GOALS_DB = [
    {
        "id": "g1",
        "title": "Griha Pravesh - House Down Payment",
        "category": "Home",
        "target_amount": 500000,
        "raised_amount": 175000,
        "couple_saved": 420000,
        "image": "https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=600&q=80",
        "created_at": datetime.utcnow().isoformat(),
    },
    {
        "id": "g2",
        "title": "Honeymoon in Bali & Switzerland",
        "category": "Travel",
        "target_amount": 250000,
        "raised_amount": 120000,
        "couple_saved": 135000,
        "image": "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=600&q=80",
        "created_at": datetime.utcnow().isoformat(),
    },
    {
        "id": "g3",
        "title": "Sona & Gold Savings Fund",
        "category": "Gold",
        "target_amount": 200000,
        "raised_amount": 85000,
        "couple_saved": 65000,
        "image": "https://images.unsplash.com/photo-1610375461246-83df859d849d?auto=format&fit=crop&w=600&q=80",
        "created_at": datetime.utcnow().isoformat(),
    },
]

CONTRIBUTIONS_DB = []
PHYSICAL_GIFTS_DB = []

BRAND_PARTNERS = [
    {"id": "amazon", "name": "Amazon India", "category": "Home & Living", "code_prefix": "AMZ", "desc": "Redeemable across millions of home, kitchen & electronics items."},
    {"id": "flipkart", "name": "Flipkart", "category": "Appliances & Tech", "code_prefix": "FLK", "desc": "Instant digital credit for electronics, furnishings & daily essentials."},
    {"id": "tanishq", "name": "Tanishq Gold Vouchers", "category": "22K Gold & Jewellery", "code_prefix": "TNQ", "desc": "Redeemable online & at pan-India partner stores for 22K gold coins & jewellery."},
    {"id": "makemytrip", "name": "MakeMyTrip Travel Cards", "category": "Flights & Resorts", "code_prefix": "MMT", "desc": "Valid on flights, international hotels & honeymoon holiday packages."},
    {"id": "ikea", "name": "IKEA India", "category": "Furniture & Decor", "code_prefix": "IKA", "desc": "Perfect for setting up modular storage, lighting & Griha Pravesh decor."},
    {"id": "croma", "name": "Croma", "category": "Smart Appliances", "code_prefix": "CRM", "desc": "Redeemable for refrigerators, smart TVs, espresso machines & gadgets."},
]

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


@app.get("/")
def root():
    return {"status": "success", "message": "Couples Dream Registry API is running 🎉"}


@app.get("/api/goals")
def get_goals():
    """Fetch all dream goals with current progress."""
    return {"status": "success", "data": GOALS_DB, "count": len(GOALS_DB)}


@app.post("/api/goals", status_code=status.HTTP_201_CREATED)
def create_goal(goal: CreateGoalRequest):
    """Add a new life goal bucket."""
    new_goal = {
        "id": str(uuid.uuid4())[:8],
        "title": goal.title,
        "category": goal.category,
        "target_amount": goal.target_amount,
        "raised_amount": 0.0,
        "couple_saved": 0.0,
        "image": goal.image_url or "https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=600&q=80",
        "created_at": datetime.utcnow().isoformat(),
    }
    GOALS_DB.append(new_goal)
    return {"status": "success", "data": new_goal}


@app.post("/api/contribute/upi")
def record_upi_contribution(payload: UPICashContribution):
    """Record cash Shagun contribution and update goal progress."""
    goal = next((g for g in GOALS_DB if g["id"] == payload.goal_id), None)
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
        "created_at": datetime.utcnow().isoformat(),
    }
    CONTRIBUTIONS_DB.append(contribution)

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


@app.get("/api/contributions")
def get_contributions():
    """Fetch all contributions (for couple dashboard)."""
    return {"status": "success", "data": CONTRIBUTIONS_DB, "count": len(CONTRIBUTIONS_DB)}


@app.post("/api/gifts/upload-physical", status_code=status.HTTP_201_CREATED)
async def upload_physical_gift(
    guest_name: str = Form(...),
    guest_phone: str = Form(...),
    gift_title: str = Form(...),
    brand_store: Optional[str] = Form(None),
    blessing_note: Optional[str] = Form(None),
    photo: UploadFile = File(...),
):
    """Upload photo and details of a physical gift brought by a guest."""
    gift_id = str(uuid.uuid4())[:8]
    gift_record = {
        "id": gift_id,
        "guest_name": guest_name,
        "guest_phone": guest_phone,
        "gift_title": gift_title,
        "brand_store": brand_store,
        "blessing_note": blessing_note,
        "filename": photo.filename,
        "content_type": photo.content_type,
        "photo_url": f"https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=600&q=80",
        "uploaded_at": datetime.utcnow().isoformat(),
    }
    PHYSICAL_GIFTS_DB.append(gift_record)
    return {"status": "success", "data": gift_record}


@app.get("/api/gifts/physical")
def get_physical_gifts():
    """Fetch all physical gifts (for couple dashboard)."""
    return {"status": "success", "data": PHYSICAL_GIFTS_DB, "count": len(PHYSICAL_GIFTS_DB)}


@app.post("/api/gifts/voucher", status_code=status.HTTP_201_CREATED)
def purchase_gift_voucher(payload: GiftVoucherContribution):
    """Record a digital brand gift card purchase."""
    record = {
        "id": str(uuid.uuid4())[:8],
        "type": "brand_voucher",
        "brand": payload.brand,
        "guest_name": payload.guest_name,
        "amount": payload.amount,
        "message": payload.message,
        "redeemed": False,
        "thankYouSent": False,
        "created_at": datetime.utcnow().isoformat(),
    }
    CONTRIBUTIONS_DB.append(record)
    return {"status": "success", "data": record}


@app.get("/api/brands")
def get_brands():
    """Fetch all brand voucher partners."""
    return {"status": "success", "data": BRAND_PARTNERS, "count": len(BRAND_PARTNERS)}


@app.post("/api/vouchers/{voucher_id}/redeem")
def redeem_voucher(voucher_id: str):
    """Mark a brand voucher as redeemed."""
    contribution = next((c for c in CONTRIBUTIONS_DB if c.get("id") == voucher_id and c.get("type") == "brand_voucher"), None)
    if not contribution:
        raise HTTPException(status_code=404, detail="Voucher not found")
    contribution["redeemed"] = True
    return {"status": "success", "data": contribution}


@app.get("/api/export/csv")
def export_csv():
    """Export all contributions as CSV."""
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["Date", "Type", "Guest/Group", "Gift/Goal", "Amount (INR)", "Message", "Thank-You Sent"])
    for c in CONTRIBUTIONS_DB:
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
def get_dashboard_stats():
    """Get aggregated stats for the couple's dashboard."""
    total_cash = sum(c["amount"] for c in CONTRIBUTIONS_DB if c.get("type") == "cash_shagun")
    total_vouchers = sum(c["amount"] for c in CONTRIBUTIONS_DB if c.get("type") == "brand_voucher")
    physical_count = len(PHYSICAL_GIFTS_DB)
    total_couple_saved = sum(g.get("couple_saved", 0) for g in GOALS_DB)
    total_goal_shagun = sum(g.get("raised_amount", 0) for g in GOALS_DB)
    total_goal_targets = sum(g.get("target_amount", 0) for g in GOALS_DB)
    achieved_count = sum(1 for g in GOALS_DB if g.get("achieved", False))

    return {
        "status": "success",
        "data": {
            "total_cash_shagun": round(total_cash, 2),
            "total_gift_vouchers": round(total_vouchers, 2),
            "total_couple_saved": round(total_couple_saved, 2),
            "physical_gifts_logged": physical_count,
            "total_goals": len(GOALS_DB),
            "total_goal_shagun": round(total_goal_shagun, 2),
            "total_goal_targets": round(total_goal_targets, 2),
            "achieved_count": achieved_count,
        },
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=int(os.getenv("PORT", 8000)))