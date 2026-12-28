import { createAppError } from "../utils/apiError.js";
import crud from "../crud/index.js";
import User from "../models/user.js";



const userCrud = crud(User);
//get user by id
export const getUserByIdService = async (userId) => {
  const user = await userCrud.findById(userId);
  return user;
}