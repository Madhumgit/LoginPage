from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User
from app.utils import create_access_token

router = APIRouter(prefix="/sso", tags=["SSO"])

# Example: generic login after IdP auth
@router.post("/login")
def sso_login(idp_email: str, idp_name: str, db: Session = Depends(get_db)):
    """
    Generic SSO endpoint: accepts email and name from any IdP
    """
    user = db.query(User).filter(User.email == idp_email).first()
    if not user:
        # create user if not exists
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
