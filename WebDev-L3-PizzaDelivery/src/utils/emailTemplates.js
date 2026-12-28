export const verificationEmail = (verificationUrl) => ({
  subject: "Verify your Pizza Delivery account",
  text: `Verify your email address: ${verificationUrl}`,
  html: `<p>Verify your email address by opening this link:</p><p><a href="${verificationUrl}">Verify email</a></p>`,
});

export const passwordResetEmail = (resetUrl) => ({
  subject: "Reset your Pizza Delivery password",
  text: `Reset your password: ${resetUrl}`,
  html: `<p>Reset your password by opening this link:</p><p><a href="${resetUrl}">Reset password</a></p>`,
});