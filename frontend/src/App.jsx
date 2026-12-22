import { useEffect, useState } from "react";
import { listarLivros } from "./services/api";

function App() {
  const [livros, setLivros] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    async function carregarCatalogo() {
      try {
        const dados = await listarLivros();
        setLivros(dados);
      } catch (err) {
        setErro(err.message);
      } finally {
        setCarregando(false);
      }
    }

    carregarCatalogo();
  }, []);

  return (
    <main
      style={{
        maxWidth: "900px",
        margin: "0 auto",
        padding: "24px",
        fontFamily: "sans-serif",
      }}
    >
      <h1>Livraria MVP</h1>

      {carregando && <p>Carregando catálogo...</p>}
      {erro && <p style={{ color: "crimson" }}>{erro}</p>}

      {!carregando && !erro && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
            gap: "16px",
          }}
        >
          {livros.map((livro) => (
            <article
              key={livro.id}
              style={{
                border: "1px solid #ddd",
                borderRadius: "8px",
                padding: "16px",
              }}
            >
              <h2 style={{ marginTop: 0, fontSize: "18px" }}>{livro.titulo}</h2>
              <p>
                <strong>Preço:</strong> R$ {Number(livro.preco).toFixed(2)}
              </p>
              <p>
                <strong>Estoque:</strong> {livro.estoque} unidade(s)
              </p>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}

export default App;
