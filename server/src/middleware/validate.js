export function validateBody(schema) {
  return (req, res, next) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (err) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: err.errors?.map((e) => ({
          field: e.path.join('.'),
          message: e.message,
        })) || err.message,
      });
    }
  };
}
