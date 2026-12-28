import mongoose from "mongoose";

const pizzaSchema = new mongoose.Schema(
	{
		name: { type: String, trim: true, required: true },
		description: { type: String, trim: true, default: "" },
		price: { type: Number, min: 0, required: true },
		image: { type: String, trim: true, required: true },
		available: { type: Boolean, default: true, required: true },
	},
	{ timestamps: true },
);

pizzaSchema.index({ name: 1 }, { unique: true });
pizzaSchema.index({ available: 1, name: 1 });

export default mongoose.models.Pizza || mongoose.model("Pizza", pizzaSchema);
