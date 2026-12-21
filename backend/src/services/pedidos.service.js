import pool from "../config/db.js";

function criarErroNegocio(mensagem, status) {
  const erro = new Error(mensagem);
  erro.status = status;
  return erro;
}

export async function criarPedido({ cliente_id, itens }) {
  const cliente = await pool.connect();

  try {
    await cliente.query("BEGIN");

    //Verificar se cliente existe e está ativo
    const clienteResult = await cliente.query(
      "SELECT id FROM cliente WHERE id = $1 AND ativo = TRUE",
      [cliente_id],
    );

    if (clienteResult.rows.length === 0) {
      throw criarErroNegocio("Cliente não encontrado ou inativo.", 404);
    }

    //Criar cabeçalho do pedido
    const pedidoResult = await cliente.query(
      `INSERT INTO pedido (cliente_id)
             VALUES ($1)
             RETURNING id, cliente_id, data_pedido, status`,
      [cliente_id],
    );

    const pedido = pedidoResult.rows[0];

    const itensInseridos = [];
    let valorTotal = 0;

    const itensOrdenados = [...itens].sort((a, b) => a.livro_id - b.livro_id);

    //Processar cada item do pedido
    for (const item of itensOrdenados) {
      const livroResult = await cliente.query(
        `SELECT id, titulo, preco, estoque
            FROM livro
            WHERE id = $1 AND ativo = TRUE
            FOR UPDATE`,
        [item.livro_id],
      );

      if (livroResult.rows.length === 0) {
        throw criarErroNegocio(
          `Livro ID ${item.livro_id} não encontrado ou inativo.`,
          404,
        );
      }

      const livro = livroResult.rows[0];

      if (livro.estoque < item.quantidade) {
        throw criarErroNegocio(
          `Estoque insuficiente para "${livro.titulo}". Disponível: ${livro.estoque}.`,
          409,
        );
      }

      await cliente.query(
        "UPDATE livro SET estoque = estoque - $1 WHERE id = $2",
        [item.quantidade, livro.id],
      );

      await cliente.query(
        `INSERT INTO itens_pedido (pedido_id, livro_id, quantidade, preco_venda)
                VALUES ($1, $2, $3, $4)`,
        [pedido.id, livro.id, item.quantidade, livro.preco],
      );

      const subtotal = Number(livro.preco) * item.quantidade;
      valorTotal += subtotal;

      itensInseridos.push({
        livro_id: livro.id,
        titulo: livro.titulo,
        quantide: item.quantidade,
        preco_venda: livro.preco,
        subtotal: subtotal.toFixed(2),
      });
    }

    await cliente.query("COMMIT");

    return {
      ...pedido,
      valor_total: valorTotal.toFixed(2),
      itens: itensInseridos,
    };
  } catch (error) {
    await cliente.query("ROLLBACK");
    throw error;
  } finally {
    cliente.release();
  }
}

export async function buscarPedidoPorId(id) {
  const pedidoResult = await pool.query(
    `SELECT
       p.id,
       p.cliente_id,
       c.nome AS cliente_nome,
       p.data_pedido,
       p.status
     FROM pedido p
     JOIN cliente c ON c.id = p.cliente_id
     WHERE p.id = $1`,
    [id],
  );

  if (pedidoResult.rows.length === 0) {
    return null;
  }

  const itensResult = await pool.query(
    `SELECT
       ip.livro_id,
       l.titulo,
       ip.quantidade,
       ip.preco_venda,
       (ip.quantidade * ip.preco_venda) AS subtotal
     FROM itens_pedido ip
     JOIN livro l ON l.id = ip.livro_id
     WHERE ip.pedido_id = $1`,
    [id],
  );

  const valorTotal = itensResult.rows.reduce(
    (acc, item) => acc + Number(item.subtotal),
    0,
  );

  return {
    ...pedidoResult.rows[0],
    valor_total: valorTotal.toFixed(2),
    itens: itensResult.rows,
  };
}
