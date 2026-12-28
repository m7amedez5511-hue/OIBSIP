import { asyncHandler } from "../middlewares/errorHandler.js";
import { getUserByIdService } from "../services/index.js";

export const getUserById =asyncHandler( async (req, res) => {
  try {
    const user = await getUserByIdService(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
})
