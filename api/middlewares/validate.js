const z = require("zod");

function validate(schema, source = "body") {
  return function (req, res, next) {
    // Request không có body (không gửi gì) thì req.body là undefined, coi như object rỗng
    const result = schema.safeParse(req[source] || {});

    if (!result.success) {
      return res.status(422).json({ errors: z.flattenError(result.error).fieldErrors });
    }

    // Express 5 không cho gán lại req.query nên chỉ gán với body
    if (source === "body") {
      req.body = result.data;
    }

    next();
  };
}

module.exports = validate;
