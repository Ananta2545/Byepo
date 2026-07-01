require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const authRoutes = require('./routes/auth');
const orgRoutes = require('./routes/organizations');
const flagRoutes = require('./routes/flags');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

app.use('/super-admin', express.static(path.join(__dirname, '..', 'frontend', 'super-admin')));
app.use('/admin', express.static(path.join(__dirname, '..', 'frontend', 'admin')));
app.use('/user', express.static(path.join(__dirname, '..', 'frontend', 'user')));

app.use('/api/auth', authRoutes);
app.use('/api/organizations', orgRoutes);
app.use('/api/flags', flagRoutes);

app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Feature Flag Management System</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 60px auto; padding: 0 20px; background-color: #f6f8fa; color: #24292f; }
        .container { background-color: #ffffff; padding: 32px; border-radius: 6px; border: 1px solid #d0d7de; }
        h2 { margin-top: 0; font-size: 24px; font-weight: 600; border-bottom: 1px solid #hsla(210,18%,87%,1); padding-bottom: 8px; }
        .links { margin-top: 24px; display: flex; flex-direction: column; gap: 12px; }
        a { display: block; padding: 12px 16px; background-color: #f6f8fa; color: #0969da; text-decoration: none; border-radius: 6px; border: 1px solid #d0d7de; font-weight: 500; font-size: 14px; }
        a:hover { background-color: #f3f4f6; text-decoration: underline; }
        .desc { font-size: 14px; color: #57606a; margin-top: 24px; }
      </style>
    </head>
    <body>
      <div class="container">
        <h2>Feature Flag Management</h2>
        <div class="links">
          <a href="/super-admin">Super Admin Panel</a>
          <a href="/admin">Organization Admin Panel</a>
          <a href="/user">User Dashboard (Check Flags)</a>
        </div>
        <p class="desc">Select a portal above to manage or view feature flags.</p>
      </div>
    </body>
    </html>
  `);
});

const { getDb } = require('./db');
getDb().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Super Admin: http://localhost:${PORT}/super-admin`);
    console.log(`Admin Panel: http://localhost:${PORT}/admin`);
    console.log(`User Panel:  http://localhost:${PORT}/user`);
  });
});
