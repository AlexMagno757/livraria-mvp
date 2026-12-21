import { listarLivros, buscarLivroPorId } from "../services/livros.service.js";

export async function listar(req, res) {
  try {
    const livros = await listarLivros();
    res.json(livros);
  } catch (error) {
    console.error("Erro ao listar livros:", error);
    res.status(500).json({ erro: "Erro interno ao buscar livros." });
  }
}

export async function buscarPorId(req, res) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ erro: "ID do livro inválido." });
    }

    const livro = await buscarLivroPorId(id);

    if (!livro) {
      return res.status(404).json({ erro: "Livro não encontrado." });
    }
    res.json(livro);
  } catch (error) {
    console.error("Erro ao buscar livro por ID:", error);
    res.status(500).json({ erro: "Erro interno ao buscar livro." });
  }
}
