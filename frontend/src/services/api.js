const API_URL = "http://localhost:3000";

export async function listarLivros() {
  const response = await fetch(`${API_URL}/livros`);

  if (!response.ok) {
    throw new Error("Não foi possível carregar o catálogo de livros.");
  }

  return response.json();
}
