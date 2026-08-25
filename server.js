// ==========================================
// ไฟล์ server.js (ระบบดึงผลสด + หน้าเว็บ Four Tiger ในตัวเดียว)
// ==========================================
const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const cors = require('cors');

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 3000;

app.use(cors());

// โครงสร้างดักข้อมูลผลไพ่สดจาก Proxy คาสิโน
let baccaratStore = {
    "D01": {
        provider: "SA", code: "D01", name: "SA บาคาร่า D01", shoe: "10", roundNum: 48,
        stats: { b: 23, p: 20, t: 4, bp: 5, pp: 4 },
        history: ["B","B","P","B","B","B","P","P","T","B","B","P","P","B","P","B","B","B","P","B","P","B","B","P","P","B","B","B","P","T","T","T","P","B","P","B","B","P","B","B","P","P","P","P","P"]
    }
};

// API Endpoint ส่งค่าให้หน้าเว็บเรา
app.get('/api/live', (req, res) => {
    res.json(Object.values(baccaratStore));
});

// หน้า UI Four Tiger ที่ก๊อปปี้โครงสร้างมาทั้งหมด
app.get('/', (req, res) => {
    res.send(`
<!DOCTYPE html>
<html lang="th">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
    <title>My Four Tiger Clone Hub</title>
    <style>
        :root { --bg: #060911; --card: #0f172a; --blue: #2563eb; --red: #dc2626; --green: #16a34a; --gold: #d97706; }
        * { box-sizing: border-box; }
        body { font-family: sans-serif; background: var(--bg); color: #fff; margin: 0; padding: 8px; }
        .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #1e293b; padding-bottom: 8px; margin-bottom: 10px; }
        .title { color: #38bdf8; font-weight: bold; font-size: 14px; }
        .grid { display: flex; flex-direction: column; gap: 8px; }
        .card { background: var(--card); border-radius: 8px; border: 1px solid #1e293b; padding: 8px; }
        .card-top { display: flex; justify-content: space-between; margin-bottom: 6px; font-size: 12px; }
        .code { background: var(--blue); padding: 2px 6px; border-radius: 4px; font-weight: bold; }
        .stats { display: flex; justify-content: space-around; font-size: 10px; background: #060911; padding: 4px; border-radius: 4px; margin-bottom: 6px; }
        .roadmap { background: #000; border: 1px solid #1e293b; padding: 4px; display: flex; overflow-x: auto; border-radius: 4px; }
        .bead-grid { display: grid; grid-template-rows: repeat(6, 15px); grid-auto-flow: column; grid-auto-columns: 15px; gap: 2px; }
        .dot { width: 15px; height: 15px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 8px; font-weight: bold; }
        .bg-B { background: var(--red); } .bg-P { background: var(--blue); } .bg-T { background: var(--green); }
    </style>
</head>
<body>
    <div class="header">
        <div class="title">MY PRIVATE LIVE HUB</div>
        <div style="color:#22c55e; font-size:10px;">● CONNECTED</div>
    </div>
    <div class="grid" id="mainGrid"></div>
    <script>
        async function update() {
            try {
                const res = await fetch('/api/live');
                const data = await res.json();
                const grid = document.getElementById('mainGrid');
                grid.innerHTML = '';
                data.forEach(t => {
                    let beads = t.history.map(h => \`<div class="dot bg-\${h}">\${h}</div>\`).join('');
                    grid.innerHTML += \`
                        <div class="card">
                            <div class="card-top">
                                <div><span class="code">\${t.code}</span> <b>\${t.name}</b></div>
                                <span style="color:var(--gold)">Shoe \${t.shoe}-\${t.roundNum}</span>
                            </div>
                            <div class="stats">
                                <span style="color:#ef4444">B: \${t.stats.b}</span>
                                <span style="color:#60a5fa">P: \${t.stats.p}</span>
                                <span style="color:#4ade80">T: \${t.stats.t}</span>
                            </div>
                            <div class="roadmap"><div class="bead-grid">\${beads}</div></div>
                        </div>\`;
                });
            } catch(e){}
        }
        setInterval(update, 2000);
        update();
    </script>
</body>
</html>
    `);
});

server.listen(PORT, () => console.log('Server is running...'));
