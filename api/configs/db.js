const dbConfig = {
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  // MySQL 8: cho phép driver xin khóa RSA khi đăng nhập (chỉ dùng khi DB chạy ở máy)
  allowPublicKeyRetrieval: true,
};

module.exports = { dbConfig };
