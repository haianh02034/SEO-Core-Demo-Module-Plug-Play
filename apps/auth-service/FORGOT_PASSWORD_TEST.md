# 🚀 Auth Service - Forgot Password Testing Guide

## 📋 Prerequisites

1. **Server is running** on `http://localhost:3001`
2. **Database configured** with test user: `test@example.com`
3. **Email service configured** with Gmail SMTP
4. **Postman** or **curl** for API testing

## 👤 Test User Credentials

- **Email**: `test@example.com`
- **Username**: `testuser`
- **Password**: `Test123!@#`
- **ID**: `2` (from database)

## 🔄 Complete Forgot Password Flow

### Step 1: Verify Test User Exists
```bash
curl -X GET "http://localhost:3001/api/v1/users/profile" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Step 2: Request Forgot Password Code
```bash
curl -X POST "http://localhost:3001/api/v1/auth/forgot-password" \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com"}'
```

**Expected Response:**
```json
{
  "message": "If an account with that email exists, a password reset code has been sent."
}
```

### Step 3: Check Your Email
- Login to Gmail: `haianh29112003@gmail.com`
- Find the email with subject: **"Password Reset Code"**
- Note the 6-digit code from the email

**Email Content Example:**
```
Subject: Password Reset Code

Hello,

You have requested to reset your password. Here is your reset code:

123456

This code will expire in 15 minutes.
```

### Step 4: Reset Password with Code
```bash
curl -X POST "http://localhost:3001/api/v1/auth/reset-password" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "code": "123456",
    "newPassword": "NewPassword123!@#"
  }'
```

**Expected Response:**
```json
{
  "message": "Password reset successfully"
}
```

### Step 5: Verify New Password Works
```bash
curl -X POST "http://localhost:3001/api/v1/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "NewPassword123!@#"
  }'
```

**Expected Response:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 2,
    "email": "test@example.com",
    "username": "testuser",
    // ... other user fields
  }
}
```

## 🧪 Using Postman Collection

1. **Import the collection**: Load `test-forgot-password.json` into Postman
2. **Run requests in order**:
   - Register Test User (optional - already done)
   - Forgot Password Request
   - Check Email (manual)
   - Reset Password with Code
   - Login with New Password

## 🕐 Important Notes

- **Code Expiration**: 15 minutes validity
- **Rate Limiting**:
  - Forgot Password: 3 requests per 5 minutes
  - Reset Password: 5 requests per minute
- **Security**: System doesn't reveal if email exists in responses
- **One-time Use**: Codes are invalidated after successful use

## 🔍 Database Verification

Check reset codes in database:
```sql
SELECT * FROM password_reset_codes WHERE user_id = 2 ORDER BY created_at DESC;
```

## 🐛 Common Issues

1. **"Code expired"**: Request new code
2. **"Invalid code"**: Check email for correct 6-digit code
3. **"Email not sent"**: Check SMTP credentials and Gmail app password
4. **"User not found"**: Ensure test user exists in database

## 🧪 Additional Test Cases

### Test Invalid Code
```bash
curl -X POST "http://localhost:3001/api/v1/auth/reset-password" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "code": "000000",
    "newPassword": "Test123!@#"
  }'
```

### Test Expired Code (Wait 15+ minutes)

### Test Rate Limiting
Try multiple forgot-password requests quickly

---

## ✅ Success Checklist

- [ ] Server running on port 3001
- [ ] Database connected and test user exists
- [ ] Email sent successfully
- [ ] 6-digit code received
- [ ] Password reset successful
- [ ] Login with new password works
- [ ] Old password doesn't work

🎉 **Your forgot password system is working perfectly!**
