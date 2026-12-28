import mongoose from 'mongoose';
import createAppError  from '../utils/apiError';

module.exports = (err) => {
  if (err.status) return err;
  if (err instanceof mongoose.Error.ValidationError) return createAppError(400, err.message);
  if (err instanceof mongoose.Error.CastError) return createAppError(400, `Invalid ${err.path}`);
  if (err.code === 11000) return createAppError(409, 'Duplicate value');
  return err; // unknown error -> Express returns 500
};