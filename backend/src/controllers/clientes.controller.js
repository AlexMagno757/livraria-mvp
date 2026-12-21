import { listarClientes, criarCliente } from "../services/clientes.service.js";

export async function listar(req, res) {
  try {
    const clientes = await listarClientes();
    res.json(clientes);
  } catch (error) {
    console.error("Erro ao listar clientes:", error);
    res.status(500).json({ erro: "Erro interno ao buscar clientes." });
  }
}

export async function criar(req, res) {
  try {
    const { nome, email, cpf } = req.body;

    if (!nome || !email || !cpf) {
      return res
        .status(400)
        .json({ erro: "Nome, e-mail e CPF são obrigatórios." });
    }

    const cpfLimpo = String(cpf).replace(/\D/g, "");
    if (cpfLimpo.length !== 11) {
      return res
        .status(400)
        .json({ erro: "CPF deve conter exatamente 11 dígitos numéricos." });
    }

    const novoCliente = await criarCliente({
      nome: String(nome).trim(),
      email: String(email).trim().toLowerCase(),
      cpf: cpfLimpo,
    });

    res.status(201).json(novoCliente);
  } catch (error) {
    if (error.code == "23505") {
      return res.status(409).json({ erro: "E-mail ou CPF já cadastrado." });
    }

    if (error.code == "23514") {
      return res
        .status(400)
        .json({ erro: "Formato de e-mail ou CPF inválido." });
    }

    console.error("Erro ao criar cliente:", error);
    res.status(500).json({ erro: "Erro interno ao cadastrar cliente." });
  }
}
