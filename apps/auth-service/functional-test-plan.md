# Functional Test Plan for Auth Service

This document outlines the functional test cases for the authentication service to ensure all features work as expected.

## 1. User Registration (`POST /auth/register`)
*   **Test Case 1.1:** Successful user registration with valid credentials.
    *   **Steps:** Send POST request to `/auth/register` with unique email, password, and name.
    *   **Expected Result:** HTTP 201 Created, user object returned, user created in database.
*   **Test Case 1.2:** Registration with existing email.
    *   **Steps:** Send POST request to `/auth/register` with an email that already exists.
    *   **Expected Result:** HTTP 409 Conflict or appropriate error, user not created.
*   **Test Case 1.3:** Registration with invalid password (e.g., too short, missing characters).
    *   **Steps:** Send POST request to `/auth/register` with an invalid password.
    *   **Expected Result:** HTTP 400 Bad Request, appropriate error message.
*   **Test Case 1.4:** Registration with missing required fields.
    *   **Steps:** Send POST request to `/auth/register` with missing email, password, or name.
    *   **Expected Result:** HTTP 400 Bad Request, appropriate error message.
*   **Test Case 1.5:** Rate limiting for registration.
    *   **Steps:** Send more than 5 registration requests within 60 seconds from the same IP.
    *   **Expected Result:** HTTP 429 Too Many Requests for subsequent requests.

## 2. User Login (`POST /auth/login`)
*   **Test Case 2.1:** Successful login with valid credentials.
    *   **Steps:** Send POST request to `/auth/login` with correct email and password.
    *   **Expected Result:** HTTP 200 OK, access token, refresh token cookie, user object returned.
*   **Test Case 2.2:** Login with invalid password.
    *   **Steps:** Send POST request to `/auth/login` with correct email and incorrect password.
    *   **Expected Result:** HTTP 401 Unauthorized, appropriate error message.
*   **Test Case 2.3:** Login with non-existent email.
    *   **Steps:** Send POST request to `/auth/login` with a non-existent email.
    *   **Expected Result:** HTTP 401 Unauthorized, appropriate error message.
*   **Test Case 2.4:** Login with 2FA enabled (correct token).
    *   **Steps:** Register user, enable 2FA, then attempt login with correct 2FA token.
    *   **Expected Result:** HTTP 200 OK, access token, refresh token cookie, user object.
*   **Test Case 2.5:** Login with 2FA enabled (incorrect token).
    *   **Steps:** Register user, enable 2FA, then attempt login with incorrect 2FA token.
    *   **Expected Result:** HTTP 401 Unauthorized, appropriate error message.
*   **Test Case 2.6:** Rate limiting for login.
    *   **Steps:** Send more than 10 login requests within 60 seconds from the same IP.
    *   **Expected Result:** HTTP 429 Too Many Requests for subsequent requests.

## 3. Token Refresh (`POST /auth/refresh`)
*   **Test Case 3.1:** Successful token refresh with a valid refresh token.
    *   **Steps:** Login to get a refresh token, then send POST request to `/auth/refresh` with the refresh token in the cookie.
    *   **Expected Result:** HTTP 200 OK, new access token, updated refresh token cookie.
*   **Test Case 3.2:** Token refresh with an expired refresh token.
    *   **Steps:** Login, wait for refresh token to expire (if possible, or simulate), then send POST request to `/auth/refresh`.
    *   **Expected Result:** HTTP 401 Unauthorized, appropriate error message.
*   **Test Case 3.3:** Token refresh with an invalid refresh token.
    *   **Steps:** Send POST request to `/auth/refresh` with a malformed or invalid refresh token.
    *   **Expected Result:** HTTP 401 Unauthorized, appropriate error message.
*   **Test Case 3.4:** Rate limiting for token refresh.
    *   **Steps:** Send more than 10 refresh requests within 60 seconds from the same IP.
    *   **Expected Result:** HTTP 429 Too Many Requests for subsequent requests.

## 4. Logout (`POST /auth/logout`)
*   **Test Case 4.1:** Successful logout from current session.
    *   **Steps:** Login, then send POST request to `/auth/logout` with access token and refresh token cookie.
    *   **Expected Result:** HTTP 200 OK, refresh token cookie cleared, refresh token invalidated in database.
*   **Test Case 4.2:** Logout without a refresh token cookie.
    *   **Steps:** Send POST request to `/auth/logout` without a refresh token cookie.
    *   **Expected Result:** HTTP 200 OK, message indicating successful logout (no error).

## 5. Logout All Sessions (`POST /auth/logout-all`)
*   **Test Case 5.1:** Successful logout from all sessions.
    *   **Steps:** Login from multiple devices/browsers to create multiple sessions, then send POST request to `/auth/logout-all` from one session.
    *   **Expected Result:** HTTP 200 OK, refresh token cookie cleared, all refresh tokens for the user invalidated in database.
*   **Test Case 5.2:** Logout all without active sessions.
    *   **Steps:** Send POST request to `/auth/logout-all` when no active sessions exist for the user.
    *   **Expected Result:** HTTP 200 OK, message indicating successful logout (no error).

## 6. Session Management (`GET /auth/sessions`)
*   **Test Case 6.1:** Get active sessions for a user.
    *   **Steps:** Login from multiple devices/browsers, then send GET request to `/auth/sessions` with a valid access token.
    *   **Expected Result:** HTTP 200 OK, list of active sessions returned.
