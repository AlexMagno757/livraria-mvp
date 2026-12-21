import pool from "../config/db.js";

const BASE_LIVRO_SELECT = `
  SELECT
    l.id,
    l.titulo,
    l.preco,
    l.estoque,
    l.ativo,
    l.criado_em,
    e.nome AS editora,
    COALESCE(
      ARRAY_AGG(DISTINCT a.nome) FILTER (WHERE a.nome IS NOT NULL),
      '{}'
    ) AS autores,
    COALESCE(
      ARRAY_AGG(DISTINCT c.nome) FILTER (WHERE c.nome IS NOT NULL),
      '{}'
    ) AS categorias
  FROM livro l
  JOIN editora e ON e.id = l.editora_id
  LEFT JOIN livro_autor la ON la.livro_id = l.id
  LEFT JOIN autor a ON a.id = la.autor_id
  LEFT JOIN livro_categoria lc ON lc.livro_id = l.id
  LEFT JOIN categoria c ON c.id = lc.categoria_id
`;

export async function listarLivros() {
  const query = `
    ${BASE_LIVRO_SELECT}
    WHERE l.ativo = TRUE
    GROUP BY l.id, e.nome
    ORDER BY l.id ASC
  `;

  const result = await pool.query(query);
  return result.rows;
}

export async function buscarLivroPorId(id) {
  const query = `
    ${BASE_LIVRO_SELECT}
    WHERE l.id = $1 AND l.ativo = TRUE
    GROUP BY l.id, e.nome
  `;

  const result = await pool.query(query, [id]);
  return result.rows[0] || null;
}
