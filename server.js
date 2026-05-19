const express = require('express');
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
const session = require('express-session');
const bodyParser = require('body-parser');

const app = express();
const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'blog_db',
    password: 'Pradheeksha', // Unga PostgreSQL password-a inga check pannikonga
    port: 5432,
});

app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(session({ secret: 'blog-secret', resave: false, saveUninitialized: true }));

// Middleware to check login
const isAuthenticated = (req, res, next) => {
    if (req.session.userId) return next();
    res.redirect('/login');
};

// 🏠 HOMEPAGE - View all posts
app.get('/', async (req, res) => {
    try {
        const result = await pool.query('SELECT posts.*, users.username FROM posts JOIN users ON posts.author_id = users.id ORDER BY created_at DESC');
        res.render('index', { posts: result.rows, user: req.session.username });
    } catch (err) {
        res.render('index', { posts: [], user: req.session.username });
    }
});

app.get('/login', (req, res) => res.render('login'));

app.post('/register', async (req, res) => {
    const { username, password } = req.body;
    const hashed = await bcrypt.hash(password, 10);
    try {
        await pool.query('INSERT INTO users (username, password) VALUES ($1, $2)', [username, hashed]);
        res.redirect('/login');
    } catch (e) { res.send("User already exists!"); }
});

app.post('/login', async (req, res) => {
    const { username, password } = req.body;
    const user = await pool.query('SELECT * FROM users WHERE username = $1', [username]);
    if (user.rows.length > 0 && await bcrypt.compare(password, user.rows[0].password)) {
        req.session.userId = user.rows[0].id;
        req.session.username = user.rows[0].username;
        res.redirect('/');
    } else { res.send("Invalid credentials!"); }
});

// 📝 CREATE POST
app.post('/create-post', isAuthenticated, async (req, res) => {
    const { title, content } = req.body;
    await pool.query('INSERT INTO posts (title, content, author_id) VALUES ($1, $2, $3)', [title, content, req.session.userId]);
    res.redirect('/');
});

// 🗑️ DELETE POST
app.post('/delete-post/:id', isAuthenticated, async (req, res) => {
    await pool.query('DELETE FROM posts WHERE id = $1 AND author_id = $2', [req.params.id, req.session.userId]);
    res.redirect('/');
});

// 💬 VIEW POST & COMMENTS
app.get('/post/:id', async (req, res) => {
    const post = await pool.query('SELECT posts.*, users.username FROM posts JOIN users ON posts.author_id = users.id WHERE posts.id = $1', [req.params.id]);
    const comments = await pool.query('SELECT comments.*, users.username FROM comments JOIN users ON comments.user_id = users.id WHERE post_id = $1 ORDER BY created_at ASC', [req.params.id]);
    res.render('post-details', { post: post.rows[0], comments: comments.rows, user: req.session.username });
});

// ➕ ADD COMMENT
app.post('/add-comment/:id', isAuthenticated, async (req, res) => {
    await pool.query('INSERT INTO comments (post_id, user_id, comment_text) VALUES ($1, $2, $3)', [req.params.id, req.session.userId, req.body.comment]);
    res.redirect('/post/' + req.params.id);
});

app.get('/logout', (req, res) => { req.session.destroy(); res.redirect('/'); });

app.listen(3000, () => console.log('🚀 Blog running at http://localhost:3000'));