*   **Test Case 6.2:** Get sessions for a user with no active sessions.
    *   **Steps:** Logout from all sessions, then send GET request to `/auth/sessions` with a valid access token.
    *   **Expected Result:** HTTP 200 OK, empty list returned.

## 7. Two-Factor Authentication (2FA)
### 7.1. Generate 2FA Secret (`POST /auth/2fa/generate`)
*   **Test Case 7.1.1:** Successful generation of 2FA secret.
    *   **Steps:** Send POST request to `/auth/2fa/generate` with a valid access token.
    *   **Expected Result:** HTTP 201 Created, secret and QR code URL returned.
*   **Test Case 7.1.2:** Generate 2FA secret when 2FA is already enabled.
    *   **Steps:** Enable 2FA, then send POST request to `/auth/2fa/generate`.
    *   **Expected Result:** HTTP 400 Bad Request or appropriate error.

### 7.2. Enable 2FA (`POST /auth/2fa/enable`)
*   **Test Case 7.2.1:** Successful 2FA enablement.
    *   **Steps:** Generate 2FA secret, then send POST request to `/auth/2fa/enable` with the secret and a valid 2FA token.
    *   **Expected Result:** HTTP 200 OK, 2FA enabled for the user.
*   **Test Case 7.2.2:** Enable 2FA with invalid token.
    *   **Steps:** Generate 2FA secret, then send POST request to `/auth/2fa/enable` with the secret and an invalid 2FA token.
    *   **Expected Result:** HTTP 400 Bad Request, appropriate error message.
*   **Test Case 7.2.3:** Enable 2FA with expired secret.
    *   **Steps:** Generate 2FA secret, wait for it to expire (if applicable), then send POST request to `/auth/2fa/enable`.
    *   **Expected Result:** HTTP 400 Bad Request or appropriate error.

### 7.3. Disable 2FA (`POST /auth/2fa/disable`)
*   **Test Case 7.3.1:** Successful 2FA disablement.
    *   **Steps:** Enable 2FA, then send POST request to `/auth/2fa/disable` with the user's password.
    *   **Expected Result:** HTTP 200 OK, 2FA disabled for the user.
*   **Test Case 7.3.2:** Disable 2FA with incorrect password.
    *   **Steps:** Enable 2FA, then send POST request to `/auth/2fa/disable` with an incorrect password.
    *   **Expected Result:** HTTP 401 Unauthorized, appropriate error message.
*   **Test Case 7.3.3:** Disable 2FA when 2FA is not enabled.
    *   **Steps:** Send POST request to `/auth/2fa/disable` when 2FA is not enabled for the user.
    *   **Expected Result:** HTTP 400 Bad Request or appropriate error.

## 8. Password Management
### 8.1. Forgot Password (`POST /auth/forgot-password`)
*   **Test Case 8.1.1:** Successful forgot password request for a registered email.
    *   **Steps:** Send POST request to `/auth/forgot-password` with a registered email.
    *   **Expected Result:** HTTP 200 OK, email sent with reset code, reset code stored in database.
*   **Test Case 8.1.2:** Forgot password request for an unregistered email.
    *   **Steps:** Send POST request to `/auth/forgot-password` with an unregistered email.
    *   **Expected Result:** HTTP 200 OK (to prevent email enumeration), no email sent, no code stored.
*   **Test Case 8.1.3:** Rate limiting for forgot password.
    *   **Steps:** Send more than 3 forgot password requests within 5 minutes from the same IP.
    *   **Expected Result:** HTTP 429 Too Many Requests for subsequent requests.

### 8.2. Reset Password (`POST /auth/reset-password`)
*   **Test Case 8.2.1:** Successful password reset with a valid code and new password.
    *   **Steps:** Initiate forgot password, get the reset code, then send POST request to `/auth/reset-password` with the code and a new valid password.
    *   **Expected Result:** HTTP 200 OK, password updated, reset code invalidated.
*   **Test Case 8.2.2:** Password reset with an invalid code.
    *   **Steps:** Send POST request to `/auth/reset-password` with an invalid reset code.
    *   **Expected Result:** HTTP 400 Bad Request, appropriate error message.
*   **Test Case 8.2.3:** Password reset with an expired code.
    *   **Steps:** Initiate forgot password, wait for the code to expire, then send POST request to `/auth/reset-password`.
    *   **Expected Result:** HTTP 400 Bad Request, appropriate error message.
*   **Test Case 8.2.4:** Password reset with a new password that doesn't meet requirements.
    *   **Steps:** Initiate forgot password, then send POST request to `/auth/reset-password` with a valid code and an invalid new password.
    *   **Expected Result:** HTTP 400 Bad Request, appropriate error message.
*   **Test Case 8.2.5:** Rate limiting for reset password.
    *   **Steps:** Send more than 5 reset password requests within 60 seconds from the same IP.
    *   **Expected Result:** HTTP 429 Too Many Requests for subsequent requests.

## 9. Get User Profile (`GET /auth/me`)
*   **Test Case 9.1:** Successful retrieval of user profile with a valid access token.
    *   **Steps:** Login, then send GET request to `/auth/me` with the access token.
    *   **Expected Result:** HTTP 200 OK, user profile object returned.
*   **Test Case 9.2:** Retrieval of user profile with an invalid or expired access token.
    *   **Steps:** Send GET request to `/auth/me` with an invalid or expired access token.
    *   **Expected Result:** HTTP 401 Unauthorized, appropriate error message.
