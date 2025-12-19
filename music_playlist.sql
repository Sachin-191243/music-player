-- Music Playlist Database Schema
-- Compatible with MySQL 8+

CREATE DATABASE IF NOT EXISTS music_playlist;
USE music_playlist;

-- -----------------------------
-- SONGS TABLE
-- -----------------------------
DROP TABLE IF EXISTS songs;

CREATE TABLE songs (
  song_id INT NOT NULL AUTO_INCREMENT,
  title VARCHAR(100) NOT NULL,
  artist VARCHAR(100) NOT NULL,
  filename VARCHAR(255) NOT NULL UNIQUE,
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (song_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Insert sample songs
INSERT INTO songs (title, artist, filename) VALUES
('Shape of You','Ed Sheeran','shape_of_you.mp3'),
('Perfect','Ed Sheeran','perfect.mp3'),
('Believer','Imagine Dragons','believer.mp3'),
('Thunder','Imagine Dragons','thunder.mp3'),
('Blinding Lights','The Weeknd','blinding_lights.mp3'),
('Levitating','Dua Lipa','levitating.mp3');

-- -----------------------------
-- USERS TABLE
-- -----------------------------
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  user_id INT NOT NULL AUTO_INCREMENT,
  username VARCHAR(50) NOT NULL UNIQUE,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Insert sample user
INSERT INTO users (username, email, password) VALUES
('JohnDoe','john@example.com','123456');
