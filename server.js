const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();

// Use an absolute path for the database to keep it safe in the cloud
const DATA_FILE = path.join(__dirname, 'database.json');

// --- MIDDLEWARE ---
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// --- DATABASE UTILITIES ---
const getStudentsFromDB = () => {
    if (!fs.existsSync(DATA_FILE)) return [];
    try {
        const data = fs.readFileSync(DATA_FILE);
        return JSON.parse(data);
    } catch (err) {
        return [];
    }
};

const saveToDB = (students) => {
    fs.writeFileSync(DATA_FILE, JSON.stringify(students, null, 2));
};

// --- PAGE ROUTES (Navigation) ---

// 1. Home Page Fix: Explicitly send index.html when someone visits "/"
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// 2. Route to show the "Add Student" page
app.get('/add-page', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'add.html'));
});

// 3. Route to show the "Search" page
app.get('/search-page', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'search.html'));
});

// 4. Route to show the "Database View" page
app.get('/view-students', (req, res) => {
    const students = getStudentsFromDB();
    let rows = students.map(s => `
        <tr>
            <td>${s.name}</td>
            <td>${s.roll}</td>
            <td>${s.gpa}</td>
            <td><a href="/delete/${s.id}" class="btn-delete">Delete</a></td>
        </tr>`).join('');

    res.send(`
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Database - Registration Portal</title>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap" rel="stylesheet">
    <style>
        :root { 
            --bg-light: #f2ede4; --bg-tan: #e0d5c5; --slate-blue: #5b707a; 
            --text-dark: #1e293b; --white: #ffffff; --danger-red: #e11d48;
        }
        body { font-family: 'Inter', sans-serif; background-color: var(--bg-light); margin: 0; color: var(--text-dark); }
        nav { background: var(--slate-blue); padding: 18px 8%; display: flex; justify-content: space-between; align-items: center; }
        .nav-brand { color: var(--bg-light); font-weight: 700; font-size: 1.2rem; text-decoration: none; }
        nav div a { color: var(--bg-tan); text-decoration: none; margin-left: 25px; font-size: 0.9rem; font-weight: 600; }
        .container { max-width: 900px; margin: 60px auto; background: var(--white); padding: 40px; border-radius: 20px; border: 1px solid var(--bg-tan); box-shadow: 0 4px 20px rgba(0,0,0,0.04); }
        h2 { text-align: center; font-weight: 800; margin-bottom: 30px; letter-spacing: -1px; }
        table { width: 100%; border-collapse: collapse; }
        th { background: var(--bg-tan); color: var(--slate-blue); padding: 15px; text-align: left; font-weight: 700; text-transform: uppercase; font-size: 0.8rem; }
        td { padding: 15px; border-bottom: 1px solid var(--bg-light); font-size: 0.95rem; }
        .btn-delete { color: var(--danger-red); text-decoration: none; font-weight: 700; font-size: 0.85rem; text-transform: uppercase; }
        footer { background: var(--slate-blue); color: var(--bg-tan); padding: 60px 8% 40px; margin-top: 100px; }
        .footer-branding h2 { color: var(--white); margin: 0; font-size: 1.5rem; }
        .footer-bottom { margin-top: 50px; padding-top: 25px; border-top: 1px solid rgba(255,255,255,0.1); display: flex; justify-content: space-between; font-size: 0.85rem; opacity: 0.7; }
    </style>
</head>
<body>
    <nav>
        <a href="/" class="nav-brand">Registration Portal</a>
        <div><a href="/">Home</a><a href="/add-page">Add Student</a><a href="/search-page">Search</a><a href="/view-students">Database</a></div>
    </nav>
    <div class="container">
        <h2>Student Records Database</h2>
        <table>
            <thead><tr><th>Name</th><th>Roll Number</th><th>GPA</th><th>Action</th></tr></thead>
            <tbody>
                ${rows || '<tr><td colspan="4" style="text-align:center;">No students found.</td></tr>'}
            </tbody>
        </table>
        <br><a href="/" style="color: var(--slate-blue); text-decoration: none; font-weight: 600;">← Back to Dashboard</a>
    </div>
    <footer>
        <div class="footer-container"><div class="footer-branding"><h2>Registration Portal</h2><p>Secure student data management.</p></div></div>
        <div class="footer-bottom"><div>&copy; 2026 Student Management System</div></div>
    </footer>
</body>
</html>
    `);
});

// --- FUNCTIONAL ROUTES (Logic) ---

app.post('/add-student', (req, res) => {
    const students = getStudentsFromDB();
    const newStudent = { 
        id: Date.now(), 
        name: req.body.name, 
        roll: req.body.roll, 
        gpa: req.body.gpa 
    };
    students.push(newStudent);
    saveToDB(students);
    res.redirect('/view-students');
});

app.get('/delete/:id', (req, res) => {
    let students = getStudentsFromDB();
    students = students.filter(s => s.id != req.params.id);
    saveToDB(students);
    res.redirect('/view-students');
});

app.get('/search', (req, res) => {
    const students = getStudentsFromDB();
    const result = students.find(s => s.roll === req.query.roll);

    const head = `
        <head>
            <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;700&display=swap" rel="stylesheet">
            <style>
                body { font-family: 'Inter', sans-serif; background: #f2ede4; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; }
                .card { background: white; padding: 40px; border-radius: 20px; box-shadow: 0 10px 30px rgba(0,0,0,0.05); text-align: center; border: 1px solid #e0d5c5; max-width: 400px; }
                h1 { margin-top: 0; color: #5b707a; }
                .btn { display: inline-block; margin-top: 20px; padding: 12px 25px; background: #5b707a; color: white; text-decoration: none; border-radius: 8px; font-weight: 600; }
            </style>
        </head>`;

    if (result) {
        res.send(`
            ${head}
            <div class="card">
                <h1 style="color: #2ecc71;">Record Found</h1>
                <p><strong>Name:</strong> ${result.name}</p>
                <p><strong>Roll No:</strong> ${result.roll}</p>
                <p><strong>GPA:</strong> ${result.gpa}</p>
                <a href="/search-page" class="btn">Search Again</a>
            </div>`);
    } else {
        res.send(`
            ${head}
            <div class="card">
                <h1 style="color: #e11d48;">Not Found</h1>
                <p>Roll Number "<strong>${req.query.roll}</strong>" is not in our database.</p>
                <a href="/search-page" class="btn">Try Again</a>
            </div>`);
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 SYSTEM READY: Port ${PORT}`);
});