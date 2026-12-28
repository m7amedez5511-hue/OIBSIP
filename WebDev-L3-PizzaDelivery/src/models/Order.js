import mongoose from "mongoose";

const { ObjectId } = mongoose.Schema.Types;

const customPizzaSchema = new mongoose.Schema(
	{
		ingredients: [{ type: ObjectId, ref: "Ingredient", required: true }],
		notes: { type: String, trim: true, maxlength: 500 },
	},
	{ _id: false },
);

const orderItemSchema = new mongoose.Schema(
	{
		pizza: { type: ObjectId, ref: "Pizza" },
		customPizza: { type: customPizzaSchema },
		name: { type: String, trim: true, required: true },
		quantity: { type: Number, min: 1, required: true },
		unitPrice: { type: Number, min: 0, required: true },
	},
	{ _id: false },
);

const orderSchema = new mongoose.Schema(
	{
		user: { type: ObjectId, ref: "User", required: true },
		items: {
			type: [orderItemSchema],
			required: true,
			validate: [(items) => items.length > 0, "Order must contain at least one item"],
		},
		totalAmount: { type: Number, min: 0, required: true },
		status: {
			type: String,
			enum: ["pending", "paid", "preparing", "out_for_delivery", "delivered", "cancelled"],
			default: "pending",
			required: true,
		},
		payment: {
			razorpayOrderId: { type: String },
			paymentId: { type: String },
			status: { type: String, enum: ["pending", "paid", "failed", "refunded"], default: "pending" },
		},
	},
	{ timestamps: true },
);

orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });
orderSchema.index({ "payment.razorpayOrderId": 1 }, { unique: true, sparse: true });
orderSchema.index({ "payment.paymentId": 1 }, { unique: true, sparse: true });

export default mongoose.models.Order || mongoose.model("Order", orderSchema);
