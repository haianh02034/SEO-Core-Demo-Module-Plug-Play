# Security Test Plan for Auth Service

This document outlines the security test cases for the authentication service to identify vulnerabilities and ensure the system is robust against common attack vectors.

## 1. Authentication and Authorization
*   **Objective:** Verify that authentication mechanisms are secure and authorization rules are correctly enforced.
*   **Test Case 1.1:** Brute-force Attack on Login.
    *   **Steps:** Attempt to log in with a valid username and many incorrect passwords.
    *   **Expected Result:** Rate limiting should activate (HTTP 429), account lockout mechanisms (if implemented) should trigger, preventing successful brute-force.
*   **Test Case 1.2:** Brute-force Attack on Forgot Password.
    *   **Steps:** Attempt to request password reset for a valid email multiple times.
    *   **Expected Result:** Rate limiting should activate (HTTP 429), preventing enumeration of valid emails or excessive email sending.
*   **Test Case 1.3:** Brute-force Attack on 2FA Token.
    *   **Steps:** After initiating 2FA login, attempt to guess the 2FA token multiple times.
    *   **Expected Result:** Rate limiting should activate, preventing successful guessing of 2FA tokens.
*   **Test Case 1.4:** Session Fixation.
    *   **Steps:** Obtain a session ID before authentication, then authenticate and check if the session ID remains the same.
    *   **Expected Result:** Session ID should change after successful authentication to prevent session fixation.
*   **Test Case 1.5:** Broken Authentication (Bypass).
    *   **Steps:** Attempt to access authenticated endpoints (`/auth/me`, `/auth/sessions`, etc.) without a valid access token or with a manipulated token.
    *   **Expected Result:** HTTP 401 Unauthorized for all attempts.
*   **Test Case 1.6:** Insecure Direct Object References (IDOR).
    *   **Steps:** For endpoints that return user-specific data (e.g., `/auth/sessions`), attempt to modify the `userId` in the request (if exposed) to access another user's data.
    *   **Expected Result:** Only data belonging to the authenticated user should be accessible. HTTP 403 Forbidden or 404 Not Found for unauthorized access attempts.

## 2. Token Management
*   **Objective:** Ensure JWT and refresh tokens are handled securely.
*   **Test Case 2.1:** JWT Tampering.
    *   **Steps:** Modify the header or payload of a JWT (e.g., change `userId`, `isAdmin` claims) and attempt to use it.
    *   **Expected Result:** Token validation should fail, HTTP 401 Unauthorized.
*   **Test Case 2.2:** Replay Attack (Expired JWT).
    *   **Steps:** Use an expired JWT to access an authenticated endpoint.
    *   **Expected Result:** HTTP 401 Unauthorized.
*   **Test Case 2.3:** Refresh Token Reuse.
    *   **Steps:** Use a refresh token to get new tokens, then attempt to use the *old* refresh token again.
    *   **Expected Result:** The old refresh token should be invalidated after use.
*   **Test Case 2.4:** Refresh Token Leakage (Cookie Security).
    *   **Steps:** Inspect network requests to ensure the refresh token cookie has `HttpOnly`, `Secure`, and `SameSite` attributes set correctly.
    *   **Expected Result:** Cookie attributes should be `HttpOnly=true`, `Secure=true`, `SameSite=Lax` or `Strict`.

## 3. Input Validation and Sanitization
*   **Objective:** Prevent injection attacks and ensure data integrity.
*   **Test Case 3.1:** SQL Injection.
    *   **Steps:** Inject SQL payloads into all input fields (email, password, name, 2FA secret, reset code).
    *   **Expected Result:** Application should not execute injected SQL, return appropriate error (e.g., HTTP 400), no sensitive data leakage.
*   **Test Case 3.2:** Cross-Site Scripting (XSS) - Stored/Reflected.
    *   **Steps:** Inject XSS payloads into input fields (e.g., `name` during registration, if it's ever reflected).
    *   **Expected Result:** Payloads should be sanitized and not execute in the browser if reflected or stored and later displayed.
*   **Test Case 3.3:** Command Injection.
    *   **Steps:** Inject OS command payloads into input fields.
    *   **Expected Result:** Commands should not be executed by the server.
*   **Test Case 3.4:** Path Traversal.
    *   **Steps:** Attempt to use path traversal sequences (e.g., `../../`) in any file-related inputs (if applicable, though less likely in auth service).
    *   **Expected Result:** Server should restrict access to authorized directories.

## 4. Error Handling and Information Disclosure
*   **Objective:** Ensure error messages do not reveal sensitive system information.
*   **Test Case 4.1:** Generic Error Messages.
    *   **Steps:** Trigger various error conditions (e.g., invalid login, invalid registration data, internal server error).
    *   **Expected Result:** Error messages should be generic and not expose stack traces, database errors, or other internal details.
*   **Test Case 4.2:** Email Enumeration.
    *   **Steps:** Compare error messages for "forgot password" or "registration" with existing vs. non-existing emails.
    *   **Expected Result:** Error messages should be identical or sufficiently vague to prevent an attacker from determining if an email exists in the system.

## 5. Configuration Management
*   **Objective:** Verify secure configuration of the application and its dependencies.
*   **Test Case 5.1:** Hardcoded Credentials.
    *   **Steps:** Review code and configuration files for any hardcoded sensitive information (e.g., API keys, database credentials, JWT secrets).
    *   **Expected Result:** No hardcoded credentials found; all sensitive data loaded from environment variables or secure configuration.
*   **Test Case 5.2:** Default Credentials.
    *   **Steps:** Check if any default credentials are used for administrative interfaces or services.
    *   **Expected Result:** No default credentials in use.
*   **Test Case 5.3:** Unnecessary Services/Ports.
    *   **Steps:** Check if any unnecessary services or ports are exposed.
    *   **Expected Result:** Only required services and ports are open.

## 6. Cryptography
*   **Objective:** Ensure strong cryptographic practices are used for sensitive data.
*   **Test Case 6.1:** Password Hashing.
    *   **Steps:** Verify that passwords are not stored in plain text and a strong, modern hashing algorithm (e.g., bcrypt, Argon2) with appropriate salt and work factor is used.
    *   **Expected Result:** Passwords are securely hashed.
*   **Test Case 6.2:** Password Reset Code Strength.
    *   **Steps:** Verify that password reset codes are sufficiently long, random, and single-use.
    *   **Expected Result:** Reset codes are robust and expire after use or a short time.
