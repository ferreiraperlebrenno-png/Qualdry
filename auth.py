import re
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload
from app.db import get_db
from app.models import User, Organization, Membership, Subscription
from app.schemas import RegisterIn, LoginIn, TokenOut, UserOut, OrganizationOut
from app.core.security import hash_password, verify_password, create_access_token
from app.dependencies import get_current_user

router = APIRouter(prefix="/auth", tags=["Autenticação"])

def make_slug(name: str) -> str:
    base = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-") or "workspace"
    return base[:150]

@router.post("/register", response_model=TokenOut, status_code=201)
def register(data: RegisterIn, db: Session = Depends(get_db)):
    email = data.email.lower()
    if db.query(User).filter(User.email == email).first():
        raise HTTPException(status_code=409, detail="Este e-mail já está cadastrado")
    slug_base = make_slug(data.organization_name)
    slug = slug_base
    suffix = 2
    while db.query(Organization).filter(Organization.slug == slug).first():
        slug = f"{slug_base}-{suffix}"
        suffix += 1
    user = User(name=data.name, email=email, password_hash=hash_password(data.password))
    org = Organization(name=data.organization_name, slug=slug)
    db.add_all([user, org])
    db.flush()
    db.add(Membership(user_id=user.id, organization_id=org.id, role="owner"))
    db.add(Subscription(organization_id=org.id, plan="free", status="active"))
    db.commit()
    return TokenOut(access_token=create_access_token(str(user.id)))

@router.post("/login", response_model=TokenOut)
def login(data: LoginIn, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == data.email.lower()).first()
    if not user or not verify_password(data.password, user.password_hash):
        raise HTTPException(status_code=401, detail="E-mail ou senha incorretos")
    if not user.is_active:
        raise HTTPException(status_code=403, detail="Conta desativada")
    return TokenOut(access_token=create_access_token(str(user.id)))

@router.get("/me", response_model=UserOut)
def me(user: User = Depends(get_current_user)):
    return user

@router.get("/organizations", response_model=list[OrganizationOut])
def organizations(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    memberships = db.query(Membership).options(joinedload(Membership.organization)).filter(
        Membership.user_id == user.id
    ).all()
    return [
        OrganizationOut(
            id=m.organization.id, name=m.organization.name,
            slug=m.organization.slug, role=m.role
        ) for m in memberships
    ]
