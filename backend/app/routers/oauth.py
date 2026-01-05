from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User
from app.utils import create_access_token
from app.schemas import SSOLoginRequest

router = APIRouter(prefix="/sso", tags=["SSO"])

@router.post("/login")
def sso_login(request: SSOLoginRequest, db: Session = Depends(get_db)):
    idp_email = request.idp_email
    idp_name = request.idp_name

    user = db.query(User).filter(User.email == idp_email).first()
    if not user:
        user = User(
            email=idp_email,
            username=idp_name,
            hashed_password=None,
            is_verified=True
        )
        db.add(user)
        db.commit()
        db.refresh(user)

    access_token = create_access_token(data={"sub": user.email})
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "email": user.email,
            "username": user.username
        }
    }
