from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db import get_db
from app.dependencies import get_current_user
from app.models import User, Membership, Subscription

router = APIRouter(prefix="/billing", tags=["Assinaturas"])

@router.get("/plans")
def plans():
    return [
        {"id": "free", "name": "Free", "price_brl": 0, "features": ["Painel básico", "1 organização"]},
        {"id": "pro", "name": "Pro", "price_brl": None, "features": ["Mais recursos", "Relatórios avançados"]},
        {"id": "business", "name": "Business", "price_brl": None, "features": ["Equipe", "Controles avançados"]}
    ]

@router.get("/subscription")
def subscription(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    org_ids = [m.organization_id for m in db.query(Membership).filter(Membership.user_id == user.id).all()]
    records = db.query(Subscription).filter(Subscription.organization_id.in_(org_ids)).all() if org_ids else []
    return [{"organization_id": s.organization_id, "plan": s.plan, "status": s.status} for s in records]

# Checkout real deve ser integrado a um provedor e validado por webhook.
# Não altere o plano apenas no frontend: o backend deve confirmar o pagamento.
