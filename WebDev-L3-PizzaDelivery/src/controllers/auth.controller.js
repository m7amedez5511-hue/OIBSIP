import { asyncHandler } from "../middlewares/errorHandler.js";
import { forgotPasswordService, resetPasswordService, verifyEmailService } from "../services/auth.service.js";
import { loginService, logoutService, refreshService, signupService } from "../services/index.js";
import { sendResponse } from "../utils/apiResponse.js";



//controller for user registration
export const signup = asyncHandler(async (req, res) => {
    //get the user data from the request body
    const { name, email, password } = req.body;
 

    //send user data to the service layer for processing
    const result = await signupService({ name, email, password });
     
  
    //send the result back to the client
    sendResponse(res, 201, "User registered successfully", result)
})
//controller for user login
export const login = asyncHandler(async (req, res) => {
    //get the user data from the request body
    const { email, password } = req.body;
    //send user data to the service layer for processing
    const result = await loginService({ email, password });
    //send the result back to the client
    sendResponse(res, 200, "User logged in successfully", result)
})
//controller for token refresh
export const refresh = asyncHandler(async (req, res) => {
  const result = await refreshService(req.body.refreshToken);
  sendResponse(res, 200, "Token refreshed", result);
});
//controller for user logout
export const logout = asyncHandler(async (req, res) => {
  await logoutService(req.body.refreshToken);
  sendResponse(res, 200, "Logged out successfully");
});
//controller for email verification
export const verifyEmail = asyncHandler(async (req, res) => {
  await verifyEmailService({
    id: req.query.id,
    token: req.query.token,
  });
  sendResponse(res, 200, "Email verified");
});
//controller for forgot password
export const forgotPassword = asyncHandler(async (req, res) => {
  //get the user data from the request body
  const { email } = req.body;
  //send user data to the service layer for processing
  const result = await forgotPasswordService({ email });
  //send the result back to the client
  sendResponse(res, 200, "Password reset email sent", result);
});

//controller for reset password
export const resetPasswordForm = asyncHandler(async (req, res) => {
  const { id, token } = req.validated.query;
  res.status(200).type("html").send(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Reset your password</title>
  </head>
  <body>
    <main>
      <h1>Reset your password</h1>
      <form method="post" action="/api/v1/auth/reset-password">
        <input type="hidden" name="id" value="${id}">
        <input type="hidden" name="token" value="${token}">
        <label for="password">New password</label>
        <input id="password" name="password" type="password" minlength="8" autocomplete="new-password" required>
        <button type="submit">Reset password</button>
      </form>
    </main>
  </body>
</html>`);
});

export const resetPassword = asyncHandler(async (req, res) => {
  //get the user data from the request body
  const { id, token, password } = req.body;
  //send user data to the service layer for processing
  await resetPasswordService({ id, token, password });
  if (req.accepts("html")) {
    return res.status(200).type("html").send(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Password reset</title>
  </head>
  <body>
    <main>
      <h1>Password reset successfully</h1>
      <p>You can now log in with your new password.</p>
    </main>
  </body>
</html>`);
  }
  //send the result back to the client
  sendResponse(res, 200, "Password reset successfully");
});