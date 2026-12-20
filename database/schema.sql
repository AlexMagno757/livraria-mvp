BEGIN;

CREATE TABLE cliente (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome        VARCHAR(150) NOT NULL,
    email       VARCHAR(255) NOT NULL,
    cpf         CHAR(11)     NOT NULL,
    ativo       BOOLEAN      NOT NULL DEFAULT TRUE,
    criado_em   TIMESTAMPTZ  NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_cliente_email UNIQUE (email),
    CONSTRAINT uq_cliente_cpf   UNIQUE (cpf),
    CONSTRAINT chk_cliente_cpf_formato CHECK (cpf ~ '^[0-9]{11}$'),
    CONSTRAINT chk_cliente_email_formato CHECK (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$')
);

CREATE TABLE editora (
	id		  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
	nome      VARCHAR(150) NOT NULL,
    ativo     BOOLEAN      NOT NULL DEFAULT TRUE,
    criado_em TIMESTAMPTZ  NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_editora_nome UNIQUE (nome)
);

CREATE TABLE autor (
    id        BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome      VARCHAR(150) NOT NULL,
    criado_em TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE categoria (
    id        BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome      VARCHAR(100) NOT NULL,
    ativo     BOOLEAN      NOT NULL DEFAULT TRUE,

    CONSTRAINT uq_categoria_nome UNIQUE (nome)
);

CREATE TABLE livro (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    editora_id  BIGINT         NOT NULL,
    titulo      VARCHAR(255)   NOT NULL,
    preco       NUMERIC(10, 2) NOT NULL,
    estoque     INTEGER        NOT NULL DEFAULT 0,
    ativo       BOOLEAN        NOT NULL DEFAULT TRUE,
    criado_em   TIMESTAMPTZ    NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_livro_editora
        FOREIGN KEY (editora_id)
        REFERENCES editora (id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT chk_livro_preco_positivo   CHECK (preco > 0),
    CONSTRAINT chk_livro_estoque_nao_neg  CHECK (estoque >= 0)
);	

CREATE TABLE pedido (
    id           BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    cliente_id   BIGINT      NOT NULL,
    data_pedido  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    status       VARCHAR(20) NOT NULL DEFAULT 'PENDENTE',

    CONSTRAINT fk_pedido_cliente
        FOREIGN KEY (cliente_id)
        REFERENCES cliente (id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT chk_pedido_status
        CHECK (status IN ('PENDENTE', 'PAGO', 'ENVIADO', 'ENTREGUE', 'CANCELADO'))
);

CREATE TABLE livro_autor (
    livro_id BIGINT NOT NULL,
    autor_id BIGINT NOT NULL,

    CONSTRAINT pk_livro_autor PRIMARY KEY (livro_id, autor_id),

    CONSTRAINT fk_livro_autor_livro
        FOREIGN KEY (livro_id)
        REFERENCES livro (id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT fk_livro_autor_autor
        FOREIGN KEY (autor_id)
        REFERENCES autor (id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
);

CREATE TABLE livro_categoria (
    livro_id     BIGINT NOT NULL,
    categoria_id BIGINT NOT NULL,

    CONSTRAINT pk_livro_categoria PRIMARY KEY (livro_id, categoria_id),

    CONSTRAINT fk_livro_categoria_livro
        FOREIGN KEY (livro_id)
        REFERENCES livro (id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT fk_livro_categoria_categoria
        FOREIGN KEY (categoria_id)
        REFERENCES categoria (id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
);

CREATE TABLE itens_pedido (
    pedido_id   BIGINT         NOT NULL,
    livro_id    BIGINT         NOT NULL,
    quantidade  INTEGER        NOT NULL,
    preco_venda NUMERIC(10, 2) NOT NULL,

    CONSTRAINT pk_itens_pedido PRIMARY KEY (pedido_id, livro_id),

    CONSTRAINT fk_itens_pedido_pedido
        FOREIGN KEY (pedido_id)
        REFERENCES pedido (id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT fk_itens_pedido_livro
        FOREIGN KEY (livro_id)
        REFERENCES livro (id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT chk_itens_pedido_quantidade  CHECK (quantidade > 0),
    CONSTRAINT chk_itens_pedido_preco_venda CHECK (preco_venda > 0)
);

CREATE INDEX idx_livro_editora_id       ON livro (editora_id);
CREATE INDEX idx_pedido_cliente_id      ON pedido (cliente_id);
CREATE INDEX idx_itens_pedido_livro_id  ON itens_pedido (livro_id);

COMMIT;

