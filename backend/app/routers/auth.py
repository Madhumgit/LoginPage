from fastapi import APIRouter, Depends, HTTPException, status, Body
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from app.schemas import LoginOTPRequest, LoginOTPVerify
from app.schemas import ChangePasswordRequest
from app.utils import get_current_user

from app.database import get_db
from app.models import User, OTPVerification, RefreshToken
from app.schemas import (
    SignupOTPRequest,
    SignupOTPVerify,
    LoginPassword,g
    Token,
    ForgotPasswordRequest,
    ResetPasswordRequest
)
from app.utils import (
    generate_otp,
    hash_otp,
    verify_otp,
    get_password_hash,
    verify_password,
    send_email,
    create_access_token
)

router = APIRouter(prefix="/auth", tags=["Auth"])


# =====================================================
# SIGNUP WITH OTP (REQUEST)
# =====================================================
@router.post("/signup/otp/request")
def signup_otp_request(data: SignupOTPRequest, db: Session = Depends(get_db)):

    # Check existing user
    existing_user = db.query(User).filter(
        (User.email == data.email) |
        (User.phone == data.phone) |
        (User.username == data.username)
    ).first()

    if existing_user:
        raise HTTPException(status_code=400, detail="User already exists")

    otp = generate_otp()
    otp_hash = hash_otp(otp)

    otp_entry = OTPVerification(
        email=data.email,
        otp_hash=otp_hash,
        username=data.username,
        phone=data.phone,
        password_hash=get_password_hash(data.password),
        expires_at=datetime.utcnow() + timedelta(minutes=10),
        used=False
    )

    db.add(otp_entry)
    db.commit()

    send_email(
        to_email=data.email,
        subject="Verify your email",
        body=f"<h3>Your signup OTP is: {otp}</h3>"
    )

    return {"message": "OTP sent to your email"}


# =====================================================
# SIGNUP WITH OTP (VERIFY)
# =====================================================
@router.post("/signup/otp/verify")
def signup_otp_verify(data: SignupOTPVerify, db: Session = Depends(get_db)):

    otp_entry = db.query(OTPVerification).filter(
        OTPVerification.email == data.email,
        OTPVerification.used == False,
        OTPVerification.expires_at > datetime.utcnow()
    ).order_by(OTPVerification.created_at.desc()).first()

    if not otp_entry:
        raise HTTPException(status_code=400, detail="OTP expired or not found")

    if not verify_otp(data.otp, otp_entry.otp_hash):
        raise HTTPException(status_code=400, detail="Invalid OTP")

    user = User(
        email=otp_entry.email,
        username=otp_entry.username,
        phone=otp_entry.phone,
        hashed_password=otp_entry.password_hash,
        is_verified=True,
        is_active=True
    )

    db.add(user)
    otp_entry.used = True
    db.commit()
    db.refresh(user)

    return {
        "message": "Signup completed successfully",
        "user": {
            "id": user.id,
            "email": user.email,
            "username": user.username
        }
    }


# =====================================================
# LOGIN WITH PASSWORD
# =====================================================
@router.post("/login/password", response_model=Token)
def login_with_password(data: LoginPassword, db: Session = Depends(get_db)):

    user = db.query(User).filter(
        (User.email == data.login) |
        (User.username == data.login)
    ).first()

    if not user or not user.hashed_password:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials"
        )

    if not verify_password(data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials"
        )

    access_token = create_access_token(data={"sub": user.email})
    return {"access_token": access_token, "token_type": "bearer"}



@router.post("/login/otp/request")
def login_otp_request(data: LoginOTPRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == data.email).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    otp = generate_otp()
    otp_hash = hash_otp(otp)
    otp_entry = OTPVerification(
        email=user.email,
        otp_hash=otp_hash,
        expires_at=datetime.utcnow() + timedelta(minutes=10),
        used=False
    )
    db.add(otp_entry)
    db.commit()

    send_email(
        to_email=user.email,
        subject="Login OTP",
        body=f"Your login OTP is: {otp}"
    )
    return {"message": "OTP sent to your email"}

# =========================
# LOGIN OTP VERIFY
# =========================
@router.post("/login/otp/verify")
def login_otp_verify(data: LoginOTPVerify, db: Session = Depends(get_db)):
    otp_entry = db.query(OTPVerification).filter(
        OTPVerification.email == data.email,
        OTPVerification.used == False,
        OTPVerification.expires_at > datetime.utcnow()
    ).order_by(OTPVerification.created_at.desc()).first()

    if not otp_entry or not verify_otp(data.otp, otp_entry.otp_hash):
        raise HTTPException(status_code=400, detail="Invalid or expired OTP")

    otp_entry.used = True
    db.commit()

    access_token = create_access_token({"sub": data.email})
    return {"access_token": access_token, "token_type": "bearer"}
# =====================================================
# FORGOT PASSWORD (OTP)
# =====================================================
@router.post("/forgot-password")
def forgot_password(data: ForgotPasswordRequest, db: Session = Depends(get_db)):

    user = db.query(User).filter(User.email == data.email).first()
    if not user:
        return {"message": "If email exists, OTP has been sent"}

    otp = generate_otp()

    otp_entry = OTPVerification(
        email=data.email,
        otp_hash=hash_otp(otp),
        expires_at=datetime.utcnow() + timedelta(minutes=10),
        used=False
    )

    db.add(otp_entry)
    db.commit()

    send_email(
        to_email=data.email,
        subject="Password Reset OTP",
        body=f"<h3>Your password reset OTP is: {otp}</h3>"
    )

    return {"message": "Password reset OTP sent"}


# =====================================================
# RESET PASSWORD
# =====================================================
@router.post("/reset-password")
def reset_password(data: ResetPasswordRequest, db: Session = Depends(get_db)):

    otp_entry = db.query(OTPVerification).filter(
        OTPVerification.email == data.email,
        OTPVerification.used == False,
        OTPVerification.expires_at > datetime.utcnow()
    ).order_by(OTPVerification.created_at.desc()).first()

    if not otp_entry or not verify_otp(data.otp, otp_entry.otp_hash):
        raise HTTPException(status_code=400, detail="Invalid or expired OTP")

    user = db.query(User).filter(User.email == data.email).first()
    user.hashed_password = get_password_hash(data.new_password)

    otp_entry.used = True
    db.commit()

    return {"message": "Password reset successful"}


@router.post("/change-password")
def change_password(
    data: ChangePasswordRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Verify current password
    if not verify_password(data.current_password, current_user.hashed_password):
        raise HTTPException(status_code=400, detail="Current password is incorrect")

    # Update password
    current_user.hashed_password = get_password_hash(data.new_password)
    db.commit()

    return {"message": "Password changed successfully"}
