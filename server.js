const express = require('express');
const http = require('http');
const cors = require('cors');

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 3000;

app.use(cors());

// =========================================================
// 1. DATA STORE & AI FORMULA ENGINE (อัลกอริทึมสูตรบอกฝั่งแทง)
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
        code: "S01",
        name: "Sexy Baccarat 01",
        shoe: "05-30",
        history: ["B","P","B","P","B","P","B","P","B","B","B","P","P","P","B","B","P","P"]
    }
];

// ฟังก์ชันคำนวณสูตรบอกฝั่งแทง + อัตรา % ชนะ สไตล์ Four Tiger
function calculateFormula(history) {
    // กรองเอาเฉพาะผล B และ P ล่าสุด 5 ตา
    const validHistory = history.filter(item => {
        let res = typeof item === 'string' ? item : item.result;
        return res === 'B' || res === 'P';
    });

    if (validHistory.length < 3) {
        return { predict: "WAIT", rate: 50 }; // ไพ่ออกน้อยไป ให้รอ
    }

    const last3 = validHistory.slice(-3).join('');
    
    // อัลกอริทึมวิเคราะห์แพตเทิร์นเค้าไพ่
    let predict = "BANKER";
    let rate = 85;

    if (last3 === 'BBB') { predict = "BANKER"; rate = 94; } // มังกรแดง
    else if (last3 === 'PPP') { predict = "PLAYER"; rate = 92; } // มังกรน้ำเงิน
    else if (last3 === 'BPB') { predict = "PLAYER"; rate = 89; } // ปิงปอง
    else if (last3 === 'PBP') { predict = "BANKER"; rate = 88; } // ปิงปอง
    else if (last3 === 'BBP') { predict = "BANKER"; rate = 85; } // เค้า 2 ตัด
    else if (last3 === 'PPB') { predict = "PLAYER"; rate = 86; } // เค้า 2 ตัด
    else {
        // แรนดอมความน่าจะเป็นของเค้าไพ่ทั่วไป
        predict = validHistory[validHistory.length - 1] === 'B' ? 'PLAYER' : 'BANKER';
        rate = Math.floor(Math.random() * (95 - 80 + 1)) + 80;
    }

    return { predict, rate };
}

function calculateStats(history) {
    let b = 0, p = 0, t = 0, bp = 0, pp = 0;
    history.forEach(item => {
        let code = typeof item === 'string' ? item : item.result;
        if (code === 'B') b++;
        else if (code === 'P') p++;
        else if (code === 'T') t++;
    });
    return { b, p, t, bp, pp };
}

function generateBigRoad(history) {
    let matrix = Array(6).fill(null).map(() => Array(40).fill(null));
    let col = 0, row = 0, lastWinner = null, lastCell = null;

    history.forEach((item) => {
        let res = typeof item === 'string' ? item : item.result;
        if (res === 'T') {
            if (lastCell) lastCell.ties = (lastCell.ties || 0) + 1;
            return;
        }
        if (lastWinner === null) {
            matrix[row][col] = { type: res, ties: 0 };
            lastCell = matrix[row][col];
            lastWinner = res;
        } else if (res === lastWinner) {
            if (row + 1 < 6 && !matrix[row + 1][col]) row++;
            else col++;
            matrix[row][col] = { type: res, ties: 0 };
            lastCell = matrix[row][col];
        } else {
            col++; row = 0;
            while (col < 40 && matrix[row][col]) col++;
            if (col < 40) {
                matrix[row][col] = { type: res, ties: 0 };
                lastCell = matrix[row][col];
            }
            lastWinner = res;
        }
    });
    return matrix;
}

app.get('/api/baccarat/live', (req, res) => {
    const formatted = tablesStore.map(t => ({
        ...t,
        stats: calculateStats(t.history),
        formula: calculateFormula(t.history),
        bigRoadMatrix: generateBigRoad(t.history)
    }));
    res.json(formatted);
});

