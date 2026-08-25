const express = require('express');
const http = require('http');
const cors = require('cors');

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// =========================================================
// 1. DATA STORE (ฐานข้อมูลโต๊ะสดทั้งหมด)
// สามารถเพิ่ม/ลบ โต๊ะใน Array นี้ได้ตามต้องการ
// =========================================================
let tablesStore = [
    {
        code: "D01",
        name: "SA บาคาร่า D01",
        shoe: "10-48",
        history: ["B","B","P","B","B","B","P","P","T","B","B","P","P","B","P","B","B","B","P","B","P","B","B","P","P","B","B","B","P","T","T","T","P","B","P","B","B","P","B","B","P","P","P","P","P"]
    },
    {
        code: "D02",
        name: "SA บาคาร่า D02",
        shoe: "08-25",
        history: ["P","P","B","P","B","B","B","T","P","P","B","B","P","B","P","P","P","B","B","B","B","P","P","B","P"]
    },
    {
        code: "P01",
        name: "PP Speed Baccarat 1",
        shoe: "12-15",
        history: ["B","P","B","B","P","T","B","P","P","B","B","B","P","P","B"]
    }
];

// =========================================================
// 2. STATS & ROADMAP ALGORITHM ENGINE (เครื่องมือคำนวณกติกา)
// =========================================================

// ฟังก์ชันคำนวณสถิติละเอียด (B, P, T, BP, PP)
function calculateStats(history) {
    let b = 0, p = 0, t = 0, bp = 0, pp = 0;
    history.forEach(item => {
        let code = typeof item === 'string' ? item : item.result;
        if (code === 'B') b++;
        else if (code === 'P') p++;
        else if (code === 'T') t++;
        
        // ตรวจสอบไพ่คู่ (กรณีส่ง Object มา)
        if (typeof item === 'object') {
            if (item.bankerPair) bp++;
            if (item.playerPair) pp++;
        }
    });
    return { b, p, t, bp, pp };
}

// ฟังก์ชันคำนวณ Big Road (ตารางวงแหวนสายมังกร + เส้นTie)
function generateBigRoad(history) {
    let matrix = Array(6).fill(null).map(() => Array(40).fill(null));
    let col = 0;
    let row = 0;
    let lastWinner = null;
    let lastCell = null;

    history.forEach((item) => {
        let res = typeof item === 'string' ? item : item.result;
        
        if (res === 'T') {
            if (lastCell) {
                lastCell.ties = (lastCell.ties || 0) + 1;
            }
            return;
        }

        if (lastWinner === null) {
            matrix[row][col] = { type: res, ties: 0 };
            lastCell = matrix[row][col];
            lastWinner = res;
        } else if (res === lastWinner) {
            if (row + 1 < 6 && !matrix[row + 1][col]) {
                row++;
            } else {
                col++; // สายมังกรหักเลี้ยวขวา
            }
            matrix[row][col] = { type: res, ties: 0 };
            lastCell = matrix[row][col];
        } else {
            col++;
            row = 0;
            while (col < 40 && matrix[row][col]) {
                col++;
            }
            if (col < 40) {
                matrix[row][col] = { type: res, ties: 0 };
                lastCell = matrix[row][col];
            }
            lastWinner = res;
        }
    });
    return matrix;
}

// REST API ดึงผลสดไปใช้ภายนอก
app.get('/api/baccarat/live', (req, res) => {
    const formatted = tablesStore.map(t => ({
        ...t,
        stats: calculateStats(t.history),
        bigRoadMatrix: generateBigRoad(t.history)
    }));
    res.json(formatted);
});

// REST API รับข้อมูลอัปเดตจาก Bot/WebSocket เพื่อเปลี่ยนไพ่สด
app.post('/api/update-table', (req, res) => {
    const { tableCode, newResult } = req.body; // newResult = "B", "P", หรือ "T"
    let table = tablesStore.find(t => t.code === tableCode);
    if (table) {
        table.history.push(newResult);
        res.json({ status: "success", message: `Updated ${tableCode}` });
    } else {
        res.status(404).json({ status: "error", message: "Table not found" });
    }
});

