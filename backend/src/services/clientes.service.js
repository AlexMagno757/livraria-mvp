import pool from "../config/db.js";

export async function listarClientes() {
  const query = `
    SELECT id, nome, email, cpf, ativo, criado_em
    FROM cliente
    WHERE ativo = TRUE
    ORDER BY id ASC
  `;

  const result = await pool.query(query);
  return result.rows;
}

export async function criarCliente({ nome, email, cpf }) {
  const query = `
    INSERT INTO cliente (nome, email, cpf)
    VALUES ($1, $2, $3)
    RETURNING id, nome, email, cpf, ativo, criado_em
  `;

  const result = await pool.query(query, [nome, email, cpf]);
  return result.rows[0];
}
