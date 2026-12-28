/**
 * Generic validation middleware for Zod schemas
 * Supports validating body, params, or query
 */
export const validate = (schema, source = "body") => async (req, res, next) => {
  try {
    const validatedData = await schema.parseAsync(req[source]);
    req.validated ??= {};
    req.validated[source] = validatedData;
    if (source === "body") req.body = validatedData;
    next();
  } catch (error) {
    next(error);
  }
};
