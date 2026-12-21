import { criarPedido, buscarPedidoPorId } from "../services/pedidos.service.js";

export async function criar(req, res) {
  try {
    const clienteId = Number(req.body.cliente_id);
    const { itens } = req.body;

    if (!Number.isInteger(clienteId) || clienteId <= 0) {
      return res.status(400).json({ erro: "cliente_id inválido." });
    }

    if (!Array.isArray(itens) || itens.length === 0) {
      return res
        .status(400)
        .json({ erro: "O pedido deve conter ao menos um item." });
    }

    const livrosVistos = new Set();
    const itensValidados = [];

    for (const item of itens) {
      const livroId = Number(item.livro_id);
      const quantidade = Number(item.quantidade);

      if (!Number.isInteger(livroId) || livroId <= 0) {
        return res
          .status(400)
          .json({ erro: "Cada item deve ter um livro_id inteiro positivo." });
      }

      if (!Number.isInteger(quantidade) || quantidade <= 0) {
        return res
          .status(400)
          .json({
            erro: "Cada item deve ter uma quantidade inteira positiva.",
          });
      }

      if (livrosVistos.has(livroId)) {
        return res
          .status(400)
          .json({ erro: `Livro ID ${livroId} repetido no pedido.` });
      }

      livrosVistos.add(livroId);
      itensValidados.push({ livro_id: livroId, quantidade });
    }

    const novoPedido = await criarPedido({
      cliente_id: clienteId,
      itens: itensValidados,
    });

    res.status(201).json(novoPedido);
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({ erro: error.message });
    }

    console.error("Erro ao criar pedido:", error);
    res.status(500).json({ erro: "Erro interno ao criar pedido." });
  }
}

export async function buscarPorId(req, res) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ erro: "ID do pedido inválido." });
    }

    const pedido = await buscarPedidoPorId(id);

    if (!pedido) {
      return res.status(404).json({ erro: "Pedido não encontrado." });
    }

    res.json(pedido);
  } catch (error) {
    console.error("Erro ao buscar pedido por ID:", error);
    res.status(500).json({ erro: "Erro interno ao buscar pedido." });
  }
}
