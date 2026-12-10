from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db import get_db
from app.dependencies import get_current_user
from app.models import User, Membership, Subscription

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])

@router.get("/summary")
def summary(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    memberships = db.query(Membership).filter(Membership.user_id == user.id).all()
    org_ids = [m.organization_id for m in memberships]
    subscriptions = db.query(Subscription).filter(Subscription.organization_id.in_(org_ids)).all() if org_ids else []
    return {
        "user_name": user.name,
        "organizations": len(org_ids),
        "active_subscriptions": sum(1 for s in subscriptions if s.status == "active"),
        "plans": [{"organization_id": s.organization_id, "plan": s.plan, "status": s.status} for s in subscriptions],
        "modules": ["Organizações", "Assinaturas", "API", "Inteligência artificial"]
    }
