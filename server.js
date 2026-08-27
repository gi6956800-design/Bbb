<!DOCTYPE html>
<html lang="th">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
    <title>PP VIP SCANNER</title>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Kanit:wght@300;400;500;700&display=swap');
        
        :root {
            --bg-main: #0a0a0a;
            --bg-card: #171717;
            --gold: #d4af37;
            --gold-light: #f9d976;
            --banker-red: #e53935;
            --player-blue: #1e88e5;
            --text-main: #ffffff;
            --text-sub: #a0a0a0;
        }

        * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
            font-family: 'Kanit', sans-serif;
            -webkit-tap-highlight-color: transparent;
        }

        body {
            background-color: var(--bg-main);
            color: var(--text-main);
            padding-bottom: 70px; /* Space for bottom nav */
        }

        /* Header */
        .header {
            background: linear-gradient(180deg, #1f1f1f 0%, var(--bg-main) 100%);
            padding: 15px;
            text-align: center;
            border-bottom: 1px solid #333;
            position: sticky;
            top: 0;
            z-index: 100;
        }
        .header h1 {
            color: var(--gold);
            font-size: 1.2rem;
            font-weight: 700;
            letter-spacing: 1px;
            text-transform: uppercase;
        }
        .live-dot {
            display: inline-block;
            width: 8px;
            height: 8px;
            background-color: #00e676;
            border-radius: 50%;
            margin-right: 5px;
            animation: blink 1s infinite;
        }

        @keyframes blink {
            0% { opacity: 1; }
            50% { opacity: 0.4; }
            100% { opacity: 1; }
        }

        /* Container */
        .container {
            padding: 15px;
        }

        /* Ranking Card */
        .card {
            background-color: var(--bg-card);
            border: 1px solid #333;
            border-radius: 12px;
            padding: 15px;
            margin-bottom: 15px;
            box-shadow: 0 4px 10px rgba(0,0,0,0.5);
        }
        .card-title {
            color: var(--gold-light);
            font-size: 0.9rem;
            margin-bottom: 10px;
            display: flex;
            justify-content: space-between;
        }

        /* AI Prediction Box */
        .prediction-box {
            text-align: center;
            padding: 20px 0;
            border: 2px solid var(--banker-red);
            border-radius: 10px;
            background: rgba(229, 57, 53, 0.1);
            margin-top: 10px;
        }
        .pred-target {
            font-size: 2.5rem;
            font-weight: 700;
            color: var(--banker-red);
            text-shadow: 0 0 10px rgba(229, 57, 53, 0.5);
        }
        .pred-rate {
            font-size: 1.2rem;
            color: var(--gold);
            margin-top: 5px;
        }

        /* Stats Bar */
        .stat-row {
            display: flex;
            justify-content: space-between;
            font-size: 0.8rem;
            color: var(--text-sub);
            margin-bottom: 5px;
        }
        .progress-bar {
            width: 100%;
            height: 8px;
            background-color: #333;
            border-radius: 4px;
            overflow: hidden;
            display: flex;
        }
        .bar-banker { width: 52%; background-color: var(--banker-red); }
        .bar-player { width: 41%; background-color: var(--player-blue); }
        .bar-tie { width: 7%; background-color: #4caf50; }

        /* Action Buttons */
        .action-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 10px;
            margin-top: 15px;
        }
        .btn {
            padding: 12px;
            border-radius: 8px;
            border: none;
            font-weight: 700;
            color: white;
            text-align: center;
            font-size: 1rem;
        }
        .btn-play {
            background: linear-gradient(45deg, #d4af37, #f9d976);
            color: #000;
            box-shadow: 0 0 10px rgba(212, 175, 55, 0.4);
        }
        .btn-wait {
            background: transparent;
            border: 1px solid #555;
            color: var(--text-sub);
        }

        /* Bottom Nav */
        .bottom-nav {
            position: fixed;
            bottom: 0;
            left: 0;
            width: 100%;
            background-color: var(--bg-card);
            border-top: 1px solid #333;
            display: flex;
            justify-content: space-around;
            padding: 10px 0;
            z-index: 100;
        }
        .nav-item {
            color: var(--text-sub);
            font-size: 0.7rem;
            text-align: center;
            flex: 1;
        }
        .nav-item.active {
            color: var(--gold);
        }
    </style>
</head>
<body>

    <div class="header">
        <h1><span class="live-dot"></span>PP SCANNER VIP</h1>
    </div>

    <div class="container">
        <!-- Top 1 Room -->
        <div class="card">
            <div class="card-title">
                <span>🏆 อันดับ 1: Speed Baccarat 1</span>
                <span>WIN 94.8%</span>
            </div>
            <div class="stat-row">
                <span>เค้าไพ่: มังกรแดง (6 ไม้)</span>
                <span style="color: #00e676;">กำลังไหล</span>
            </div>
        </div>

        <!-- AI Action Matrix -->
        <div class="card">
            <div class="card-title">
                <span>🧠 AI ACTION MATRIX</span>
                <span>ไม้ที่ 1/3</span>
            </div>
            
            <div class="prediction-box">
                <div style="color: var(--text-sub); font-size: 0.9rem;">คำสั่งระบบ</div>
                <div class="pred-target">BANKER</div>
                <div class="pred-rate">ความแม่นยำ 98%</div>
            </div>

            <div class="action-grid">
                <div class="btn btn-play">ลงเดิมพัน (PLAY)</div>
                <div class="btn btn-wait">รอไพ่ตัด (WAIT)</div>
            </div>
        </div>

        <!-- Room Stats -->
        <div class="card">
            <div class="card-title">
                <span>📊 สถิติห้องแบบเรียลไทม์</span>
            </div>
            
            <div class="stat-row" style="margin-top: 15px;">
                <span>อัตราการออก (B/P/T)</span>
            </div>
            <div class="progress-bar">
                <div class="bar-banker"></div>
                <div class="bar-player"></div>
                <div class="bar-tie"></div>
            </div>
            <div class="stat-row" style="margin-top: 5px;">
                <span style="color: var(--banker-red);">B 52%</span>
                <span style="color: #4caf50;">T 7%</span>
                <span style="color: var(--player-blue);">P 41%</span>
            </div>

            <div class="stat-row" style="margin-top: 15px; border-top: 1px solid #333; padding-top: 10px;">
                <span>โอกาสชนะไม้ถัดไป</span>
                <span style="color: var(--gold);">สูงมาก (LOW Volatility)</span>
            </div>
        </div>
    </div>

    <!-- Bottom Navigation -->
    <div class="bottom-nav">
        <div class="nav-item active">
            <div style="font-size: 1.2rem;">📊</div>
            สแกนไพ่
        </div>
        <div class="nav-item">
            <div style="font-size: 1.2rem;">🏆</div>
            จัดอันดับ
        </div>
        <div class="nav-item">
            <div style="font-size: 1.2rem;">⚙️</div>
            สูตร/ตั้งค่า
        </div>
    </div>

</body>
</html>
