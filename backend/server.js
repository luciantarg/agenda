import "dotenv/config";
import express from "express";
import cors from "cors";
import mysql from "mysql2/promise";

const app = express();
app.use(cors());
app.use(express.json());

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "agenda",
  waitForConnections: true,
  connectionLimit: 10,
});

// ---------- helpers ----------

const limpar = (v) => (typeof v === "string" ? v.trim() : "");

// Agrupa as linhas (contato x telefone) em contatos com lista de telefones.
function agrupar(linhas) {
  const mapa = new Map();
  for (const l of linhas) {
    if (!mapa.has(l.id)) {
      mapa.set(l.id, {
        id: l.id,
        nome: l.nome,
        sobrenome: l.sobrenome,
        telefones: [],
      });
    }
    if (l.telefone_id) {
      mapa.get(l.id).telefones.push({ id: l.telefone_id, numero: l.numero });
    }
  }
  return [...mapa.values()];
}

const SELECT_CONTATOS = `
  SELECT c.id, c.nome, c.sobrenome, t.id AS telefone_id, t.numero
  FROM contatos c
  LEFT JOIN telefones t ON t.contato_id = c.id
`;

// ---------- rotas ----------

// Lista todos os contatos com seus telefones agrupados.
app.get("/api/contatos", async (_req, res) => {
  try {
    const [linhas] = await pool.query(
      `${SELECT_CONTATOS} ORDER BY c.nome, c.sobrenome, t.id`
    );
    res.json(agrupar(linhas));
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: "Erro ao listar contatos." });
  }
});

// Verifica duplicidade: SOMENTE pelo campo nome (sem diferenciar maiúsculas/minúsculas).
app.get("/api/contatos/verificar", async (req, res) => {
  const nome = limpar(req.query.nome);
  if (!nome) return res.status(400).json({ erro: "Informe o nome." });

  try {
    const [linhas] = await pool.query(
      `${SELECT_CONTATOS} WHERE LOWER(c.nome) = LOWER(?) ORDER BY c.id, t.id`,
      [nome]
    );
    const existentes = agrupar(linhas);
    res.json({ duplicado: existentes.length > 0, existentes });
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: "Erro ao verificar duplicidade." });
  }
});

// Cria um novo contato (com o primeiro telefone).
app.post("/api/contatos", async (req, res) => {
  const nome = limpar(req.body.nome);
  const sobrenome = limpar(req.body.sobrenome);
  const telefone = limpar(req.body.telefone);

  if (!nome || !sobrenome || !telefone) {
    return res
      .status(400)
      .json({ erro: "Nome, sobrenome e telefone são obrigatórios." });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [r] = await conn.query(
      "INSERT INTO contatos (nome, sobrenome) VALUES (?, ?)",
      [nome, sobrenome]
    );
    await conn.query(
      "INSERT INTO telefones (contato_id, numero) VALUES (?, ?)",
      [r.insertId, telefone]
    );
    await conn.commit();
    res.status(201).json({ id: r.insertId });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ erro: "Erro ao cadastrar contato." });
  } finally {
    conn.release();
  }
});

// Adiciona um novo telefone a um contato já existente.
app.post("/api/contatos/:id/telefones", async (req, res) => {
  const id = Number(req.params.id);
  const telefone = limpar(req.body.telefone);

  if (!Number.isInteger(id) || !telefone) {
    return res.status(400).json({ erro: "Dados inválidos." });
  }

  try {
    const [[contato]] = await pool.query(
      "SELECT id FROM contatos WHERE id = ?",
      [id]
    );
    if (!contato) {
      return res.status(404).json({ erro: "Contato não encontrado." });
    }

    // Evita gravar o mesmo número duas vezes no mesmo contato.
    const [[jaTem]] = await pool.query(
      "SELECT id FROM telefones WHERE contato_id = ? AND numero = ?",
      [id, telefone]
    );
    if (jaTem) {
      return res
        .status(409)
        .json({ erro: "Esse contato já possui este telefone." });
    }

    await pool.query(
      "INSERT INTO telefones (contato_id, numero) VALUES (?, ?)",
      [id, telefone]
    );
    res.status(201).json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: "Erro ao adicionar telefone." });
  }
});

const PORT = Number(process.env.PORT) || 3001;
app.listen(PORT, () => {
  console.log(`API da agenda rodando em http://localhost:${PORT}`);
});
