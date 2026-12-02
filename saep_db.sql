CREATE DATABASE IF NOT EXISTS saep_db;

USE saep_db;

CREATE TABLE IF NOT EXISTS usuario (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    login VARCHAR(50) NOT NULL UNIQUE,
    senha VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS tutor (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(150) NOT NULL,
    cpf VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS pet (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    tutorId INT NOT NULL,
    FOREIGN KEY (tutorId) REFERENCES tutor(id)
);

CREATE TABLE IF NOT EXISTS agendamento (
    id INT AUTO_INCREMENT PRIMARY KEY,
    data DATETIME NOT NULL,
    usuarioId INT NOT NULL,
    petId INT NOT NULL,
    FOREIGN KEY (usuarioId) REFERENCES usuario(id),
    FOREIGN KEY (petId) REFERENCES pet(id)
);

INSERT IGNORE INTO usuario (id, nome, login, senha) VALUES
(1, 'Ana Silva', 'ana', '$2b$10$98tPAG6bQojLNg6TjZ/ere5XkLrKjSuUcMbgrSx1a113BGPCA2KM.'),
(2, 'Maria Silva', 'maria', '$2b$10$bBcbuh.ctbcDimlGwln7wef.G0uaXDQTTzTplglhKHpOfGIeuCHYu'),
(3, 'Bruno Oliveira', 'bruno', '$2b$10$n25sJkYJmqWtiwV4gep8Lu0yCBkr9wQiz8XDG7ZDR4dd4bV3RbZNm');

INSERT IGNORE INTO tutor (id, nome, cpf) VALUES
(1, 'Jair Silva', 'YMWkCbj2ovWXmoDi:E31MC1+tCE43roYK5E4F4A==:GPdWYutEghnJPfWQdkg='),
(2, 'Mariana Campos', 'VLYvDpX3kNYC0qbW:VFucJf7xlEPVYKmrgbJw6A==:H4Vwn/OlByqCxSyjV8E='),
(3, 'Carolina Machado', 'NqGl02Z98OpkN3qn:wPOqvL5Dn8MBNcGXZTctTQ==:h4X5PVzRKEI59poPHJk=');

INSERT IGNORE INTO pet (id, nome, tutorId) VALUES
(1, 'Thor', 1),
(2, 'Luna', 2),
(3, 'Mel', 3);

INSERT IGNORE INTO agendamento (id, data, usuarioId, petId) VALUES
(1, '2030-03-10 09:00:00', 1, 1),
(2, '2030-03-11 10:30:00', 2, 2),
(3, '2030-03-12 14:00:00', 3, 3);
