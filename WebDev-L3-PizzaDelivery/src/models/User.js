import mongoose from "mongoose";
import { hashToken } from "../utils/jwt.utils.js";

const userSchema = new mongoose.Schema(
	{
		name: { type: String, trim: true, required: true },
		email: { type: String, trim: true, lowercase: true, required: true },
		passwordHash: { type: String, required: true, select: false },
		role: { type: String, enum: ["user", "admin"], default: "user", required: true },
		emailVerified: { type: Boolean, default: false, required: true },
		verificationTokenHash: { type: String, select: false },
		verificationTokenExpiresAt: { type: Date, select: false },
		passwordResetTokenHash: { type: String, select: false },
		passwordResetTokenExpiresAt: { type: Date, select: false },
		accessToken: { type: String, select: false },
		refreshToken: { type: String, select: false },
	},
	{ timestamps: true },
);
// Virtuals for computed properties
userSchema.virtual("isEmailVerified").get(function () {
	return this.emailVerified;
});
//hashing password before saving
userSchema.pre("save", async function () {
	if (this.isModified("passwordHash")) {
		this.passwordHash = await hashToken(this.passwordHash);
	}
});
// Indexes for efficient querying
userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ role: 1, emailVerified: 1 });
userSchema.index({ verificationTokenHash: 1 }, { sparse: true });
userSchema.index({ passwordResetTokenHash: 1 }, { sparse: true });

export default mongoose.models.User || mongoose.model("User", userSchema);
