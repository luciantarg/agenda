CREATE DATABASE IF NOT EXISTS agenda
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE agenda;

-- Um contato tem nome e sobrenome.
CREATE TABLE IF NOT EXISTS contatos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(80) NOT NULL,
  sobrenome VARCHAR(120) NOT NULL,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_contatos_nome (nome)
);

-- Desafio extra: um contato pode ter vários telefones.
CREATE TABLE IF NOT EXISTS telefones (
  id INT AUTO_INCREMENT PRIMARY KEY,
  contato_id INT NOT NULL,
  numero VARCHAR(20) NOT NULL,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_telefones_contato
    FOREIGN KEY (contato_id) REFERENCES contatos(id)
    ON DELETE CASCADE
);
