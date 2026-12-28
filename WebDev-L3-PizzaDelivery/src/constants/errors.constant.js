export const ERROR_TYPES = {
  PrismaClientValidationError: 400,
  PrismaClientKnownRequestError: 400,
  JsonWebTokenError: 401,
  TokenExpiredError: 401,
  UnauthorizedError: 401,
  ForbiddenError: 403,
  NotFoundError: 404,
  ConflictError: 409,
  ZodError: 400,
  ValidationError: 400,
};

export const defaultMessages = {
  400: "Bad request",
  401: "Unauthorized",
  403: "Forbidden",
  404: "Resource not found",
  409: "Conflict",
  422: "Unprocessable entity",
  429: "Too many requests, please try again later", // ← جديد
  500: "Internal server error",
};

export const ASSET_ERRORS = {
  TOO_BIG: "Asset size is too big.",
  TOO_MANY: "Too many assets uploaded",
  ASSET_TYPE_NOT_SUPPORTED: "Asset type not supported",
};
