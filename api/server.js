require("dotenv/config");
const express = require("express");
const handleMulterError = require("./middlewares/handleMulterError");

const app = express();

app.use(express.json());

app.use("/products", require("./routes/product.route"));

app.use(handleMulterError);

app.listen(process.env.PORT, function () {
  console.log(`Server chạy ở cổng ${process.env.PORT}`);
});
