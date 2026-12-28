import mongoose from "mongoose";

const ingredientSchema = new mongoose.Schema(
	{
		type: {
			type: String,
			enum: ["base", "sauce", "cheese", "vegetable"],
			required: true,
		},
		name: { type: String, trim: true, required: true },
		price: { type: Number, min: 0, required: true },
		quantity: { type: Number, min: 0, required: true },
		threshold: { type: Number, min: 0, default: 0, required: true },
		lowStockNotified: { type: Boolean, default: false, required: true },
	},
	{ timestamps: true },
);

ingredientSchema.index({ type: 1, name: 1 }, { unique: true });
ingredientSchema.index({ quantity: 1, threshold: 1 });

export default mongoose.models.Ingredient || mongoose.model("Ingredient", ingredientSchema);