// =========================================================
// 2. FRONTEND DASHBOARD (มีป้ายบอกฝั่งแทงชัดเจน)
// =========================================================
app.get('/', (req, res) => {
    res.send(`
<!DOCTYPE html>
<html lang="th">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
    <title>AI BACCARAT PREDICTION HUB</title>
    <style>
        :root {
            --bg-main: #060911;
            --card-bg: #0b1120;
            --card-border: #1e293b;
            --blue: #1d4ed8;
            --red: #dc2626;
            --green: #16a34a;
            --gold: #f59e0b;
        }
        * { box-sizing: border-box; }
        body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: var(--bg-main); color: #fff; margin: 0; padding: 8px; }
        
        .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--card-border); padding-bottom: 8px; margin-bottom: 10px; }
        .title { color: #38bdf8; font-weight: bold; font-size: 13px; text-transform: uppercase; }
        .status { color: #22c55e; font-size: 10px; font-weight: bold; display: flex; align-items: center; gap: 4px; }
        .dot { width: 6px; height: 6px; background: #22c55e; border-radius: 50%; box-shadow: 0 0 6px #22c55e; }

        .game-grid { display: flex; flex-direction: column; gap: 10px; }
        .table-card { background: var(--card-bg); border-radius: 8px; border: 1px solid var(--card-border); padding: 8px; }
        
        .card-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; }
        .tag-code { background: var(--blue); color: #fff; padding: 2px 6px; border-radius: 4px; font-size: 10px; font-weight: bold; }
        .table-name { font-size: 12px; font-weight: bold; color: #e2e8f0; margin-left: 4px; }

        /* กล่องแสดงผลสูตรแทง (AI PREDICTION BOX) */
        .prediction-box {
            display: flex;
            justify-content: space-between;
            align-items: center;
            background: linear-gradient(90deg, #1e293b 0%, #0f172a 100%);
            border: 1px solid #334155;
            padding: 6px 10px;
            border-radius: 6px;
            margin-bottom: 6px;
        }
        .predict-target { font-size: 12px; font-weight: bold; }
        .target-BANKER { color: #ef4444; text-shadow: 0 0 8px rgba(239,68,68,0.5); }
        .target-PLAYER { color: #60a5fa; text-shadow: 0 0 8px rgba(96,165,250,0.5); }
        .target-WAIT { color: #94a3b8; }
        .win-rate { font-size: 11px; font-weight: bold; color: var(--gold); }

        .stats-bar { display: flex; justify-content: space-between; font-size: 10px; font-weight: bold; background: #060911; padding: 4px 8px; border-radius: 4px; margin-bottom: 6px; border: 1px solid var(--card-border); }

        .roadmap-container { display: flex; gap: 6px; background: #000; border: 1px solid var(--card-border); border-radius: 4px; padding: 4px; overflow-x: auto; }
        .bead-grid { display: grid; grid-template-rows: repeat(6, 16px); grid-auto-flow: column; grid-auto-columns: 16px; gap: 2px; }
        .bead-dot { width: 16px; height: 16px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 8px; font-weight: bold; color: #fff; }
        .bg-B { background: var(--red); }
        .bg-P { background: var(--blue); }
        .bg-T { background: var(--green); }

        .bigroad-grid { display: grid; grid-template-rows: repeat(6, 16px); grid-auto-flow: column; grid-auto-columns: 16px; gap: 2px; border-left: 1px dashed #334155; padding-left: 6px; }
        .ring-cell { width: 16px; height: 16px; display: flex; align-items: center; justify-content: center; position: relative; }
        .ring-B { width: 13px; height: 13px; border: 2px solid var(--red); border-radius: 50%; }
        .ring-P { width: 13px; height: 13px; border: 2px solid var(--blue); border-radius: 50%; }
        .tie-line { position: absolute; width: 100%; height: 2px; background: var(--green); transform: rotate(-45deg); }
    </style>
</head>
<body>

<div class="header">
    <div class="title">FOUR TIGER AI PREDICT HUB</div>
    <div class="status"><div class="dot"></div> SYSTEM ONLINE</div>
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
                let beadHtml = t.history.map(item => {
                    let resChar = typeof item === 'string' ? item : item.result;
                    return \`<div class="bead-dot bg-\${resChar}">\${resChar}</div>\`;
                }).join('');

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
                            <span style="font-size:10px; color:var(--gold);">Shoe \${t.shoe}</span>
                        </div>

                        <!-- ป้ายบอกฝั่งแทง + % อัตราชนะ -->
                        <div class="prediction-box">
                            <div class="predict-target target-\${t.formula.predict}">
                                ตาต่อไปแทง: <span>\${t.formula.predict === 'BANKER' ? '🔴 เจ้ามือ (BANKER)' : t.formula.predict === 'PLAYER' ? '🔵 ผู้เล่น (PLAYER)' : 'รอจังหวะ'}</span>
                            </div>
                            <div class="win-rate">อัตราชนะ \${t.formula.rate}%</div>
                        </div>

                        <div class="stats-bar">
                            <span style="color:#ef4444">B: \${t.stats.b}</span>
                            <span style="color:#60a5fa">P: \${t.stats.p}</span>
                            <span style="color:#4ade80">T: \${t.stats.t}</span>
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

    setInterval(updateDashboard, 1500);
    updateDashboard();
</script>

</body>
</html>
    `);
});

server.listen(PORT, () => console.log(`AI Predict Server running on port ${PORT}`));
