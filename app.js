require('dotenv').config();
const express = require('express');
const mysql = require('mysql2');
const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
});

db.connect(err => {
  if (err) { console.error('Lỗi kết nối DB:', err); return; }
  console.log('Đã kết nối Amazon RDS thành công!');
  db.query(`CREATE TABLE IF NOT EXISTS items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL
  )`);
});

app.get('/', (req, res) => {
  db.query('SELECT * FROM items', (err, results) => {
    if (err) return res.status(500).send(err.message);
    const list = results.map(r => `<li>${r.id} - ${r.name}</li>`).join('');
    res.send(`
      <h2>Ứng dụng Cloud Project (EC2 + RDS + ALB)</h2>
      <form method="POST" action="/add">
        <input name="name" placeholder="Nhập tên mục mới..." required />
        <button type="submit">Thêm</button>
      </form>
      <ul>${list}</ul>
    `);
  });
});

app.post('/add', (req, res) => {
  db.query('INSERT INTO items (name) VALUES (?)', [req.body.name], () => res.redirect('/'));
});

app.listen(3000, () => console.log('Server đang chạy ở cổng 3000'));