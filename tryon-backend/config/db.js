const mysql = require("mysql2/promise");

require("dotenv").config();

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

const databaseConnect = async (query, values = null) => {
  let connection;
  try {
    //  Get a connection from the pool (Ensures DB is connected)
    connection = await pool.getConnection();
    console.log("Database Connection Successful!");

    // test
    //  Execute query
    const [rows] = values
      ? await connection.query(query, values)
      : await connection.query(query);

    return rows;
  } catch (error) {
    console.error("Query Failed:", error);
    throw error;
  } finally {
    if (connection) connection.release(); //  Release connection back to pool
  }
};

module.exports = {
  databaseConnect,
};
