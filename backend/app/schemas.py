from pydantic import BaseModel, EmailStr

# =========================
# SIGNUP (OTP BASED ONLY)
# =========================

class SignupOTPRequest(BaseModel):
    email: EmailStr
    username: str
    phone: str
    password: str


class SignupOTPVerify(BaseModel):
    email: EmailStr
    otp: str


class SignupResponse(BaseModel):
    id: int
    email: EmailStr
    message: str = "Signup successful"

    class Config:
        from_attributes = True


# =========================
# LOGIN
# =========================
# schemas.py
from pydantic import BaseModel, EmailStr

class LoginOTPRequest(BaseModel):
    email: EmailStr

class LoginOTPVerify(BaseModel):
    email: EmailStr
    otp: str


class LoginPassword(BaseModel):
    login: str   # email or username or phone
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


# =========================
# FORGOT / RESET PASSWORD
# =========================

class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    email: EmailStr
    otp: str
    new_password: str


# =========================
# SSO
# =========================

class SSOLoginRequest(BaseModel):
    idp_email: EmailStr
    idp_name: str

class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str
