import "dotenv/config";
import fs from "node:fs";
import mysql from "mysql2/promise";

// Executa o schema.sql usando as credenciais do .env (sem precisar do comando "mysql").
const conn = await mysql.createConnection({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  multipleStatements: true,
});

const sql = fs.readFileSync(new URL("./schema.sql", import.meta.url), "utf8");
await conn.query(sql);
await conn.end();
console.log("Banco 'agenda' e tabelas criados com sucesso.");
