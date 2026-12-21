import express from "express";
import cors from "cors";
import "dotenv/config";
import pool from "./config/db.js";
import livrosRoutes from "./routes/livros.routes.js";
import clientesRoutes from "./routes/clientes.routes.js";
import pedidosRoutes from "./routes/pedidos.routes.js";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors()); // use: registra middlewares para interceptar as requisições HTTP antes de chegar às rotas.
app.use(express.json()); // Le a stream de texto das requisições que chagam com JSON e converte para objeto js e disponibliza em req.body

// Rota de saúde para testar API + Banco
// get(caminho, funcaoCallBack)
app.get("/health", async (req, res) => {
  // => função sem nome e os parametros sao req e res
  try {
    const result = await pool.query("SELECT NOW() AS hora_banco");
    res.json({
      status: "ok",
      banco: "conectado",
      hora_banco: result.rows[0].hora_banco,
    });
  } catch (error) {
    console.error("Erro ao conectar no banco:", error);
    res.status(500).json({
      status: "erro",
      mensagem: "Não foi possível conectar ao banco de dados.",
    });
  }
});

// Rotas da API
app.use("/livros", livrosRoutes);
app.use("/clientes", clientesRoutes);
app.use("/pedidos", pedidosRoutes);

app.listen(PORT, () => {
  // listen pede ao SO para abrir e escutar a porta TCP
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
