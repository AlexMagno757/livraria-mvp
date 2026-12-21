BEGIN;

INSERT INTO editora (nome) VALUES
    ('Novatec'),
    ('Alta Books');

INSERT INTO autor (nome) VALUES
    ('Aditya Bhargava'),
    ('Robert C. Martin'),
    ('Martin Kleppmann');

INSERT INTO categoria (nome) VALUES
    ('Programação'),
    ('Algoritmos'),
    ('Arquitetura de Software');

INSERT INTO livro (editora_id, titulo, preco, estoque) VALUES
    (1, 'Entendendo Algoritmos', 64.50, 10),
    (2, 'Código Limpo', 89.90, 7),
    (1, 'Designing Data-Intensive Applications', 149.90, 4);

INSERT INTO livro_autor (livro_id, autor_id) VALUES
    (1, 1), -- Entendendo Algoritmos -> Aditya Bhargava
    (2, 2), -- Código Limpo -> Robert C. Martin
    (3, 3); -- Designing Data-Intensive Applications -> Martin 

INSERT INTO livro_categoria (livro_id, categoria_id) VALUES
    (1, 1), -- Entendendo Algoritmos -> Programação
    (1, 2), -- Entendendo Algoritmos -> Algoritmos
    (2, 1), -- Código Limpo -> Programação
    (2, 3), -- Código Limpo -> Arquitetura de Software
    (3, 3); -- Designing Data-Intensive Applications -> Arquitetura de Software

INSERT INTO cliente (nome, email, cpf) VALUES
    ('João Silva', 'joao.silva@email.com', '12345678901');

COMMIT;