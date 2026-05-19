# blog-platform-nodejs
A full-stack blogging platform built with Node.js, Express, and PostgreSQL featuring post creation, comments, and user authentication.
## 🗄️ Database Configuration

Before running the application, create the database and tables in PostgreSQL:

1. Create the Database:
```sql
CREATE DATABASE blog_db;
-- Connect to blog_db and run:

CREATE TABLE users (
    id SERIAL PRIMARY KEY, 
    username VARCHAR(100) UNIQUE NOT NULL, 
    password TEXT NOT NULL
);

CREATE TABLE posts (
    id SERIAL PRIMARY KEY, 
    title VARCHAR(255) NOT NULL, 
    content TEXT NOT NULL, 
    author_id INT REFERENCES users(id), 
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE comments (
    id SERIAL PRIMARY KEY, 
    post_id INT REFERENCES posts(id) ON DELETE CASCADE, 
    user_id INT REFERENCES users(id), 
    comment_text TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