// =========================================================
// 3. FRONTEND DASHBOARD UI (สไตล์คาสิโนสดเต็มรูปแบบ)
// =========================================================
app.get('/', (req, res) => {
    res.send(`
<!DOCTYPE html>
<html lang="th">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
    <title>FULL BACCARAT LIVE HUB</title>
    <style>
        :root {
            --bg-main: #060911;
            --card-bg: #0b1120;
            --card-border: #1e293b;
            --blue: #1d4ed8;
            --red: #dc2626;
            --green: #16a34a;
            --gold: #d97706;
            --sub-text: #94a3b8;
        }
        * { box-sizing: border-box; }
        body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: var(--bg-main); color: #fff; margin: 0; padding: 8px; }
        
        .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--card-border); padding-bottom: 8px; margin-bottom: 10px; }
        .title { color: #38bdf8; font-weight: bold; font-size: 13px; text-transform: uppercase; letter-spacing: 0.5px; }
        .status { color: #22c55e; font-size: 10px; font-weight: bold; display: flex; align-items: center; gap: 4px; }
        .dot { width: 6px; height: 6px; background: #22c55e; border-radius: 50%; box-shadow: 0 0 6px #22c55e; }

        .game-grid { display: flex; flex-direction: column; gap: 10px; }
        .table-card { background: var(--card-bg); border-radius: 8px; border: 1px solid var(--card-border); padding: 8px; }
        
        .card-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; }
        .tag-code { background: var(--blue); color: #fff; padding: 2px 6px; border-radius: 4px; font-size: 10px; font-weight: bold; }
        .table-name { font-size: 12px; font-weight: bold; color: #e2e8f0; margin-left: 4px; }
        .round-info { font-size: 10px; color: var(--gold); background: #060911; padding: 2px 6px; border-radius: 4px; border: 1px solid var(--card-border); }

        /* แถบสถิติครบทั้ง 5 ช่อง */
        .stats-bar { display: flex; justify-content: space-between; font-size: 10px; font-weight: bold; background: #060911; padding: 5px 8px; border-radius: 4px; margin-bottom: 8px; border: 1px solid var(--card-border); }
        .st-b { color: #ef4444; }
        .st-p { color: #60a5fa; }
        .st-t { color: #4ade80; }
        .st-pair { color: var(--sub-text); }

        /* ROADMAP DUAL CONTAINER */
        .roadmap-container { display: flex; gap: 6px; background: #000; border: 1px solid var(--card-border); border-radius: 4px; padding: 4px; overflow-x: auto; }

        /* 1. Bead Plate (ลูกปัดทึบด้านซ้าย) */
        .bead-grid { display: grid; grid-template-rows: repeat(6, 16px); grid-auto-flow: column; grid-auto-columns: 16px; gap: 2px; }
        .bead-dot { width: 16px; height: 16px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 8px; font-weight: bold; color: #fff; }
        .bg-B { background: var(--red); }
        .bg-P { background: var(--blue); }
        .bg-T { background: var(--green); }

        /* 2. Big Road (วงแหวนด้านขวา) */
        .bigroad-grid { display: grid; grid-template-rows: repeat(6, 16px); grid-auto-flow: column; grid-auto-columns: 16px; gap: 2px; border-left: 1px dashed #334155; padding-left: 6px; }
        .ring-cell { width: 16px; height: 16px; display: flex; align-items: center; justify-content: center; position: relative; }
        .ring-B { width: 13px; height: 13px; border: 2px solid var(--red); border-radius: 50%; }
        .ring-P { width: 13px; height: 13px; border: 2px solid var(--blue); border-radius: 50%; }
        .tie-line { position: absolute; width: 100%; height: 2px; background: var(--green); transform: rotate(-45deg); }
    </style>
</head>
<body>

<div class="header">
    <div class="title">REALTIME ALL-TABLES HUB</div>
    <div class="status"><div class="dot"></div> LIVE SYNC</div>
</div>

<div class="game-grid" id="mainGrid"></div>

<script>
    async function updateDashboard() {
        try {
            const res = await fetch('/api/baccarat/live');
            const tables = await res.json();
            const grid = document.getElementById('mainGrid');
            grid.innerHTML = '';

            tables.forEach(t => {
                // 1. วาด Bead Plate
                let beadHtml = t.history.map(item => {
                    let resChar = typeof item === 'string' ? item : item.result;
                    return \`<div class="bead-dot bg-\${resChar}">\${resChar}</div>\`;
                }).join('');

                // 2. วาด Big Road Matrix
                let bigRoadHtml = '';
                for (let r = 0; r < 6; r++) {
                    for (let c = 0; c < 35; c++) {
                        let cell = t.bigRoadMatrix[r] ? t.bigRoadMatrix[r][c] : null;
                        if (cell) {
                            let ringClass = cell.type === 'B' ? 'ring-B' : 'ring-P';
                            let tieHtml = cell.ties > 0 ? '<div class="tie-line"></div>' : '';
                            bigRoadHtml += \`<div class="ring-cell"><div class="\${ringClass}"></div>\${tieHtml}</div>\`;
                        } else {
                            bigRoadHtml += \`<div class="ring-cell"></div>\`;
                        }
                    }
                }

                grid.innerHTML += \`
                    <div class="table-card">
                        <div class="card-top">
                            <div>
                                <span class="tag-code">\${t.code}</span>
                                <span class="table-name">\${t.name}</span>
                            </div>
                            <span class="round-info">Shoe \${t.shoe}</span>
                        </div>
                        <div class="stats-bar">
                            <span class="st-b">B: \${t.stats.b}</span>
                            <span class="st-p">P: \${t.stats.p}</span>
                            <span class="st-t">T: \${t.stats.t}</span>
                            <span class="st-pair">B.Pair: \${t.stats.bp}</span>
                            <span class="st-pair">P.Pair: \${t.stats.pp}</span>
                        </div>
                        <div class="roadmap-container">
                            <div class="bead-grid">\${beadHtml}</div>
                            <div class="bigroad-grid">\${bigRoadHtml}</div>
                        </div>
                    </div>
                \`;
            });
        } catch(e) {}
    }

    // ดึงข้อมูลใหม่ทุก 1.5 วินาทีเพื่อความลื่นไหล
    setInterval(updateDashboard, 1500);
    updateDashboard();
</script>

</body>
</html>
    `);
});

server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
