<!DOCTYPE html>
<html lang="bn">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>স্মার্ট কৃষক ৩.০ — বাস্তব সিমুলেশন</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@300;400;600;700&family=Tiro+Bangla:ital@0;1&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/gsap.min.js"></script>

    <style>
        :root {
            --soil: #5c3d1e;
            --leaf: #2d6a2d;
            --sky: #87ceeb;
            --gold: #d4a017;
            --danger: #c0392b;
            --water: #1a6b9a;
        }
        * { box-sizing: border-box; }
        body {
            font-family: 'Hind Siliguri', sans-serif;
            background: #f0fdf4;
            overflow-x: hidden;
            min-height: 100vh;
        }
        h1, h2, h3, .display-font { font-family: 'Tiro Bangla', serif; }

        /* ─── Scrollbar ─── */
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: #1a2f1a; }
        ::-webkit-scrollbar-thumb { background: #2d6a2d; border-radius: 3px; }

        /* ─── Field Background ─── */
        .field-bg {
            background: linear-gradient(180deg, #f0fdf4 0%, #dcfce7 40%, #bbf7d0 100%);
        }

        /* ─── Glass Panels ─── */
        .glass {
            background: rgba(255,255,255,0.96);
            backdrop-filter: blur(16px);
            border: 1px solid rgba(255,255,255,0.4);
            box-shadow: 0 4px 24px rgba(0,0,0,0.2), 0 1px 0 rgba(255,255,255,0.6) inset;
        }
        .glass-dark {
            background: rgba(5,70,30,0.9);
            backdrop-filter: blur(16px);
            border: 1px solid rgba(74,222,128,0.3);
        }

        /* ─── Weather Strip ─── */
        .weather-strip {
            background: linear-gradient(90deg, #1e3a5f 0%, #1a6b9a 50%, #1e3a5f 100%);
            background-size: 200%;
            animation: shimmer 4s linear infinite;
        }
        @keyframes shimmer { 0%{background-position:0%} 100%{background-position:200%} }

        /* ─── Field Animations ─── */
        @keyframes sway {
            0%,100% { transform: rotate(-2deg) translateX(0); }
            50% { transform: rotate(2deg) translateX(2px); }
        }
        .sway { animation: sway 2.5s ease-in-out infinite; transform-origin: bottom center; }
        .sway-fast { animation: sway 1.2s ease-in-out infinite; transform-origin: bottom center; }

        @keyframes rainDrop {
            0% { transform: translateY(-10px); opacity:0; }
            20% { opacity: 0.7; }
            100% { transform: translateY(120px); opacity:0; }
        }
        .rain-drop { animation: rainDrop 0.8s linear infinite; }

        @keyframes cloudDrift {
            0% { transform: translateX(-20px); }
            100% { transform: translateX(calc(100vw + 60px)); }
        }

        @keyframes floatFarmer {
            0%,100% { transform: translateY(0); }
            50% { transform: translateY(-8px); }
        }
        .float-farmer { animation: floatFarmer 3s ease-in-out infinite; }

        @keyframes slideUp {
            from { transform: translateY(30px); opacity:0; }
            to { transform: translateY(0); opacity:1; }
        }
        .slide-up { animation: slideUp 0.5s cubic-bezier(.22,1,.36,1) forwards; }

        @keyframes fadeIn {
            from { opacity:0; }
            to { opacity:1; }
        }

        @keyframes pop {
            0% { transform: scale(0.8); opacity:0; }
            60% { transform: scale(1.08); }
            100% { transform: scale(1); opacity:1; }
        }
        .pop { animation: pop 0.4s cubic-bezier(.22,1,.36,1) forwards; }

        @keyframes pulse-ring {
            0%   { box-shadow: 0 0 0 0 rgba(45,180,45,0.6); }
            70%  { box-shadow: 0 0 0 14px rgba(45,180,45,0); }
            100% { box-shadow: 0 0 0 0 rgba(45,180,45,0); }
        }
        .pulse-green { animation: pulse-ring 2s infinite; }

        @keyframes liveBlink {
            0%,100% { opacity:1; }
            50% { opacity:0.3; }
        }
        .live-dot {
            width:8px; height:8px; border-radius:50%; background:#4ade80;
            animation: liveBlink 1.4s ease-in-out infinite;
            box-shadow: 0 0 6px #4ade80;
        }

        @keyframes countPop {
            0% { transform: scale(1.4); color: #16a34a; }
            100% { transform: scale(1); }
        }
        .count-pop { animation: countPop 0.5s ease-out; }

        /* ─── Progress Bar ─── */
        .progress-bar { transition: width 0.6s cubic-bezier(.22,1,.36,1); }

        /* ─── Scenario Cards ─── */
        .scenario-card {
            transition: transform 0.3s cubic-bezier(.22,1,.36,1), box-shadow 0.3s;
            cursor: pointer;
        }
        .scenario-card:hover {
            transform: translateY(-6px) scale(1.02);
            box-shadow: 0 20px 40px rgba(0,0,0,0.25);
        }

        /* ─── Diagnosis Options ─── */
        .diag-opt {
            border: 2px solid #e5e7eb;
            transition: all 0.25s ease;
            cursor: pointer;
        }
        .diag-opt:hover { border-color: #16a34a; background: #f0fdf4; transform: translateX(4px); }
        .diag-opt.correct { border-color: #16a34a; background: #dcfce7; }
        .diag-opt.wrong { border-color: #ef4444; background: #fef2f2; }
        .diag-opt.disabled { pointer-events: none; opacity: 0.6; }

        /* ─── Cost-Benefit Meter ─── */
        .cost-bar {
            height: 10px; border-radius: 5px; overflow: hidden;
            background: #e5e7eb;
        }
        .cost-fill { height:100%; border-radius:5px; transition: width 1s ease; }

        /* ─── Field Map (W-pattern) ─── */
        .field-dot {
            width: 16px; height: 16px; border-radius: 50%;
            border: 2px solid #6b7280;
            display: flex; align-items: center; justify-content: center;
            font-size: 10px; cursor: pointer;
            transition: all 0.3s;
        }
        .field-dot.scouted { background: #16a34a; border-color: #15803d; color: white; }
        .field-dot.problem { background: #ef4444; border-color: #dc2626; color: white; }
        .field-dot.active { background: #f59e0b; border-color: #d97706; animation: pulse-ring 1.5s infinite; }

        /* ─── Weather Panel ─── */
        .weather-icon { font-size: 2rem; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.2)); }

        /* ─── Step Stepper ─── */
        .step-node {
            width: 48px; height: 48px; border-radius: 50%;
            display: flex; align-items: center; justify-content: center;
            font-weight: 700; font-size: 1.1rem;
            border: 3px solid white;
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
            transition: all 0.35s cubic-bezier(.22,1,.36,1);
        }
        .step-done { background: #16a34a; color: white; }
        .step-active { background: #15803d; color: white; transform: scale(1.15); }
        .step-todo { background: #d1d5db; color: #6b7280; }
        .step-line { height: 3px; flex: 1; border-radius: 2px; transition: background 0.4s; }

        /* ─── Farmer Avatar ─── */
        .avatar-ring {
            border: 3px solid #16a34a;
            box-shadow: 0 0 0 4px rgba(22,163,74,0.2), 0 4px 16px rgba(0,0,0,0.15);
        }

        /* ─── XP Bar ─── */
        .xp-track { background: #d1fae5; border-radius: 99px; height: 8px; overflow: hidden; }
        .xp-fill { height: 100%; background: linear-gradient(90deg,#16a34a,#4ade80); border-radius: 99px; transition: width 0.8s ease; }

        /* ─── Seasonal Banner ─── */
        .season-banner {
            background: linear-gradient(135deg, #065f46 0%, #047857 50%, #059669 100%);
        }

        /* ─── Modal ─── */
        .modal-overlay {
            position:fixed; inset:0; background:rgba(0,0,0,0.65);
            backdrop-filter: blur(6px); z-index:200;
            display:flex; align-items:center; justify-content:center; padding:1rem;
        }

        /* ─── Crop Health Meter ─── */
        .health-ring {
            width: 80px; height: 80px;
            border-radius: 50%;
            background: conic-gradient(#16a34a 0deg, #16a34a calc(var(--pct)*3.6deg), #e5e7eb calc(var(--pct)*3.6deg));
            display: flex; align-items: center; justify-content: center;
        }
        .health-inner {
            width: 60px; height: 60px; border-radius: 50%;
            background: white; display: flex; flex-direction: column;
            align-items: center; justify-content: center;
        }

        /* ─── Pesticide Risk Colors ─── */
        .risk-low { color: #16a34a; }
        .risk-mid { color: #d97706; }
        .risk-high { color: #dc2626; }
        .risk-bar-low { background: linear-gradient(90deg, #16a34a, #4ade80); }
        .risk-bar-mid { background: linear-gradient(90deg, #d97706, #fbbf24); }
        .risk-bar-high { background: linear-gradient(90deg, #dc2626, #f87171); }

        /* ─── Confetti ─── */
        @keyframes confettiFall {
            0%   { transform: translateY(-10vh) rotate(0deg); opacity:1; }
            100% { transform: translateY(100vh) rotate(720deg); opacity:0; }
        }
        .confetti-piece {
            position: fixed; width:10px; height:10px; border-radius:2px;
            animation: confettiFall linear forwards;
            pointer-events:none; z-index:500;
        }

        /* ─── Timer ─── */
        .timer-ring {
            transform: rotate(-90deg);
            stroke-dasharray: 138; /* 2*PI*22 */
            stroke-dashoffset: 0;
            transition: stroke-dashoffset 1s linear;
        }

        /* ─── Tooltip ─── */
        .tooltip { position:relative; }
        .tooltip::after {
            content: attr(data-tip);
            position: absolute; bottom: calc(100% + 6px); left: 50%;
            transform: translateX(-50%);
            background: #1f2937; color: white; font-size: 12px;
            padding: 4px 8px; border-radius: 6px; white-space: nowrap;
            opacity: 0; pointer-events: none; transition: opacity 0.2s;
        }
        .tooltip:hover::after { opacity: 1; }

        /* ─── Screen Transitions ─── */
        .screen { animation: slideUp 0.4s ease both; }

        /* ─── Trend Sparkline ─── */
        .sparkline path { fill: none; stroke: #16a34a; stroke-width: 2; }

        /* ─── Print / mobile ─── */
        @media (max-width:640px) {
            .hide-mobile { display: none !important; }
            .step-node { width:36px; height:36px; font-size:0.9rem; }
        }
    </style>
</head>
<body class="field-bg min-h-screen">

<!-- ═══ WEATHER OVERLAY (animated) ═══ -->
<canvas id="weather-canvas" class="fixed inset-0 pointer-events-none z-0" style="opacity:0.15;pointer-events:none;"></canvas>

<!-- ═══ TOP WEATHER BAR ═══ -->
<div id="weather-bar" class="weather-strip relative z-20 text-white text-center py-2 px-4 text-sm font-medium">
    <div class="flex items-center justify-center gap-4 flex-wrap">
        <span id="season-label" class="flex items-center gap-2">
            <i class="fa-solid fa-sun text-yellow-300"></i>
            <span>মৌসুম: আমন (Aman) | জুলাই-অক্টোবর</span>
        </span>
        <span class="flex items-center gap-2 bg-white/15 px-3 py-0.5 rounded-full text-xs">
            <i class="fa-solid fa-temperature-half"></i>
            <span id="weather-temp">তাপমাত্রা: ৩২°C</span>
        </span>
        <span class="flex items-center gap-2 bg-white/15 px-3 py-0.5 rounded-full text-xs" id="weather-humidity">
            <i class="fa-solid fa-droplet"></i> আর্দ্রতা: ৮৫%
        </span>
        <span class="flex items-center gap-2 bg-red-400/80 px-3 py-0.5 rounded-full text-xs font-bold" id="disease-risk-badge">
            <i class="fa-solid fa-triangle-exclamation"></i> ব্লাস্ট ঝুঁকি: বেশি
        </span>
    </div>
</div>

<!-- ═══ MAIN APP ═══ -->
<div id="app" class="relative z-10 container mx-auto px-4 py-4 max-w-5xl min-h-screen flex flex-col gap-4">

    <!-- HEADER -->
    <header class="glass rounded-2xl px-5 py-3 flex flex-col md:flex-row justify-between items-center gap-3">
        <div class="flex items-center gap-3">
            <div class="w-12 h-12 bg-gradient-to-br from-green-700 to-green-900 rounded-xl flex items-center justify-center shadow-lg">
                <i class="fa-solid fa-seedling text-white text-xl"></i>
            </div>
            <div>
                <h1 class="text-xl font-bold text-green-900 leading-tight display-font">স্মার্ট কৃষক ৩.০</h1>
                <p class="text-xs text-green-700">বাস্তব কৃষি সিমুলেশন | Real-World Farm Simulation</p>
            </div>
        </div>

        <!-- Player Stats Row -->
        <div class="flex gap-2 flex-wrap justify-center items-center">
            <!-- Visitor -->
            <div class="glass-dark px-3 py-1.5 rounded-lg flex items-center gap-2">
                <div class="live-dot"></div>
                <div>
                    <p class="text-xs text-green-300">দর্শনার্থী</p>
                    <p id="visitor-count" class="font-bold text-white text-sm">—</p>
                </div>
            </div>
            <!-- Level + XP -->
            <div class="bg-white/90 px-3 py-1.5 rounded-lg shadow-sm border border-green-100 min-w-[120px]">
                <div class="flex justify-between items-center mb-0.5">
                    <p id="level-display" class="text-xs font-bold text-green-800">সাধারণ কৃষক</p>
                    <p id="xp-display" class="text-xs text-blue-600 font-bold">0 XP</p>
                </div>
                <div class="xp-track"><div id="xp-bar" class="xp-fill" style="width:0%"></div></div>
            </div>
            <!-- Score -->
            <div class="bg-white/90 px-3 py-1.5 rounded-lg shadow-sm border border-green-100 text-center">
                <p class="text-xs text-gray-500">স্কোর</p>
                <p id="score-display" class="font-bold text-green-800 text-lg leading-none">0</p>
            </div>
            <!-- Field Health -->
            <div class="bg-white/90 px-3 py-1.5 rounded-lg shadow-sm border border-green-100 text-center tooltip" data-tip="আপনার জমির সামগ্রিক অবস্থা">
                <p class="text-xs text-gray-500">জমির স্বাস্থ্য</p>
                <p id="field-health" class="font-bold text-green-700 text-sm leading-none">৮৫%</p>
            </div>
        </div>
    </header>

    <!-- GAME MAIN AREA -->
    <main id="game-container" class="flex-grow flex flex-col gap-5">

        <!-- ══════════════ INTRO SCREEN ══════════════ -->
        <section id="screen-intro" class="screen" style="animation-fill-mode:both">
            <!-- Hero Field Visual -->
            <div class="relative rounded-3xl overflow-hidden mb-4 h-48 md:h-64 shadow-2xl" style="background:linear-gradient(180deg,#87ceeb 0%,#87ceeb 40%,#2d6a2d 40%,#1a4d1a 100%)">
                <canvas id="field-canvas" class="w-full h-full absolute inset-0"></canvas>
                <div class="absolute inset-0 bg-gradient-to-t from-green-900/70 via-transparent to-transparent flex items-end p-6">
                    <div>
                        <h2 class="text-3xl font-bold text-white display-font drop-shadow-lg">স্বাগতম, কৃষক ভাই!</h2>
                        <p class="text-green-200 text-sm">আপনার ১ বিঘা ধানের জমিতে সমস্যা দেখা দিয়েছে</p>
                    </div>
                </div>
                <!-- Animated farmer -->
                <div class="absolute bottom-4 right-6 float-farmer text-5xl">🧑‍🌾</div>
            </div>

            <div class="glass rounded-2xl p-6">
                <!-- Intro content -->
                <p class="text-gray-700 text-base mb-5 leading-relaxed">
                    এই সিমুলেশনে আপনি একজন বাস্তব কৃষক হিসেবে সিদ্ধান্ত নেবেন।
                    <span class="font-bold text-green-700 bg-green-50 px-2 py-0.5 rounded-lg">"দেখি → বুঝি → মাপি → ভাবি → ঠিক করি"</span>
                    পদ্ধতি ব্যবহার করে আপনার ফসল ও টাকা বাঁচান।
                </p>

                <!-- Simulation Features -->
                <div class="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                    <div class="bg-sky-50 border border-sky-200 rounded-xl p-3 text-center">
                        <div class="text-2xl mb-1">🌤️</div>
                        <p class="text-xs font-bold text-sky-800">আবহাওয়া প্রভাব</p>
                        <p class="text-xs text-gray-500">তাপমাত্রা ও বৃষ্টি</p>
                    </div>
                    <div class="bg-green-50 border border-green-200 rounded-xl p-3 text-center">
                        <div class="text-2xl mb-1">🗺️</div>
                        <p class="text-xs font-bold text-green-800">W-প্যাটার্ন সার্ভে</p>
                        <p class="text-xs text-gray-500">ইন্টারেক্টিভ মানচিত্র</p>
                    </div>
                    <div class="bg-amber-50 border border-amber-200 rounded-xl p-3 text-center">
                        <div class="text-2xl mb-1">⏱️</div>
                        <p class="text-xs font-bold text-amber-800">সময় চাপ</p>
                        <p class="text-xs text-gray-500">দ্রুত সিদ্ধান্ত নিন</p>
                    </div>
                    <div class="bg-purple-50 border border-purple-200 rounded-xl p-3 text-center">
                        <div class="text-2xl mb-1">💹</div>
                        <p class="text-xs font-bold text-purple-800">বাজার মূল্য</p>
                        <p class="text-xs text-gray-500">লাভ-লোকসান হিসাব</p>
                    </div>
                </div>

                <!-- Community Stats -->
                <div class="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl p-4 mb-5">
                    <p class="text-sm font-bold text-green-800 mb-3 flex items-center gap-2">
                        <i class="fa-solid fa-chart-line text-green-600"></i> সম্প্রদায় পরিসংখ্যান
                    </p>
                    <div class="grid grid-cols-3 gap-3 text-center">
                        <div><p class="text-xl font-bold text-green-700" id="intro-visitors">—</p><p class="text-xs text-gray-500">দর্শনার্থী</p></div>
                        <div><p class="text-xl font-bold text-blue-700" id="intro-games">—</p><p class="text-xs text-gray-500">গেম খেলা</p></div>
                        <div><p class="text-xl font-bold text-amber-700" id="intro-hiscore">—</p><p class="text-xs text-gray-500">সর্বোচ্চ স্কোর</p></div>
                    </div>
                </div>

                <button onclick="game.start()" class="w-full bg-gradient-to-r from-green-700 to-green-600 hover:from-green-800 hover:to-green-700 text-white text-xl font-bold py-4 rounded-2xl shadow-xl pulse-green flex items-center justify-center gap-3 transition-all">
                    <i class="fa-solid fa-play"></i> খেলা শুরু করুন
                    <span class="text-sm bg-white/20 px-2 py-0.5 rounded-full">৩ পরিস্থিতি</span>
                </button>
            </div>
        </section>

        <!-- ══════════════ SCENARIO SELECTION ══════════════ -->
        <section id="screen-scenarios" class="hidden screen">
            <div class="text-center mb-5">
                <h2 class="text-2xl font-bold text-green-900 display-font">আপনার জমিতে কী সমস্যা?</h2>
                <p class="text-green-700 text-sm mt-1">আজকের আবহাওয়া: ৩২°C, ৮৫% আর্দ্রতা — ছত্রাক রোগের ঝুঁকি বেশি</p>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-5" id="scenario-list"></div>
        </section>

        <!-- ══════════════ 5-STEP PROCESS ══════════════ -->
        <section id="screen-process" class="hidden screen">

            <!-- Scenario Header Bar -->
            <div id="scenario-header" class="glass rounded-xl px-5 py-3 flex items-center gap-3 flex-wrap">
                <div id="sc-icon" class="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold"></div>
                <div class="flex-1 min-w-0">
                    <h3 id="sc-title" class="font-bold text-green-900 truncate"></h3>
                    <div id="weather-impact" class="text-xs text-orange-600 font-medium"></div>
                </div>
                <div class="flex items-center gap-3">
                    <!-- Timer -->
                    <div class="relative w-10 h-10 tooltip" data-tip="সময় বাকি">
                        <svg class="w-10 h-10" viewBox="0 0 44 44">
                            <circle cx="22" cy="22" r="18" fill="none" stroke="#d1d5db" stroke-width="4"/>
                            <circle id="timer-circle" cx="22" cy="22" r="18" fill="none" stroke="#16a34a" stroke-width="4"
                                stroke-dasharray="113" stroke-dashoffset="0" style="transform:rotate(-90deg);transform-origin:50% 50%;transition:stroke-dashoffset 1s linear,stroke 0.3s"/>
                        </svg>
                        <span id="timer-text" class="absolute inset-0 flex items-center justify-center text-xs font-bold text-green-700">60</span>
                    </div>
                    <!-- Field Health -->
                    <div class="text-center">
                        <p class="text-xs text-gray-500">জমির স্বাস্থ্য</p>
                        <p id="current-health" class="font-bold text-green-700 text-sm">৮৫%</p>
                    </div>
                </div>
            </div>

            <!-- Step Progress Bar -->
            <div class="glass rounded-xl px-5 py-3">
                <div class="flex items-center gap-1">
                    <div class="step-node step-active" id="sn0">১</div>
                    <div class="step-line bg-gray-300" id="sl01"></div>
                    <div class="step-node step-todo" id="sn1">২</div>
                    <div class="step-line bg-gray-300" id="sl12"></div>
                    <div class="step-node step-todo" id="sn2">৩</div>
                    <div class="step-line bg-gray-300" id="sl23"></div>
                    <div class="step-node step-todo" id="sn3">৪</div>
                    <div class="step-line bg-gray-300" id="sl34"></div>
                    <div class="step-node step-todo" id="sn4">৫</div>
                </div>
                <div class="flex justify-between text-xs text-gray-500 mt-1 px-1">
                    <span>দেখি</span><span>বুঝি</span><span>মাপি</span><span>ভাবি</span><span>ঠিক করি</span>
                </div>
                <div class="mt-2">
                    <div class="progress-bar h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div id="progress-fill" class="h-full bg-gradient-to-r from-green-600 to-emerald-400 rounded-full progress-bar" style="width:0%"></div>
                    </div>
                </div>
            </div>

            <!-- Step Content -->
            <div id="process-content" class="glass rounded-2xl p-6 flex-grow min-h-[420px] flex flex-col"></div>

            <!-- Navigation -->
            <div class="flex justify-between items-center gap-3">
                <button onclick="game.prevStep()" id="btn-prev" disabled
                    class="px-6 py-3 rounded-xl bg-white/80 text-gray-600 font-bold hover:bg-white disabled:opacity-40 transition flex items-center gap-2 shadow-sm">
                    <i class="fa-solid fa-arrow-left"></i> পেছনে
                </button>
                <div class="flex gap-2">
                    <button onclick="game.showHint()" class="px-5 py-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 font-bold hover:bg-amber-100 transition flex items-center gap-2 tooltip" data-tip="-১০ পয়েন্ট">
                        <i class="fa-solid fa-lightbulb"></i> <span class="hidden md:inline">ইঙ্গিত</span>
                    </button>
                    <button onclick="game.nextStep()" id="btn-next"
                        class="px-7 py-3 rounded-xl bg-gradient-to-r from-green-700 to-green-600 text-white font-bold hover:from-green-800 shadow-lg transition flex items-center gap-2">
                        পরবর্তী <i class="fa-solid fa-arrow-right"></i>
                    </button>
                </div>
            </div>
        </section>

        <!-- ══════════════ RESULT SCREEN ══════════════ -->
        <section id="screen-result" class="hidden screen glass rounded-3xl p-8 min-h-[60vh] text-center">
            <div id="result-icon" class="text-7xl mb-4"></div>
            <h2 id="result-title" class="text-3xl font-bold text-green-900 mb-3 display-font"></h2>
            <p id="result-message" class="text-lg text-gray-700 mb-4 max-w-xl"></p>

            <!-- Advice from Extension Worker -->
            <div class="bg-gradient-to-r from-green-50 to-emerald-50 border-l-4 border-green-500 p-4 mb-6 text-left max-w-xl w-full rounded-r-xl">
                <div class="flex gap-3">
                    <span class="text-2xl">👨‍🌾</span>
                    <div>
                        <p class="font-bold text-green-800 text-sm">কৃষি উপসহকারীর পরামর্শ:</p>
                        <p id="result-advice" class="text-green-700 italic text-sm leading-relaxed mt-1"></p>
                    </div>
                </div>
            </div>

            <!-- Score Grid -->
            <div class="grid grid-cols-2 md:grid-cols-4 gap-3 w-full max-w-xl mb-4">
                <div class="bg-white rounded-xl p-3 shadow-sm text-center border border-green-100">
                    <p class="text-xs text-gray-400">চূড়ান্ত স্কোর</p>
                    <p id="final-score" class="text-2xl font-bold text-green-600">0</p>
                </div>
                <div class="bg-white rounded-xl p-3 shadow-sm text-center border border-blue-100">
                    <p class="text-xs text-gray-400">অর্থ সাশ্রয়</p>
                    <p id="money-saved" class="text-xl font-bold text-blue-600">৳০</p>
                </div>
                <div class="bg-white rounded-xl p-3 shadow-sm text-center border border-purple-100">
                    <p class="text-xs text-gray-400">র‍্যাংক</p>
                    <p id="result-rank" class="text-base font-bold text-purple-600">—</p>
                </div>
                <div class="bg-white rounded-xl p-3 shadow-sm text-center border border-amber-100">
                    <p class="text-xs text-gray-400">সর্বোচ্চ স্কোর</p>
                    <p id="result-highscore" class="text-xl font-bold text-amber-600">—</p>
                </div>
            </div>

            <!-- Correct Decisions Summary -->
            <div id="decisions-summary" class="w-full max-w-xl mb-4 bg-green-50 border border-green-200 rounded-xl p-4 text-left">
                <p class="font-bold text-green-800 text-sm mb-2 flex items-center gap-2"><i class="fa-solid fa-clipboard-check"></i> আপনার সিদ্ধান্ত সারসংক্ষেপ</p>
                <div id="decisions-list" class="space-y-1 text-sm"></div>
            </div>

            <!-- Leaderboard -->
            <div id="leaderboard-section" class="w-full max-w-xl mb-4 hidden">
                <div class="glass rounded-xl p-4">
                    <h3 class="font-bold text-green-800 mb-3 flex items-center gap-2">
                        <i class="fa-solid fa-ranking-star text-amber-500"></i> শীর্ষ স্কোর
                    </h3>
                    <div id="leaderboard-list" class="space-y-2"></div>
                </div>
            </div>

            <div class="flex gap-3 flex-wrap justify-center">
                <button onclick="game.reset()" class="bg-green-600 hover:bg-green-700 text-white px-7 py-3 rounded-full font-bold shadow-lg transition transform hover:scale-105 flex items-center gap-2">
                    <i class="fa-solid fa-rotate-right"></i> আবার খেলুন
                </button>
                <button onclick="game.shareResult()" class="bg-blue-600 hover:bg-blue-700 text-white px-7 py-3 rounded-full font-bold shadow-lg transition transform hover:scale-105 flex items-center gap-2">
                    <i class="fa-solid fa-share-nodes"></i> শেয়ার
                </button>
            </div>
        </section>
    </main>

    <!-- FOOTER -->
    <footer class="glass rounded-xl px-5 py-3 flex flex-col md:flex-row justify-between items-center gap-2 text-xs text-gray-600">
        <p>© স্বনির্ভর কৃষি প্রকল্প v3.0 | IRRI & বাংলাদেশ কৃষি গবেষণা ইনস্টিটিউট</p>
        <div class="flex items-center gap-3">
            <span class="flex items-center gap-1.5"><div class="live-dot"></div><span id="footer-visitors" class="font-bold text-green-700">—</span> দর্শনার্থী</span>
        </div>
    </footer>
</div>

<!-- ═══ SHARE MODAL ═══ -->
<div id="share-modal" class="modal-overlay hidden" onclick="if(event.target===this) closeShareModal()">
    <div class="bg-white rounded-2xl shadow-2xl p-6 max-w-md w-full slide-up text-center">
        <div class="text-5xl mb-3">🌾</div>
        <h3 class="text-xl font-bold text-green-900 mb-1">ফলাফল শেয়ার করুন</h3>
        <p class="text-gray-500 text-sm mb-4">কৃষি জ্ঞান সবার সাথে ভাগ করুন</p>
        <div id="share-text-box" class="bg-green-50 border border-green-200 rounded-xl p-4 text-sm text-left text-green-800 mb-4 font-mono leading-relaxed whitespace-pre-wrap"></div>
        <div class="flex gap-3 flex-wrap justify-center">
            <button onclick="copyShareText()" class="bg-green-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-green-700 transition text-sm flex items-center gap-2">
                <i class="fa-solid fa-copy"></i> কপি
            </button>
            <button onclick="shareWhatsApp()" class="bg-[#25D366] text-white px-4 py-2 rounded-lg font-bold hover:opacity-90 transition text-sm flex items-center gap-2">
                <i class="fa-brands fa-whatsapp"></i> WhatsApp
            </button>
            <button onclick="closeShareModal()" class="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg font-bold hover:bg-gray-200 transition text-sm">বন্ধ</button>
        </div>
    </div>
</div>

<!-- ═══ HINT MODAL ═══ -->
<div id="hint-modal" class="modal-overlay hidden" onclick="if(event.target===this)document.getElementById('hint-modal').classList.add('hidden')">
    <div class="bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full slide-up text-center">
        <div class="text-4xl mb-2">💡</div>
        <h3 class="text-lg font-bold text-amber-800 mb-3">ইঙ্গিত</h3>
        <p id="hint-text" class="text-gray-700 leading-relaxed mb-4"></p>
        <p class="text-xs text-red-500 mb-4">(-১০ পয়েন্ট কাটা হয়েছে)</p>
        <button onclick="document.getElementById('hint-modal').classList.add('hidden')" class="bg-amber-500 text-white px-6 py-2 rounded-xl font-bold hover:bg-amber-600 transition">বুঝেছি</button>
    </div>
</div>

<script>
// ═══════════════════════════════════════════════════════
//  WEATHER ENGINE — realistic weather effects
// ═══════════════════════════════════════════════════════
const WeatherEngine = (() => {
    const canvas = document.getElementById('weather-canvas');
    const ctx = canvas.getContext('2d');
    let drops = [];
    let mode = 'rain'; // 'rain' | 'clear' | 'humid'
    let running = false;

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }

    function initRain() {
        drops = [];
        for (let i = 0; i < 80; i++) {
            drops.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                speed: 6 + Math.random() * 8,
                length: 12 + Math.random() * 18,
                opacity: 0.2 + Math.random() * 0.4
            });
        }
    }

    function drawRain() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        drops.forEach(d => {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(50,120,200,${d.opacity * 0.5})`;
            ctx.lineWidth = 1;
            ctx.moveTo(d.x, d.y);
            ctx.lineTo(d.x - 2, d.y + d.length);
            ctx.stroke();
            d.y += d.speed;
            if (d.y > canvas.height) { d.y = -d.length; d.x = Math.random() * canvas.width; }
        });
    }

    function loop() {
        if (!running) return;
        if (mode === 'rain') drawRain();
        requestAnimationFrame(loop);
    }

    return {
        start(m = 'rain') {
            mode = m; running = true;
            resize(); initRain(); loop();
        },
        stop() { running = false; ctx.clearRect(0, 0, canvas.width, canvas.height); },
        setMode(m) { mode = m; }
    };
})();
window.addEventListener('resize', () => { /* intentionally minimal */ });

// ═══════════════════════════════════════════════════════
//  FIELD CANVAS — intro animation
// ═══════════════════════════════════════════════════════
function drawFieldScene() {
    const canvas = document.getElementById('field-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = canvas.offsetWidth || canvas.parentElement?.offsetWidth || 600;
    canvas.height = canvas.offsetHeight || 200;
    const W = canvas.width, H = canvas.height;

    // Sky gradient
    const sky = ctx.createLinearGradient(0,0,0,H*0.6);
    sky.addColorStop(0, '#87ceeb');
    sky.addColorStop(1, '#b8e0f7');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H*0.6);

    // Sun
    ctx.beginPath();
    ctx.arc(W*0.85, H*0.15, 28, 0, Math.PI*2);
    ctx.fillStyle = '#FFD700';
    ctx.fill();
    ctx.fillStyle = 'rgba(255,215,0,0.2)';
    ctx.beginPath(); ctx.arc(W*0.85, H*0.15, 40, 0, Math.PI*2); ctx.fill();

    // Field ground
    const field = ctx.createLinearGradient(0, H*0.5, 0, H);
    field.addColorStop(0, '#2d6a2d');
    field.addColorStop(0.3, '#1e4d1e');
    field.addColorStop(1, '#162b10');
    ctx.fillStyle = field;
    ctx.fillRect(0, H*0.55, W, H*0.45);

    // Water rows
    ctx.fillStyle = 'rgba(30,80,140,0.3)';
    for (let row = 0; row < 5; row++) {
        ctx.fillRect(0, H*0.57 + row*(H*0.45/5), W, 4);
    }

    // Rice stalks
    const cols = Math.floor(W / 22);
    for (let row = 0; row < 5; row++) {
        const baseY = H*0.62 + row * (H*0.42/5);
        for (let c = 0; c < cols; c++) {
            const x = c * 22 + 10;
            const h = 22 + Math.random() * 14;
            const sway = Math.sin(Date.now()/1000 + c * 0.4 + row) * 3;

            ctx.strokeStyle = row === 2 ? 'rgba(239,68,68,0.7)' : '#4ade80';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(x, baseY);
            ctx.quadraticCurveTo(x + sway, baseY - h*0.5, x + sway*1.5, baseY - h);
            ctx.stroke();

            // Grain head
            ctx.fillStyle = row === 2 ? '#fca5a5' : '#a3e635';
            ctx.beginPath();
            ctx.ellipse(x + sway*1.5, baseY - h - 5, 3, 7, 0.2, 0, Math.PI*2);
            ctx.fill();
        }
    }

    ctx.font = 'bold 12px Hind Siliguri';
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.fillText('২য় সারিতে রোগের লক্ষণ দেখা যাচ্ছে', W*0.3, H*0.52);
}
window.addEventListener('load', () => setTimeout(drawFieldScene, 200));


// ═══════════════════════════════════════════════════════
//  CANVAS ILLUSTRATION ENGINE — Scientifically Accurate Field Closeups
//  Based on: IRRI Rice Knowledge Bank, UC-IPM, CABI, UF/IFAS Extension
// ═══════════════════════════════════════════════════════

const FieldPainter = {

    // ── Shared: set canvas dimensions to its display size ──
    _prep(id) {
        const c = document.getElementById(id);
        if (!c) return null;
        const W = c.offsetWidth || c.parentElement?.offsetWidth || 300;
        const H = c.offsetHeight || 128;
        c.width = W; c.height = H;
        return { c, ctx: c.getContext('2d'), W, H };
    },

    // ── Shared: draw a rice leaf blade filling the canvas ──
    // dir: 'h' horizontal, 'v' vertical fill
    _drawLeafSurface(ctx, W, H, baseColor, veinColor, midribColor, dew=true) {
        // Leaf surface — subtle wax sheen gradient
        const g = ctx.createLinearGradient(0, 0, W*0.6, H);
        g.addColorStop(0, baseColor);
        g.addColorStop(0.35, lighten(baseColor, 18));
        g.addColorStop(0.7, baseColor);
        g.addColorStop(1, darken(baseColor, 12));
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

        // Parallel venation — rice has parallel veins ~2mm apart
        ctx.strokeStyle = veinColor; ctx.lineWidth = 0.7;
        for (let i = 0; i < 30; i++) {
            const y = i * (H / 28);
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y + (Math.sin(i*0.7)*2)); ctx.stroke();
        }

        // Central midrib — thicker pale green stripe
        ctx.strokeStyle = midribColor; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(W*0.47, 0); ctx.lineTo(W*0.49, H); ctx.stroke();

        // Wax shine highlight
        ctx.fillStyle = 'rgba(255,255,255,0.07)';
        ctx.fillRect(W*0.3, 0, W*0.12, H);

        // Morning dew drops
        if (dew) {
            for (let d = 0; d < 20; d++) {
                const dx = Math.random()*W, dy = Math.random()*H;
                const r = 1.2 + Math.random()*2.5;
                const dg = ctx.createRadialGradient(dx-r*0.3, dy-r*0.3, 0.3, dx, dy, r);
                dg.addColorStop(0, 'rgba(220,245,255,0.9)');
                dg.addColorStop(0.6, 'rgba(180,220,255,0.4)');
                dg.addColorStop(1, 'rgba(150,200,255,0.05)');
                ctx.fillStyle = dg; ctx.beginPath(); ctx.arc(dx, dy, r, 0, Math.PI*2); ctx.fill();
            }
        }
    },

    // ── BLAST: Closeup leaf with diamond-shaped spindle lesions ──
    // Accurate per IRRI: spindle/diamond shaped, gray-white necrotic center,
    // reddish-brown border, darker green water-soaked halo on new lesions
    paintBlastLeaf(id) {
        const p = this._prep(id); if (!p) return;
        const { ctx, W, H } = p;

        // Healthy green leaf base
        this._drawLeafSurface(ctx, W, H, '#3d8b3d', 'rgba(30,100,30,0.28)', '#5db85d');

        // BLAST LESIONS — spindle/diamond shaped, varied ages
        // Per IRRI: 10-15mm long, 3-5mm wide; gray-white center, red-brown border
        const scale = Math.min(W, H*2) / 280;
        const lesions = [
            // Mature lesion — large, classic diamond, gray-white center, reddish-brown border
            { x: W*0.22, y: H*0.32, lx: 28*scale, ly: 9*scale, angle: -0.18, age: 'old' },
            // Active lesion — slightly smaller, brownish center, water-soaked dark-green edge
            { x: W*0.55, y: H*0.62, lx: 22*scale, ly: 8*scale, angle: 0.22, age: 'mid' },
            // Young lesion — small, gray-green, darker green border
            { x: W*0.74, y: H*0.28, lx: 12*scale, ly: 5*scale, angle: -0.12, age: 'young' },
            // Coalescing cluster of lesions — advanced infection
            { x: W*0.38, y: H*0.78, lx: 18*scale, ly: 7*scale, angle: 0.3, age: 'old' },
            { x: W*0.48, y: H*0.72, lx: 14*scale, ly: 5*scale, angle: 0.25, age: 'mid' },
            // Collar lesion near midrib
            { x: W*0.52, y: H*0.18, lx: 16*scale, ly: 6*scale, angle: -0.05, age: 'mid' },
        ];

        lesions.forEach(l => {
            ctx.save(); ctx.translate(l.x, l.y); ctx.rotate(l.angle);
            if (l.age === 'old') {
                // Water-soaked outer halo (very faint yellowish)
                ctx.beginPath(); ctx.ellipse(0, 0, l.lx+7, l.ly+4, 0, 0, Math.PI*2);
                ctx.fillStyle = 'rgba(160,180,80,0.18)'; ctx.fill();
                // Reddish-brown necrotic border (1.5-2mm wide)
                ctx.beginPath(); ctx.ellipse(0, 0, l.lx+2, l.ly+2, 0, 0, Math.PI*2);
                ctx.fillStyle = '#7B3F00'; ctx.fill();
                // Brown inner ring
                ctx.beginPath(); ctx.ellipse(0, 0, l.lx, l.ly, 0, 0, Math.PI*2);
                ctx.fillStyle = '#8B4513'; ctx.fill();
                // Gray-white necrotic center (dead tissue — straw colored when dry)
                ctx.beginPath(); ctx.ellipse(0, 0, l.lx*0.62, l.ly*0.65, 0, 0, Math.PI*2);
                const cg = ctx.createRadialGradient(-l.lx*0.1, -l.ly*0.1, 0.5, 0, 0, l.lx*0.62);
                cg.addColorStop(0, '#e8e0cc'); cg.addColorStop(0.5, '#c8b898'); cg.addColorStop(1, '#9e8060');
                ctx.fillStyle = cg; ctx.fill();
                // Sporulation — grayish dusty appearance on center (olive-gray conidia mass)
                ctx.fillStyle = 'rgba(160,150,130,0.35)';
                for (let s = 0; s < 12; s++) {
                    const sx = (Math.random()-0.5)*l.lx*1.1, sy = (Math.random()-0.5)*l.ly*1.1;
                    ctx.beginPath(); ctx.arc(sx, sy, 1.2, 0, Math.PI*2); ctx.fill();
                }
            } else if (l.age === 'mid') {
                ctx.beginPath(); ctx.ellipse(0, 0, l.lx+3, l.ly+2, 0, 0, Math.PI*2);
                ctx.fillStyle = 'rgba(80,120,30,0.25)'; ctx.fill(); // dark-green water-soaked edge
                ctx.beginPath(); ctx.ellipse(0, 0, l.lx, l.ly, 0, 0, Math.PI*2);
                ctx.fillStyle = '#6B3010'; ctx.fill();
                ctx.beginPath(); ctx.ellipse(0, 0, l.lx*0.7, l.ly*0.7, 0, 0, Math.PI*2);
                const mg = ctx.createRadialGradient(0, 0, 0, 0, 0, l.lx*0.7);
                mg.addColorStop(0, '#d0c090'); mg.addColorStop(1, '#907040');
                ctx.fillStyle = mg; ctx.fill();
            } else { // young
                ctx.beginPath(); ctx.ellipse(0, 0, l.lx+4, l.ly+3, 0, 0, Math.PI*2);
                ctx.fillStyle = 'rgba(40,90,40,0.4)'; ctx.fill(); // dark-green border
                ctx.beginPath(); ctx.ellipse(0, 0, l.lx, l.ly, 0, 0, Math.PI*2);
                ctx.fillStyle = 'rgba(120,160,80,0.7)'; ctx.fill(); // gray-green
            }
            ctx.restore();
        });

        // Annotation: arrow pointing to main lesion with label
        ctx.save();
        ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1.5; ctx.setLineDash([3,2]);
        ctx.beginPath(); ctx.moveTo(W*0.22+30*scale, H*0.32-12*scale); ctx.lineTo(W*0.82, H*0.08); ctx.stroke();
        ctx.setLineDash([]);
        this._badge(ctx, W*0.54, H*0.02, W*0.44, 'হীরা আকৃতির ক্ষত', '#fef3c7', '#92400e');
        // Scale bar
        ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(W-50, H-14, 44, 12);
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.setLineDash([]);
        ctx.beginPath(); ctx.moveTo(W-46, H-5); ctx.lineTo(W-46+28, H-5); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.font = '8px monospace'; ctx.fillText('~15mm', W-46, H-5);
        ctx.restore();
    },

    // ── STEM BORER: Cut stem cross-section with larva inside ──
    // Dead heart symptom + internal frass + cream-yellow larva body
    paintBorerStem(id) {
        const p = this._prep(id); if (!p) return;
        const { ctx, W, H } = p;

        // Field background — close up of soil/straw ground level
        const bg = ctx.createLinearGradient(0, 0, W, H);
        bg.addColorStop(0, '#2a5a1a'); bg.addColorStop(0.45, '#1e4010'); bg.addColorStop(1, '#3a2a10');
        ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

        // Soil strip at bottom
        const soilG = ctx.createLinearGradient(0, H*0.78, 0, H);
        soilG.addColorStop(0, '#4a3010'); soilG.addColorStop(1, '#2a1a08');
        ctx.fillStyle = soilG; ctx.fillRect(0, H*0.78, W, H*0.22);

        // Background healthy stems (blurred, out of focus look)
        for (let i = 0; i < 5; i++) {
            const bx = W*(0.05 + i*0.18);
            ctx.strokeStyle = `rgba(60,${120+i*8},40,0.4)`;
            ctx.lineWidth = 4 + i%2;
            ctx.beginPath(); ctx.moveTo(bx, H*0.82); ctx.lineTo(bx+i*2, H*0.05); ctx.stroke();
        }

        // ── MAIN FOCUS: Affected stem (left) showing dead heart ──
        const sx = W * 0.25, baseY = H * 0.82;
        const stemH = H * 0.72;
        // Outer sheath — green stem
        ctx.strokeStyle = '#5a9a3a'; ctx.lineWidth = 10;
        ctx.beginPath(); ctx.moveTo(sx, baseY); ctx.lineTo(sx+3, baseY - stemH); ctx.stroke();
        // Stem node rings
        ctx.strokeStyle = '#3a7a2a'; ctx.lineWidth = 2;
        [0.35, 0.62].forEach(p => {
            ctx.beginPath();
            ctx.moveTo(sx - 7, baseY - stemH*p);
            ctx.lineTo(sx + 10, baseY - stemH*p);
            ctx.stroke();
        });
        // Leaf blade emerging
        ctx.strokeStyle = '#4a8a2a'; ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(sx + 5, baseY - stemH * 0.55);
        ctx.quadraticCurveTo(sx + 40, baseY - stemH*0.6, sx + 55, baseY - stemH*0.48);
        ctx.stroke();
        // DEAD HEART — wilted, brown, rolled flag leaf
        ctx.save(); ctx.translate(sx + 3, baseY - stemH + 4);
        // Brown wilted flag leaf
        ctx.strokeStyle = '#c8a030'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(12, 8, 6, 22); ctx.stroke();
        ctx.strokeStyle = '#a08028'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-8, 6, -4, 18); ctx.stroke();
        // Characteristic brown death mark at base
        ctx.fillStyle = '#7a5010';
        ctx.beginPath(); ctx.ellipse(0, 14, 5, 8, 0.1, 0, Math.PI*2); ctx.fill();
        ctx.restore();

        // Dead heart label
        ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 1.5; ctx.setLineDash([3,2]);
        ctx.beginPath(); ctx.moveTo(sx + 10, baseY - stemH + 12); ctx.lineTo(sx + 42, baseY - stemH*0.92 - 10); ctx.stroke();
        ctx.setLineDash([]);
        this._badge(ctx, sx + 28, baseY - stemH - 14, 80, 'Dead Heart', '#fef3c7', '#92400e');

        // ── CROSS SECTION (right side, main feature) ──
        const cx = W * 0.67, cy = H * 0.47;
        const R = Math.min(W * 0.22, H * 0.34);
        this._drawStemCrossSection(ctx, cx, cy, R);

        // Connecting dashed line from stem to cross section
        ctx.strokeStyle = 'rgba(255,200,50,0.7)'; ctx.lineWidth = 1.5; ctx.setLineDash([4,3]);
        ctx.beginPath(); ctx.moveTo(sx+7, baseY - stemH*0.45); ctx.lineTo(cx - R - 4, cy); ctx.stroke();
        ctx.setLineDash([]);

        // Top caption bar
        ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(0, 0, W, 18);
        ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 10px sans-serif';
        ctx.fillText('কাটলে ভেতরে লার্ভা + ফ্র্যাস দেখা যায় →', 6, 13);
    },

    _drawStemCrossSection(ctx, cx, cy, R) {
        // Outer green stem wall (3-4mm thick)
        const outerG = ctx.createRadialGradient(cx - R*0.3, cy - R*0.3, R*0.1, cx, cy, R);
        outerG.addColorStop(0, '#7ac050'); outerG.addColorStop(0.6, '#4a8a30');
        outerG.addColorStop(0.85, '#2d6020'); outerG.addColorStop(1, '#1a4010');
        ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI*2);
        ctx.fillStyle = outerG; ctx.fill();
        ctx.strokeStyle = '#1a3a0a'; ctx.lineWidth = 2; ctx.stroke();

        // Inner pith — cream/white spongy tissue (aerenchyma)
        ctx.beginPath(); ctx.arc(cx, cy, R*0.68, 0, Math.PI*2);
        const pithG = ctx.createRadialGradient(cx - R*0.15, cy - R*0.15, R*0.05, cx, cy, R*0.68);
        pithG.addColorStop(0, '#f5e8c8'); pithG.addColorStop(0.6, '#e0d0a0'); pithG.addColorStop(1, '#c8b880');
        ctx.fillStyle = pithG; ctx.fill();

        // Vascular bundles (small circles in ring pattern)
        ctx.fillStyle = 'rgba(60,100,20,0.6)';
        for (let v = 0; v < 10; v++) {
            const a = (v / 10) * Math.PI * 2;
            ctx.beginPath(); ctx.arc(cx + Math.cos(a)*R*0.55, cy + Math.sin(a)*R*0.55, R*0.06, 0, Math.PI*2); ctx.fill();
        }

        // BORER TUNNEL — irregular eaten-out dark channel in pith
        ctx.save(); ctx.translate(cx + R*0.08, cy - R*0.05);
        ctx.beginPath();
        ctx.moveTo(-R*0.28, -R*0.2);
        ctx.bezierCurveTo(-R*0.1, -R*0.32, R*0.2, -R*0.28, R*0.3, -R*0.1);
        ctx.bezierCurveTo(R*0.38, R*0.08, R*0.25, R*0.25, R*0.0, R*0.28);
        ctx.bezierCurveTo(-R*0.2, R*0.32, -R*0.38, R*0.1, -R*0.28, -R*0.2);
        ctx.fillStyle = '#2a1408'; ctx.fill();
        // Frass (excrement pellets) inside tunnel — dark brown granules
        ctx.fillStyle = '#5a3010';
        for (let f = 0; f < 14; f++) {
            const fx = (Math.random()-0.5)*R*0.5, fy = (Math.random()-0.5)*R*0.5;
            ctx.beginPath(); ctx.ellipse(fx, fy, R*0.04, R*0.03, Math.random()*Math.PI, 0, Math.PI*2); ctx.fill();
        }
        ctx.restore();

        // LARVA — cream-yellow caterpillar body inside tunnel
        const lx = cx + R*0.05, ly = cy - R*0.02;
        // Body segments (5 visible)
        for (let s = 0; s < 5; s++) {
            const segX = lx + (s-2)*R*0.14;
            const segG = ctx.createRadialGradient(segX - R*0.04, ly - R*0.04, R*0.01, segX, ly, R*0.1);
            segG.addColorStop(0, '#fffacc'); segG.addColorStop(0.5, '#e8d870'); segG.addColorStop(1, '#c0b050');
            ctx.beginPath(); ctx.ellipse(segX, ly + Math.sin(s*0.9)*R*0.04, R*0.1, R*0.08, 0.1, 0, Math.PI*2);
            ctx.fillStyle = segG; ctx.fill();
            // Segment border
            ctx.strokeStyle = 'rgba(140,110,20,0.5)'; ctx.lineWidth = 0.6; ctx.stroke();
            // Setae (tiny hairs) on each segment
            if (s % 2 === 0) {
                ctx.strokeStyle = 'rgba(180,140,30,0.5)'; ctx.lineWidth = 0.5;
                for (let h = 0; h < 3; h++) {
                    ctx.beginPath();
                    ctx.moveTo(segX + (h-1)*R*0.04, ly - R*0.08);
                    ctx.lineTo(segX + (h-1)*R*0.04, ly - R*0.14);
                    ctx.stroke();
                }
            }
        }
        // Brown sclerotized head capsule
        const hx = lx + 3*R*0.14;
        const headG = ctx.createRadialGradient(hx - R*0.04, ly - R*0.04, R*0.01, hx, ly, R*0.11);
        headG.addColorStop(0, '#a06020'); headG.addColorStop(1, '#5a2a08');
        ctx.beginPath(); ctx.ellipse(hx, ly, R*0.11, R*0.1, 0, 0, Math.PI*2);
        ctx.fillStyle = headG; ctx.fill();
        // Eye spots on head
        ctx.fillStyle = '#1a0a00';
        ctx.beginPath(); ctx.arc(hx + R*0.04, ly - R*0.04, R*0.025, 0, Math.PI*2); ctx.fill();

        // Labels
        ctx.font = `bold ${Math.max(8, R*0.22)}px sans-serif`;
        ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = '#000'; ctx.lineWidth = 2;
        ctx.strokeText('লার্ভা', cx - R - 5, cy + R + 15); ctx.fillText('লার্ভা', cx - R - 5, cy + R + 15);
        ctx.strokeText('ফ্র্যাস', cx + R*0.1, cy + R + 15); ctx.fillText('ফ্র্যাস', cx + R*0.1, cy + R + 15);
    },

    // ── NITROGEN: Side-by-side closeup comparison — deficient vs healthy leaf ──
    // Per IRRI LCC: N-deficient old leaves yellow-green (LCC 1-2), new leaves still greenish
    // Chlorosis starts from leaf tip, progresses to base; V-shaped yellowing pattern
    paintNitrogenLeaf(id) {
        const p = this._prep(id); if (!p) return;
        const { ctx, W, H } = p;

        const half = W * 0.485;

        // ── LEFT: Nitrogen-deficient rice leaf (old leaf, LCC 1-2) ──
        // Straw-yellow to pale yellow-green — chlorophyll degradation
        const defG = ctx.createLinearGradient(0, 0, half, H);
        defG.addColorStop(0, '#d4c840');   // Leaf tip — most yellowed (LCC 1, dark yellow)
        defG.addColorStop(0.3, '#c8bc38');
        defG.addColorStop(0.65, '#b8ac30');// Mid-leaf still pale
        defG.addColorStop(1, '#a89c28');   // Base — oldest tissue, most deficient
        ctx.fillStyle = defG; ctx.fillRect(0, 0, half, H);

        // Vein pattern on deficient leaf
        ctx.strokeStyle = 'rgba(140,120,20,0.3)'; ctx.lineWidth = 0.7;
        for (let i = 0; i < 24; i++) {
            ctx.beginPath(); ctx.moveTo(0, H*i/24); ctx.lineTo(half, H*i/24 + 1.5); ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(120,100,15,0.5)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(half*0.44, 0); ctx.lineTo(half*0.47, H); ctx.stroke();

        // Chlorotic patches — irregular straw-color areas near tip
        ctx.fillStyle = 'rgba(230,210,80,0.45)';
        ctx.fillRect(0, 0, half, H * 0.3);
        ctx.fillStyle = 'rgba(200,185,50,0.2)';
        ctx.beginPath(); ctx.ellipse(half*0.35, H*0.55, half*0.3, H*0.25, 0.2, 0, Math.PI*2); ctx.fill();

        // LCC color chip (reference card visual)
        ctx.fillStyle = '#e8c830'; // LCC 1-2 color
        ctx.beginPath(); ctx.roundRect(6, H-30, 22, 16, 3); ctx.fill();
        ctx.strokeStyle = '#888'; ctx.lineWidth = 1; ctx.stroke();
        ctx.font = 'bold 8px sans-serif'; ctx.fillStyle = '#5a4800';
        ctx.fillText('LCC 2', 32, H-19);

        // Label
        ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.fillRect(0, H-15, half, 15);
        ctx.font = 'bold 10px sans-serif'; ctx.fillStyle = '#fde047';
        ctx.fillText('N অভাব — পুরনো পাতা হলুদ', 4, H-4);

        // ── DIVIDER ──
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.setLineDash([]);
        ctx.beginPath(); ctx.moveTo(half+1, 0); ctx.lineTo(half+1, H); ctx.stroke();

        // ── RIGHT: Healthy leaf (LCC 3-4, dark green) ──
        const rx = half + 2, rw = W - rx;
        const hlG = ctx.createLinearGradient(rx, 0, W, H);
        hlG.addColorStop(0, '#2a8a2a');   // LCC 4 — dark green tip
        hlG.addColorStop(0.4, '#3a9a3a');
        hlG.addColorStop(0.7, '#307830');
        hlG.addColorStop(1, '#206820');
        ctx.fillStyle = hlG; ctx.fillRect(rx, 0, rw, H);

        // Vein pattern healthy
        ctx.strokeStyle = 'rgba(20,80,20,0.28)'; ctx.lineWidth = 0.7;
        for (let i = 0; i < 24; i++) {
            ctx.beginPath(); ctx.moveTo(rx, H*i/24); ctx.lineTo(W, H*i/24+1.5); ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(10,60,10,0.5)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(rx + rw*0.44, 0); ctx.lineTo(rx + rw*0.47, H); ctx.stroke();

        // Wax sheen on healthy leaf
        ctx.fillStyle = 'rgba(255,255,255,0.08)';
        ctx.fillRect(rx + rw*0.28, 0, rw*0.14, H);

        // Morning dew drops
        for (let d = 0; d < 14; d++) {
            const dx = rx + Math.random()*rw, dy = Math.random()*H, r = 1.5+Math.random()*2;
            const dg = ctx.createRadialGradient(dx-r*0.3, dy-r*0.3, 0.2, dx, dy, r);
            dg.addColorStop(0,'rgba(220,245,255,0.9)'); dg.addColorStop(1,'rgba(150,200,255,0.05)');
            ctx.fillStyle = dg; ctx.beginPath(); ctx.arc(dx, dy, r, 0, Math.PI*2); ctx.fill();
        }

        // LCC color chip
        ctx.fillStyle = '#2d7a2d'; // LCC 4 color
        ctx.beginPath(); ctx.roundRect(rx+4, H-30, 22, 16, 3); ctx.fill();
        ctx.strokeStyle = '#aaa'; ctx.lineWidth = 1; ctx.stroke();
        ctx.font = 'bold 8px sans-serif'; ctx.fillStyle = '#ccffcc';
        ctx.fillText('LCC 4', rx+30, H-19);

        // Label
        ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.fillRect(rx, H-15, rw, 15);
        ctx.font = 'bold 10px sans-serif'; ctx.fillStyle = '#86efac';
        ctx.fillText('স্বাস্থ্যকর পাতা', rx+4, H-4);
    },

    // ── SCENARIO CARD: Blast (field level — many stalks with lesions) ──
    _paintBlastCard(ctx, W, H) {
        // Dawn paddy field — humid morning, blast conditions
        const sky = ctx.createLinearGradient(0,0,0,H*0.42);
        sky.addColorStop(0,'#4a7fb5'); sky.addColorStop(0.6,'#88b8e8'); sky.addColorStop(1,'#c8dff0');
        ctx.fillStyle = sky; ctx.fillRect(0,0,W,H*0.42);

        // Mist/humidity haze
        ctx.fillStyle = 'rgba(200,220,240,0.25)';
        ctx.fillRect(0, H*0.28, W, H*0.2);

        // Flooded field floor
        const floor = ctx.createLinearGradient(0, H*0.42, 0, H);
        floor.addColorStop(0, '#2a5a18'); floor.addColorStop(0.3, '#1e4810'); floor.addColorStop(1, '#182808');
        ctx.fillStyle = floor; ctx.fillRect(0, H*0.42, W, H*0.58);

        // Water reflection
        ctx.fillStyle = 'rgba(70,120,180,0.2)'; ctx.fillRect(0, H*0.55, W, 8);
        ctx.fillStyle = 'rgba(70,120,180,0.12)'; ctx.fillRect(0, H*0.7, W, 5);

        // Rice stalks — mix of infected (brown leaf patches) and healthy
        const numStalks = 16;
        for (let i = 0; i < numStalks; i++) {
            const x = W * (0.03 + i*(0.94/numStalks)) + (Math.random()-0.5)*4;
            const baseY = H * (0.82 + Math.random()*0.08);
            const height = H * (0.36 + Math.random()*0.12);
            const sway = Math.sin(i*1.3)*6 + (Math.random()-0.5)*3;
            const diseased = i%3===0 || i%4===3;

            ctx.strokeStyle = diseased ? '#7a9a40' : '#4a9a2a';
            ctx.lineWidth = diseased ? 1.8 : 2.2;
            ctx.beginPath();
            ctx.moveTo(x, baseY);
            ctx.quadraticCurveTo(x + sway*0.5, baseY - height*0.5, x + sway, baseY - height);
            ctx.stroke();

            // Leaf blades with blast lesions
            if (diseased) {
                // Leaf with visible blast lesions
                ctx.strokeStyle = 'rgba(120,150,50,0.7)'; ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.moveTo(x + sway*0.6, baseY - height*0.55);
                ctx.quadraticCurveTo(x + sway*0.6 + 16, baseY - height*0.58, x + sway*0.6 + 26, baseY - height*0.5);
                ctx.stroke();
                // Brown lesion marks on leaf
                ctx.fillStyle = '#8B4513';
                ctx.save(); ctx.translate(x + sway*0.6 + 14, baseY - height*0.54);
                ctx.rotate(-0.2);
                ctx.beginPath(); ctx.ellipse(0, 0, 7, 2.5, 0, 0, Math.PI*2); ctx.fill();
                ctx.restore();
                // Grain head — light/blank (neck blast)
                ctx.fillStyle = '#c0a858';
                for (let g = 0; g < 5; g++) {
                    ctx.beginPath(); ctx.ellipse(x+sway+(g%2)*2.5-1, baseY-height-g*4.5, 1.8, 3, 0.15, 0, Math.PI*2); ctx.fill();
                }
            } else {
                // Healthy leaf
                ctx.strokeStyle = 'rgba(50,140,50,0.7)'; ctx.lineWidth = 4;
                ctx.beginPath();
                ctx.moveTo(x + sway*0.5, baseY - height*0.52);
                ctx.quadraticCurveTo(x + sway*0.5 + 14, baseY - height*0.56, x + sway*0.5 + 22, baseY - height*0.46);
                ctx.stroke();
                ctx.fillStyle = '#3a8a3a';
                for (let g = 0; g < 5; g++) {
                    ctx.beginPath(); ctx.ellipse(x+sway+(g%2)*2.5-1, baseY-height-g*5, 2, 3.5, 0.1, 0, Math.PI*2); ctx.fill();
                }
            }
        }

        this._cardLabel(ctx, W, H, 'পাতা পোড়া রোগ (Blast)', '#ef4444');
    },

    // ── SCENARIO CARD: Stem Borer (field level — dead hearts visible) ──
    _paintBorerCard(ctx, W, H) {
        // Mid-morning field, humid
        const sky = ctx.createLinearGradient(0,0,0,H*0.38);
        sky.addColorStop(0,'#6a9fd8'); sky.addColorStop(1,'#b0d4f0');
        ctx.fillStyle = sky; ctx.fillRect(0,0,W,H*0.38);

        const floor = ctx.createLinearGradient(0,H*0.38,0,H);
        floor.addColorStop(0,'#2a6018'); floor.addColorStop(0.5,'#1a4808'); floor.addColorStop(1,'#0e2a04');
        ctx.fillStyle = floor; ctx.fillRect(0,H*0.38,W,H*0.62);

        // Water shimmer
        ctx.fillStyle='rgba(60,110,170,0.22)'; ctx.fillRect(0,H*0.52,W,5);

        const numStalks = 14;
        for (let i = 0; i < numStalks; i++) {
            const x = W*(0.04 + i*(0.92/numStalks));
            const baseY = H*0.84;
            const height = H*(0.38 + Math.random()*0.1);
            const deadHeart = i%4===2;
            const sway = Math.sin(i*1.5)*5;

            ctx.strokeStyle = deadHeart ? '#9aaa50' : '#3a9a2a';
            ctx.lineWidth = deadHeart ? 1.8 : 2.2;
            ctx.beginPath(); ctx.moveTo(x,baseY); ctx.quadraticCurveTo(x+sway*0.5,baseY-height*0.5,x+sway,baseY-height); ctx.stroke();

            // Leaf
            ctx.strokeStyle = deadHeart ? 'rgba(150,140,60,0.6)' : 'rgba(40,130,40,0.7)';
            ctx.lineWidth = 3.5;
            ctx.beginPath(); ctx.moveTo(x+sway*0.55, baseY-height*0.5);
            ctx.quadraticCurveTo(x+sway*0.55+15, baseY-height*0.54, x+sway*0.55+24, baseY-height*0.44);
            ctx.stroke();

            if (deadHeart) {
                // Dead heart: brown wilted flag leaf + egg mass
                ctx.fillStyle = '#b89828';
                ctx.beginPath(); ctx.moveTo(x+sway, baseY-height); ctx.lineTo(x+sway-4, baseY-height+20); ctx.lineTo(x+sway+4, baseY-height+20); ctx.closePath(); ctx.fill();
                ctx.fillStyle = '#8a6818';
                ctx.beginPath(); ctx.ellipse(x+sway, baseY-height+12, 3, 10, 0.1, 0, Math.PI*2); ctx.fill();
                // Red marker dot
                ctx.fillStyle='#dc2626'; ctx.beginPath(); ctx.arc(x+sway, baseY-height-5, 4, 0, Math.PI*2); ctx.fill();
                ctx.fillStyle='#fff'; ctx.font='bold 7px sans-serif'; ctx.fillText('!', x+sway-1.5, baseY-height-2);
            } else {
                // Healthy grain head
                ctx.fillStyle='#3a8030';
                for(let g=0;g<5;g++){ctx.beginPath();ctx.ellipse(x+sway+(g%2)*2-0.5,baseY-height-g*5,2,3.5,0.1,0,Math.PI*2);ctx.fill();}
            }
        }
        this._cardLabel(ctx, W, H, 'কাণ্ড মাজরা পোকা (Dead Heart)', '#f97316');
    },

    // ── SCENARIO CARD: Nitrogen deficiency (field — yellowing patches) ──
    _paintNutrientCard(ctx, W, H) {
        const sky = ctx.createLinearGradient(0,0,0,H*0.4);
        sky.addColorStop(0,'#7ab0d8'); sky.addColorStop(1,'#b8d8f0');
        ctx.fillStyle=sky; ctx.fillRect(0,0,W,H*0.4);

        const floor = ctx.createLinearGradient(0,H*0.4,0,H);
        floor.addColorStop(0,'#4a8020'); floor.addColorStop(0.5,'#2a5010'); floor.addColorStop(1,'#182808');
        ctx.fillStyle=floor; ctx.fillRect(0,H*0.4,W,H*0.6);
        ctx.fillStyle='rgba(60,110,170,0.18)'; ctx.fillRect(0,H*0.54,W,4);

        const numStalks = 15;
        for (let i = 0; i < numStalks; i++) {
            const x = W*(0.03 + i*(0.94/numStalks));
            const baseY = H*0.85;
            const height = H*(0.38 + Math.random()*0.1);
            // N-deficiency patches — older leaves yellow, newer slightly green
            const defZone = i > 3 && i < 11; // middle section most affected
            const stalkColor = defZone ? '#a8a838' : '#3a9a2a';

            ctx.strokeStyle = stalkColor; ctx.lineWidth = 2.2;
            ctx.beginPath(); ctx.moveTo(x,baseY); ctx.lineTo(x+Math.sin(i)*3, baseY-height); ctx.stroke();

            // Old leaf (lower) — yellow
            const oldLeafColor = defZone ? 'rgba(200,180,30,0.75)' : 'rgba(40,130,40,0.7)';
            ctx.strokeStyle = oldLeafColor; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.moveTo(x, baseY-height*0.4);
            ctx.quadraticCurveTo(x+16, baseY-height*0.44, x+26, baseY-height*0.36);
            ctx.stroke();

            // New flag leaf — still somewhat green
            const newLeafColor = defZone ? 'rgba(140,160,40,0.7)' : 'rgba(40,140,40,0.7)';
            ctx.strokeStyle = newLeafColor; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(x, baseY-height*0.68);
            ctx.quadraticCurveTo(x-12, baseY-height*0.72, x-20, baseY-height*0.62);
            ctx.stroke();

            // Grain head
            const grainColor = defZone ? '#a09028' : '#3a8028';
            ctx.fillStyle = grainColor;
            for(let g=0;g<4;g++){ctx.beginPath();ctx.ellipse(x+Math.sin(i)*3+(g%2)*2-0.5,baseY-height-g*5,1.8,3,0.1,0,Math.PI*2);ctx.fill();}
        }
        this._cardLabel(ctx, W, H, 'নাইট্রোজেন অভাব', '#eab308');
    },

    _badge(ctx, x, y, width, text, bg, textColor) {
        ctx.fillStyle = bg;
        ctx.beginPath(); ctx.roundRect(x, y, width, 16, 4); ctx.fill();
        ctx.strokeStyle = textColor; ctx.lineWidth = 0.8; ctx.stroke();
        ctx.fillStyle = textColor; ctx.font = 'bold 9px sans-serif';
        ctx.fillText(text, x+5, y+11);
    },

    _cardLabel(ctx, W, H, text, color) {
        ctx.fillStyle = 'rgba(0,0,0,0.6)';
        ctx.fillRect(0, H-26, W, 26);
        ctx.font = 'bold 12px "Hind Siliguri", sans-serif';
        ctx.fillStyle = color;
        ctx.fillText(text, 8, H-9);
    },

    paintScenarioCard(id, type) {
        const p = this._prep(id); if(!p) return;
        const { ctx, W, H } = p;
        if (type==='disease') this._paintBlastCard(ctx, W, H);
        else if (type==='pest') this._paintBorerCard(ctx, W, H);
        else if (type==='nutrient') this._paintNutrientCard(ctx, W, H);
    },

    renderScenarioCards(scenarios) {
        scenarios.forEach(s => {
            const id = 'sc-canvas-' + s.id;
            this.paintScenarioCard(id, s.category);
        });
    },

    renderStepCanvas(scenarioId, stepIndex) {
        setTimeout(() => {
            if (scenarioId===1 && stepIndex===0) this.paintBlastLeaf('canvas-blast-step');
            if (scenarioId===2 && stepIndex===0) this.paintBorerStem('canvas-borer-step');
            if (scenarioId===3 && stepIndex===0) this.paintNitrogenLeaf('canvas-ndefic-step');
        }, 60);
    }
};

// ── Color helpers ──
function lighten(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const r = Math.min(255, (n>>16)+amt), g = Math.min(255, ((n>>8)&0xff)+amt), b = Math.min(255, (n&0xff)+amt);
    return `rgb(${r},${g},${b})`;
}
function darken(hex, amt) { return lighten(hex, -amt); }



// ═══════════════════════════════════════════════════════
//  STATS ENGINE — persistent storage
// ═══════════════════════════════════════════════════════
const StatsEngine = {
    async init() {
        try {
            await this.incrementVisitors();
            await this.loadStats();
        } catch(e) {
            this.updateDisplays(1, 0, 0);
        }
    },
    async incrementVisitors() {
        let count = 1;
        try { const r = await window.storage.get('sf3_visitors', true); count = (parseInt(r?.value)||0)+1; } catch(e) {}
        try { await window.storage.set('sf3_visitors', String(count), true); } catch(e) {}
        this.animateCount('visitor-count', count);
        this.animateCount('intro-visitors', count);
        this.animateCount('footer-visitors', count);
    },
    async loadStats() {
        try {
            const gR = await window.storage.get('sf3_total_games', true);
            const hR = await window.storage.get('sf3_high_score', true);
            this.updateDisplays(null, parseInt(gR?.value)||0, parseInt(hR?.value)||0);
        } catch(e) {}
    },
    async recordGame(score, decisions) {
        let total = 0, high = 0;
        try { const r = await window.storage.get('sf3_total_games', true); total=(parseInt(r?.value)||0)+1; } catch(e){total=1;}
        try { await window.storage.set('sf3_total_games', String(total), true); } catch(e){}
        try { const r = await window.storage.get('sf3_high_score', true); high=parseInt(r?.value)||0; } catch(e){}
        if (score > high) { high = score; try { await window.storage.set('sf3_high_score', String(score), true); } catch(e){} }

        // Leaderboard
        try {
            let board = [];
            const r = await window.storage.get('sf3_leaderboard', true);
            if (r) board = JSON.parse(r.value);
            board.push({ score, date: new Date().toLocaleDateString('bn-BD') });
            board.sort((a,b) => b.score - a.score);
            board = board.slice(0,5);
            await window.storage.set('sf3_leaderboard', JSON.stringify(board), true);
            this.renderLeaderboard(board);
        } catch(e){}

        this.updateDisplays(null, total, high);
        const hsEl = document.getElementById('result-highscore');
        const rkEl = document.getElementById('result-rank');
        if (hsEl) hsEl.textContent = high;
        if (rkEl) rkEl.textContent = this.getRank(score, high);
        const el = document.getElementById('high-score-display');
        if (el) el.textContent = high;
        const tg = document.getElementById('total-games');
        if (tg) tg.textContent = total;
        document.getElementById('intro-games').textContent = total;
        document.getElementById('intro-hiscore').textContent = high;
    },
    getRank(score, high) {
        const pct = high > 0 ? (score/high)*100 : 0;
        if (pct >= 95) return '🥇 কিংবদন্তি কৃষক';
        if (pct >= 80) return '🥈 বিশেষজ্ঞ কৃষক';
        if (pct >= 60) return '🥉 দক্ষ কৃষক';
        return '🌱 শিক্ষার্থী কৃষক';
    },
    renderLeaderboard(board) {
        const sec = document.getElementById('leaderboard-section');
        const list = document.getElementById('leaderboard-list');
        if (!board.length || !sec) return;
        sec.classList.remove('hidden');
        const medals = ['🥇','🥈','🥉','4️⃣','5️⃣'];
        list.innerHTML = board.map((e,i) =>
            `<div class="flex justify-between items-center bg-white/70 px-3 py-2 rounded-lg text-sm">
                <span class="font-bold">${medals[i]} #${i+1}</span>
                <span class="font-bold text-green-700">${e.score} পয়েন্ট</span>
                <span class="text-gray-400 text-xs">${e.date}</span>
            </div>`
        ).join('');
    },
    updateDisplays(v, g, h) {
        if (v !== null) ['visitor-count','intro-visitors','footer-visitors'].forEach(id => {
            const el = document.getElementById(id); if(el) el.textContent = v.toLocaleString('bn-BD');
        });
        if (g !== null) { const el = document.getElementById('intro-games'); if(el) el.textContent = g.toLocaleString('bn-BD'); }
        if (h !== null) { const el = document.getElementById('intro-hiscore'); if(el) el.textContent = h.toLocaleString('bn-BD'); }
    },
    animateCount(id, value) {
        const el = document.getElementById(id);
        if (!el) return;
        el.classList.add('count-pop');
        el.textContent = value.toLocaleString('bn-BD');
        setTimeout(() => el.classList.remove('count-pop'), 600);
    }
};

// ═══════════════════════════════════════════════════════
//  TIMER
// ═══════════════════════════════════════════════════════
const Timer = {
    duration: 90,
    remaining: 90,
    interval: null,
    onExpire: null,

    start(seconds, onExpire) {
        this.clear();
        this.duration = this.remaining = seconds;
        this.onExpire = onExpire;
        const circle = document.getElementById('timer-circle');
        const text = document.getElementById('timer-text');
        const circumference = 113;

        this.interval = setInterval(() => {
            this.remaining--;
            const offset = circumference * (1 - this.remaining / this.duration);
            if (circle) {
                circle.style.strokeDashoffset = offset;
                circle.style.stroke = this.remaining < 20 ? '#ef4444' : '#16a34a';
            }
            if (text) text.textContent = this.remaining;
            if (this.remaining <= 0) {
                this.clear();
                if (this.onExpire) this.onExpire();
            }
        }, 1000);
    },

    clear() {
        if (this.interval) clearInterval(this.interval);
        this.interval = null;
    }
};

// ═══════════════════════════════════════════════════════
//  SCENARIOS
// ═══════════════════════════════════════════════════════
const scenarios = [

    // ─── Scenario 1: Leaf Blast ───
    {
        id: 1,
        title: "পাতা পোড়া রোগ (Leaf Blast)",
        category: "disease",
        severity: "high",
        icon: "fa-virus",
        iconBg: "bg-red-600",
        color: "red",
        image: "https://www.knowledgebank.irri.org/images/stories/leaf-blast.jpg",
        desc: "ধানের পাতায় ঢেউ আকৃতির বাদামি দাগ দেখা দিয়েছে।",
        weatherNote: "⚠️ উচ্চ আর্দ্রতায় (>৮০%) ব্লাস্ট দ্রুত ছড়ায়",
        marketPrice: 850,
        fieldArea: 33, // decimal
        timerSeconds: 90,
        decisions: [],
        steps: [
            // STEP 1 — দেখি
            {
                title: "দেখি — W প্যাটার্নে জমি পরীক্ষা",
                timerSeconds: 90,
                render: (container) => {
                    container.innerHTML = `
                    <div class="space-y-4 flex-grow">
                        <div class="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-r-xl">
                            <h3 class="font-bold text-blue-800 mb-1"><i class="fa-solid fa-map mr-2"></i>W প্যাটার্নে জমি হাঁটুন</h3>
                            <p class="text-blue-700 text-sm">জমির ৫টি স্থানে জিগজ্যাগ পথে হেঁটে প্রতিটি স্থানে ২০টি গাছ দেখুন (মোট ১০০টি)।</p>
                        </div>

                        <!-- Interactive W-Pattern Field Map -->
                        <div class="bg-green-900 rounded-xl p-4 relative" style="min-height:180px">
                            <p class="text-green-300 text-xs mb-3 font-bold">ইন্টারেক্টিভ মানচিত্র — ৫টি পর্যবেক্ষণ স্থানে ক্লিক করুন</p>
                            <div id="field-map" class="relative w-full" style="height:140px;background:linear-gradient(180deg,#1a4d1a,#0d2b0d);border-radius:8px;overflow:hidden;">
                                <!-- Rice row lines -->
                                <div style="position:absolute;inset:0;background:repeating-linear-gradient(0deg,transparent,transparent 22px,rgba(74,222,128,0.15) 22px,rgba(74,222,128,0.15) 23px)"></div>
                                <!-- W-path dots -->
                                <div id="wdot-0" onclick="game.scoutPoint(0)" class="field-dot active" style="position:absolute;left:8%;top:15%;cursor:pointer;z-index:5;"><i class="fa-solid fa-crosshairs text-xs"></i></div>
                                <div id="wdot-1" onclick="game.scoutPoint(1)" class="field-dot" style="position:absolute;left:27%;top:65%;cursor:pointer;z-index:5;"></div>
                                <div id="wdot-2" onclick="game.scoutPoint(2)" class="field-dot" style="position:absolute;left:48%;top:20%;cursor:pointer;z-index:5;"></div>
                                <div id="wdot-3" onclick="game.scoutPoint(3)" class="field-dot" style="position:absolute;left:70%;top:65%;cursor:pointer;z-index:5;"></div>
                                <div id="wdot-4" onclick="game.scoutPoint(4)" class="field-dot" style="position:absolute;left:88%;top:20%;cursor:pointer;z-index:5;"></div>
                                <!-- W path line -->
                                <svg style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;">
                                    <polyline points="10%,22% 30%,72% 50%,27% 73%,72% 90%,27%" fill="none" stroke="rgba(250,204,21,0.5)" stroke-width="2" stroke-dasharray="6,4"/>
                                </svg>
                                <!-- Disease hotspot indicator -->
                                <div style="position:absolute;left:45%;top:30%;width:60px;height:40px;border:2px dashed rgba(239,68,68,0.7);border-radius:8px;pointer-events:none;">
                                    <span style="position:absolute;top:-18px;left:0;font-size:9px;color:#fca5a5;white-space:nowrap;">রোগের এলাকা</span>
                                </div>
                            </div>
                            <p id="scout-status" class="text-yellow-300 text-xs mt-2">০/৫ স্থান পরীক্ষিত — ক্লিক করে পর্যবেক্ষণ শুরু করুন</p>
                        </div>

                        <!-- Observation findings -->
                        <div class="grid grid-cols-2 gap-3">
                            <div>
                                <div class="relative rounded-xl overflow-hidden shadow" style="height:128px">
                                    <canvas id="canvas-blast-step" class="w-full h-full" style="display:block"></canvas>
                                    <div class="absolute bottom-1 left-1 bg-black/60 text-white text-xs px-1.5 py-0.5 rounded">🔬 ক্লোজআপ: পাতার ক্ষত</div>
                                </div>
                            </div>
                            <div class="space-y-1.5">
                                <p class="font-bold text-red-700 text-sm">পাতা পোড়া লক্ষণ:</p>
                                <div class="space-y-1 text-sm text-gray-700">
                                    <div class="flex items-center gap-2"><span class="text-red-500">●</span> পাতার কিনারায় ঢেউ আকৃতির বাদামি দাগ</div>
                                    <div class="flex items-center gap-2"><span class="text-red-500">●</span> আক্রান্ত পাতা শুকিয়ে যায়</div>
                                    <div class="flex items-center gap-2"><span class="text-orange-500">●</span> ভোরে শিশির থাকলে ছত্রাক দেখা যায়</div>
                                    <div class="flex items-center gap-2"><span class="text-blue-500">●</span> বৃষ্টি ও মেঘলা আবহাওয়ায় বাড়ে</div>
                                </div>
                            </div>
                        </div>

                        <!-- Scout progress -->
                        <div id="scout-findings" class="hidden bg-amber-50 border border-amber-200 rounded-xl p-3">
                            <p class="font-bold text-amber-800 text-sm">পর্যবেক্ষণ ফলাফল:</p>
                            <div id="findings-list" class="text-sm text-amber-700 mt-1 space-y-0.5"></div>
                        </div>
                    </div>`;
                    game.scoutedPoints = 0;
                    game.scoutFindings = [];
                }
            },
            // STEP 2 — বুঝি
            {
                title: "বুঝি — রোগ সনাক্তকরণ",
                timerSeconds: 60,
                render: (container) => {
                    container.innerHTML = `
                    <div class="space-y-4 flex-grow">
                        <div class="bg-purple-50 border border-purple-200 rounded-xl p-3">
                            <p class="font-bold text-purple-800 text-sm mb-1"><i class="fa-solid fa-microscope mr-2"></i>বৈজ্ঞানিক নির্ণয় পদ্ধতি</p>
                            <p class="text-purple-700 text-sm">নিচের ৩টি প্রশ্নের উত্তর দিয়ে রোগ/পোকা/পুষ্টি আলাদা করুন।</p>
                        </div>

                        <!-- Decision Tree -->
                        <div class="bg-gray-50 rounded-xl p-4 border border-gray-200">
                            <p class="font-bold text-gray-700 text-sm mb-3">প্রশ্ন ১: দাগের আকৃতি কেমন?</p>
                            <div class="space-y-2">
                                <div class="diag-opt p-3 rounded-xl" onclick="selectDiag(this,'correct', 'ঢেউ আকৃতির দাগ → ছত্রাক রোগের বৈশিষ্ট্য ✓')">
                                    <span class="font-bold text-sm">🌊 ঢেউ/তরঙ্গ আকৃতির বাদামি দাগ</span>
                                    <p class="text-xs text-gray-500 mt-0.5">পাতার কিনারা বা মাঝখানে</p>
                                </div>
                                <div class="diag-opt p-3 rounded-xl" onclick="selectDiag(this,'wrong', 'গোলাকার দাগ → Brown Spot রোগের লক্ষণ')">
                                    <span class="font-bold text-sm">⭕ ছোট গোলাকার দাগ চারদিকে হলুদ রিং</span>
                                    <p class="text-xs text-gray-500 mt-0.5">Brown Spot এর লক্ষণ</p>
                                </div>
                                <div class="diag-opt p-3 rounded-xl" onclick="selectDiag(this,'wrong', 'পোকার কামড় → Pest attack, রোগ নয়')">
                                    <span class="font-bold text-sm">🦗 পোকার কামড়ের ক্ষত ও সুড়ঙ্গ</span>
                                    <p class="text-xs text-gray-500 mt-0.5">কীটপতঙ্গের আক্রমণ</p>
                                </div>
                            </div>
                        </div>

                        <!-- Pathogen Info (revealed after correct) -->
                        <div id="pathogen-info" class="hidden bg-red-50 border border-red-200 rounded-xl p-4">
                            <p class="font-bold text-red-800 text-sm mb-2">🔬 বৈজ্ঞানিক তথ্য: <span class="italic">Pyricularia oryzae</span></p>
                            <div class="grid grid-cols-2 gap-2 text-xs text-red-700">
                                <div>✓ ছত্রাক দ্বারা সৃষ্ট</div>
                                <div>✓ বায়ু ও পানির মাধ্যমে ছড়ায়</div>
                                <div>✓ ২৫-২৮°C তাপমাত্রায় বেশি</div>
                                <div>✓ রাতে আর্দ্রতা ৯০%+ এ সক্রিয়</div>
                            </div>
                        </div>
                    </div>`;
                }
            },
            // STEP 3 — মাপি
            {
                title: "মাপি — ক্ষতির মাত্রা নির্ণয়",
                timerSeconds: 60,
                render: (container) => {
                    window.blastCount = 28;
                    container.innerHTML = `
                    <div class="space-y-4 flex-grow">
                        <div class="bg-amber-50 border border-amber-200 rounded-xl p-3">
                            <p class="font-bold text-amber-800 text-sm"><i class="fa-solid fa-calculator mr-2"></i>১০০ গাছের মধ্যে কতটি আক্রান্ত?</p>
                            <p class="text-amber-700 text-xs mt-1">সতর্কতা স্তর (Economic Threshold Level): ২০% — এর বেশি হলে চিকিৎসা জরুরি</p>
                        </div>

                        <!-- Counter -->
                        <div class="flex items-center justify-center gap-6">
                            <button onclick="changeBlastCount(-5)" class="w-12 h-12 bg-red-100 hover:bg-red-200 text-red-700 rounded-full font-bold text-xl transition">−</button>
                            <div class="text-center">
                                <span id="blast-count" class="text-5xl font-bold text-amber-700">২৮</span>
                                <p class="text-sm text-gray-500">আক্রান্ত গাছ / ১০০</p>
                            </div>
                            <button onclick="changeBlastCount(5)" class="w-12 h-12 bg-green-100 hover:bg-green-200 text-green-700 rounded-full font-bold text-xl transition">+</button>
                        </div>

                        <!-- Threshold indicator -->
                        <div id="blast-threshold" class="bg-red-50 border border-red-200 rounded-xl p-3 text-center">
                            <p class="font-bold text-red-700">⚠️ সতর্কতা স্তর অতিক্রান্ত! জরুরি ব্যবস্থা নিন।</p>
                            <p class="text-sm text-red-600 mt-1">২৮% আক্রান্ত — চিকিৎসা না করলে ৪০% পর্যন্ত ফলন ক্ষতি</p>
                        </div>

                        <!-- Economic Loss Calculator -->
                        <div class="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
                            <p class="font-bold text-gray-800 text-sm mb-3"><i class="fa-solid fa-coins text-amber-500 mr-2"></i>ক্ষতির আর্থিক হিসাব</p>
                            <div class="space-y-2 text-sm">
                                <div class="flex justify-between">
                                    <span class="text-gray-600">মোট জমি:</span>
                                    <span class="font-bold">৩৩ শতক (১ বিঘা)</span>
                                </div>
                                <div class="flex justify-between">
                                    <span class="text-gray-600">বর্তমান ধানের মূল্য:</span>
                                    <span class="font-bold text-green-700">৳৮৫০/মণ</span>
                                </div>
                                <div class="flex justify-between">
                                    <span class="text-gray-600">আনুমানিক ফলন:</span>
                                    <span class="font-bold">১৬ মণ/বিঘা</span>
                                </div>
                                <div class="flex justify-between border-t pt-2">
                                    <span class="text-red-600 font-bold">চিকিৎসা না করলে ক্ষতি:</span>
                                    <span id="loss-calc" class="font-bold text-red-600">৳৫,৪৪০</span>
                                </div>
                            </div>
                        </div>
                    </div>`;
                    updateBlastThreshold();
                }
            },
            // STEP 4 — ভাবি
            {
                title: "ভাবি — সেরা চিকিৎসা বেছে নিন",
                timerSeconds: 75,
                render: (container) => {
                    container.innerHTML = `
                    <div class="space-y-4 flex-grow">
                        <div class="bg-blue-50 border border-blue-200 rounded-xl p-3">
                            <p class="font-bold text-blue-800 text-sm"><i class="fa-solid fa-scale-balanced mr-2"></i>IPM নীতিমালা অনুযায়ী সিদ্ধান্ত নিন</p>
                            <p class="text-blue-700 text-xs mt-1">সবচেয়ে কার্যকর ও পরিবেশবান্ধব পদ্ধতি বেছে নিন</p>
                        </div>

                        <div class="space-y-3" id="treatment-options">
                            <!-- Option A: Chemical -->
                            <div class="border-2 border-blue-300 bg-blue-50 rounded-xl p-4 cursor-pointer hover:shadow-md transition" onclick="selectTreatment(this,'chemical')">
                                <div class="flex items-start gap-3">
                                    <div class="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white flex-shrink-0">
                                        <i class="fa-solid fa-spray-can-sparkles"></i>
                                    </div>
                                    <div class="flex-1">
                                        <div class="flex justify-between items-center">
                                            <h4 class="font-bold text-blue-800">ট্রাইসাইক্লাজল স্প্রে ✓ সেরা</h4>
                                            <span class="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-bold">৯৫% কার্যকর</span>
                                        </div>
                                        <p class="text-sm text-gray-600 mt-1">০.১% দ্রবণ (Tricyclazole) — ১৫ লিটার পানিতে ৫ গ্রাম</p>
                                        <div class="grid grid-cols-3 gap-2 mt-2">
                                            <div class="text-center bg-white rounded-lg p-1.5 border">
                                                <p class="text-xs text-gray-500">খরচ</p>
                                                <p class="text-sm font-bold text-blue-600">৳৬০০</p>
                                            </div>
                                            <div class="text-center bg-white rounded-lg p-1.5 border">
                                                <p class="text-xs text-gray-500">কার্যকর হয়</p>
                                                <p class="text-sm font-bold text-green-600">৩-৫ দিন</p>
                                            </div>
                                            <div class="text-center bg-white rounded-lg p-1.5 border">
                                                <p class="text-xs text-gray-500">পরিবেশ ঝুঁকি</p>
                                                <p class="text-sm font-bold text-amber-600 risk-mid">মাঝারি</p>
                                            </div>
                                        </div>
                                        <div class="mt-2">
                                            <p class="text-xs text-gray-500 mb-1">পরিবেশ ঝুঁকি মাত্রা:</p>
                                            <div class="cost-bar"><div class="cost-fill risk-bar-mid" style="width:55%"></div></div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <!-- Option B: Biological -->
                            <div class="border-2 border-green-300 bg-green-50 rounded-xl p-4 cursor-pointer hover:shadow-md transition" onclick="selectTreatment(this,'bio')">
                                <div class="flex items-start gap-3">
                                    <div class="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center text-white flex-shrink-0">
                                        <i class="fa-solid fa-leaf"></i>
                                    </div>
                                    <div class="flex-1">
                                        <div class="flex justify-between items-center">
                                            <h4 class="font-bold text-green-800">ট্রাইকোডার্মা + কপার</h4>
                                            <span class="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-bold">৭০% কার্যকর</span>
                                        </div>
                                        <p class="text-sm text-gray-600 mt-1">জৈব ছত্রাক + কপার অক্সিক্লোরাইড মিশ্রণ</p>
                                        <div class="grid grid-cols-3 gap-2 mt-2">
                                            <div class="text-center bg-white rounded-lg p-1.5 border">
                                                <p class="text-xs text-gray-500">খরচ</p>
                                                <p class="text-sm font-bold text-green-600">৳৮৫০</p>
                                            </div>
                                            <div class="text-center bg-white rounded-lg p-1.5 border">
                                                <p class="text-xs text-gray-500">কার্যকর হয়</p>
                                                <p class="text-sm font-bold text-amber-600">৭-১০ দিন</p>
                                            </div>
                                            <div class="text-center bg-white rounded-lg p-1.5 border">
                                                <p class="text-xs text-gray-500">পরিবেশ ঝুঁকি</p>
                                                <p class="text-sm font-bold text-green-600 risk-low">কম</p>
                                            </div>
                                        </div>
                                        <div class="mt-2">
                                            <p class="text-xs text-gray-500 mb-1">পরিবেশ ঝুঁকি মাত্রা:</p>
                                            <div class="cost-bar"><div class="cost-fill risk-bar-low" style="width:25%"></div></div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <!-- Option C: Do Nothing -->
                            <div class="border-2 border-gray-200 bg-gray-50 rounded-xl p-4 cursor-pointer hover:shadow-md transition" onclick="selectTreatment(this,'nothing')">
                                <div class="flex items-start gap-3">
                                    <div class="w-10 h-10 bg-gray-400 rounded-lg flex items-center justify-center text-white flex-shrink-0">
                                        <i class="fa-solid fa-xmark"></i>
                                    </div>
                                    <div class="flex-1">
                                        <h4 class="font-bold text-gray-600">কিছু না করা — অপেক্ষা করুন</h4>
                                        <p class="text-sm text-gray-500 mt-1">রোগ এমনিতেই সেরে যেতে পারে</p>
                                        <p class="text-red-600 font-bold text-sm mt-2">⚠️ ঝুঁকি: ৫,৪৪০+ টাকা ক্ষতি হতে পারে</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div id="treatment-feedback" class="hidden"></div>
                    </div>`;
                }
            },
            // STEP 5 — ঠিক করি
            {
                title: "ঠিক করি — চূড়ান্ত পদক্ষেপ",
                timerSeconds: 60,
                render: (container) => {
                    container.innerHTML = `
                    <div class="space-y-4 flex-grow">
                        <div class="bg-green-50 border-l-4 border-green-600 rounded-r-xl p-4">
                            <h3 class="font-bold text-green-800 text-lg mb-3">✅ আপনার চিকিৎসা পরিকল্পনা</h3>
                            <ol class="space-y-2.5 text-green-700 text-sm">
                                <li class="flex items-start gap-2">
                                    <span class="font-bold bg-green-200 text-green-800 px-2 py-0.5 rounded text-xs mt-0.5">১</span>
                                    <span>সকাল ৭-৯টার মধ্যে <strong>ট্রাইসাইক্লাজল ০.১%</strong> স্প্রে করুন (১৫ লিটার পানিতে ৫ গ্রাম)</span>
                                </li>
                                <li class="flex items-start gap-2">
                                    <span class="font-bold bg-green-200 text-green-800 px-2 py-0.5 rounded text-xs mt-0.5">২</span>
                                    <span>১৫ দিন পর <strong>দ্বিতীয় স্প্রে</strong> — প্রতিরোধী চাপ এড়াতে ভিন্ন ছত্রাকনাশক ব্যবহার করুন</span>
                                </li>
                                <li class="flex items-start gap-2">
                                    <span class="font-bold bg-green-200 text-green-800 px-2 py-0.5 rounded text-xs mt-0.5">৩</span>
                                    <span><strong>নাইট্রোজেন সার কমিয়ে দিন</strong> — অতিরিক্ত নাইট্রোজেন ব্লাস্ট বাড়ায়</span>
                                </li>
                                <li class="flex items-start gap-2">
                                    <span class="font-bold bg-green-200 text-green-800 px-2 py-0.5 rounded text-xs mt-0.5">৪</span>
                                    <span>পরের মৌসুমে <strong>ব্লাস্ট প্রতিরোধী জাত</strong> (BRRI ধান-৭৫, ব্রি ধান-৮৭) ব্যবহার করুন</span>
                                </li>
                            </ol>
                        </div>

                        <!-- Cost-Benefit Simulation -->
                        <div class="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
                            <p class="font-bold text-gray-800 text-sm mb-3"><i class="fa-solid fa-chart-bar text-blue-500 mr-2"></i>সিমুলেশন: চিকিৎসার ফলাফল</p>
                            <div class="space-y-2.5">
                                <div>
                                    <div class="flex justify-between text-sm mb-1">
                                        <span class="text-gray-600">চিকিৎসা খরচ</span>
                                        <span class="font-bold text-red-600">− ৳৬০০</span>
                                    </div>
                                    <div class="cost-bar"><div class="cost-fill risk-bar-high" style="width:15%"></div></div>
                                </div>
                                <div>
                                    <div class="flex justify-between text-sm mb-1">
                                        <span class="text-gray-600">রক্ষিত ফলনের মূল্য</span>
                                        <span class="font-bold text-green-600">+ ৳৫,৪৪০</span>
                                    </div>
                                    <div class="cost-bar"><div class="cost-fill risk-bar-low" style="width:85%"></div></div>
                                </div>
                                <div class="bg-green-50 border border-green-200 rounded-lg p-2.5 flex justify-between items-center">
                                    <span class="font-bold text-green-800">নিট সাশ্রয়:</span>
                                    <span class="text-xl font-bold text-green-700">৳৪,৮৪০</span>
                                </div>
                            </div>
                        </div>

                        <!-- Spray Safety -->
                        <div class="bg-yellow-50 border border-yellow-200 rounded-xl p-3">
                            <p class="font-bold text-yellow-800 text-sm mb-2">⚠️ নিরাপদ স্প্রে নির্দেশিকা</p>
                            <div class="grid grid-cols-2 gap-2 text-xs text-yellow-700">
                                <div>✓ মাস্ক ও গ্লাভস পরুন</div>
                                <div>✓ বাতাসের বিরুদ্ধে স্প্রে নয়</div>
                                <div>✓ স্প্রে পরে হাত ধুন</div>
                                <div>✓ শিশু ও গর্ভবতী নারী দূরে রাখুন</div>
                            </div>
                        </div>
                    </div>`;
                }
            }
        ],
        result: {
            icon: "🏆",
            title: "চমৎকার! রোগ নিয়ন্ত্রণ সফল!",
            message: "আপনি সঠিকভাবে পাতা পোড়া রোগ নির্ণয় করে ৪,৮৪০ টাকা সাশ্রয় করেছেন।",
            advice: "ভবিষ্যতে BRRI ব্লাস্ট প্রতিরোধী জাত ব্যবহার করুন এবং নিয়মিত জমি পর্যবেক্ষণ রাখুন। আর্দ্র আবহাওয়ায় সপ্তাহে একবার জমি পরীক্ষা করুন।",
            moneySaved: "৳৪,৮৪০",
            score: 300
        }
    },

    // ─── Scenario 2: Stem Borer ───
    {
        id: 2,
        title: "কাণ্ড মাজরা পোকা (Stem Borer)",
        category: "pest",
        severity: "medium",
        icon: "fa-bug",
        iconBg: "bg-orange-600",
        color: "orange",
        image: "https://agritech.tnau.ac.in/crop_protection/images/crop_protection/rice/stemborerlarva.jpg",
        desc: "ধানের ডগা মরে যাচ্ছে — Dead Heart ও White Ear দেখা যাচ্ছে।",
        weatherNote: "🌡️ ৩০-৩৫°C তাপমাত্রায় কাণ্ড মাজরা পোকার ডিম ফোটে দ্রুত",
        marketPrice: 850,
        fieldArea: 33,
        timerSeconds: 90,
        decisions: [],
        steps: [
            {
                title: "দেখি — Dead Heart চিহ্নিত করুন",
                timerSeconds: 90,
                render: (container) => {
                    container.innerHTML = `
                    <div class="space-y-4 flex-grow">
                        <div class="bg-orange-50 border-l-4 border-orange-500 p-4 rounded-r-xl">
                            <h3 class="font-bold text-orange-800 mb-1">Dead Heart ও White Ear কী?</h3>
                            <p class="text-orange-700 text-sm">চারা অবস্থায় আক্রমণে মাঝের পাতা মরে (Dead Heart)। শীষ বের হওয়ার পর আক্রমণে শীষ সাদা হয় (White Ear) — দানা থাকে না।</p>
                        </div>

                        <div class="grid grid-cols-2 gap-3">
                            <div class="relative rounded-xl overflow-hidden shadow" style="height:128px">
                                <canvas id="canvas-borer-step" class="w-full h-full" style="display:block"></canvas>
                                <div class="absolute bottom-1 left-1 bg-black/60 text-white text-xs px-1.5 py-0.5 rounded">🔬 কাণ্ডের ভেতর</div>
                            </div>
                            <div class="space-y-2">
                                <div class="bg-red-50 p-2.5 rounded-lg border border-red-200">
                                    <p class="font-bold text-red-700 text-xs">Dead Heart (চারা অবস্থায়)</p>
                                    <p class="text-xs text-gray-600">কেন্দ্রীয় পাতা মরে, টান দিলে সহজে বের হয়</p>
                                </div>
                                <div class="bg-gray-50 p-2.5 rounded-lg border border-gray-200">
                                    <p class="font-bold text-gray-700 text-xs">White Ear (শীষ বের হওয়ার পর)</p>
                                    <p class="text-xs text-gray-600">সাদা শীষ, কোনো দানা নেই, ভেতরে শুঁয়োপোকা</p>
                                </div>
                                <div class="bg-amber-50 p-2.5 rounded-lg border border-amber-200">
                                    <p class="font-bold text-amber-700 text-xs">পোকার জীবনচক্র</p>
                                    <p class="text-xs text-gray-600">মথ ডিম পাতায় দেয় → শুঁয়োপোকা কাণ্ডে ঢোকে</p>
                                </div>
                            </div>
                        </div>

                        <!-- Field Scouting with W Pattern -->
                        <div class="bg-green-900 rounded-xl p-3">
                            <p class="text-green-300 text-xs mb-2 font-bold">W প্যাটার্নে পর্যবেক্ষণ — ক্লিক করুন</p>
                            <div id="field-map" class="relative w-full" style="height:100px;background:linear-gradient(180deg,#1a4d1a,#0d2b0d);border-radius:8px;overflow:hidden;">
                                <div style="position:absolute;inset:0;background:repeating-linear-gradient(0deg,transparent,transparent 18px,rgba(74,222,128,0.1) 18px,rgba(74,222,128,0.1) 19px)"></div>
                                <div id="wdot-0" onclick="game.scoutPoint(0)" class="field-dot active" style="position:absolute;left:8%;top:15%;cursor:pointer;z-index:5;font-size:8px;">🐛</div>
                                <div id="wdot-1" onclick="game.scoutPoint(1)" class="field-dot" style="position:absolute;left:27%;top:65%;cursor:pointer;z-index:5;"></div>
                                <div id="wdot-2" onclick="game.scoutPoint(2)" class="field-dot" style="position:absolute;left:48%;top:20%;cursor:pointer;z-index:5;"></div>
                                <div id="wdot-3" onclick="game.scoutPoint(3)" class="field-dot" style="position:absolute;left:70%;top:65%;cursor:pointer;z-index:5;"></div>
                                <div id="wdot-4" onclick="game.scoutPoint(4)" class="field-dot" style="position:absolute;left:88%;top:20%;cursor:pointer;z-index:5;"></div>
                                <svg style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;">
                                    <polyline points="10%,22% 30%,72% 50%,27% 73%,72% 90%,27%" fill="none" stroke="rgba(250,204,21,0.5)" stroke-width="2" stroke-dasharray="6,4"/>
                                </svg>
                            </div>
                            <p id="scout-status" class="text-yellow-300 text-xs mt-1.5">০/৫ স্থান পরীক্ষিত</p>
                        </div>
                    </div>`;
                    game.scoutedPoints = 0;
                    game.scoutFindings = [];
                }
            },
            {
                title: "বুঝি — পোকা সনাক্ত করুন",
                timerSeconds: 60,
                render: (container) => {
                    container.innerHTML = `
                    <div class="space-y-4 flex-grow">
                        <p class="font-bold text-gray-700">কাণ্ড কেটে ভেতরে কী দেখলেন?</p>
                        <div class="space-y-3">
                            <div class="diag-opt p-4 rounded-xl" onclick="selectDiag(this,'correct','✅ সঠিক! হলুদ-সাদা শুঁয়োপোকা = কাণ্ড মাজরা পোকা (Scirpophaga spp.) +৫০ পয়েন্ট')">
                                <span class="font-bold">✅ হলুদ-সাদা শুঁয়োপোকা কাণ্ডের ভেতরে</span>
                                <p class="text-sm text-gray-500 mt-1">কাণ্ডে সুড়ঙ্গ করছে — বৈজ্ঞানিক নাম: <em>Scirpophaga spp.</em></p>
                            </div>
                            <div class="diag-opt p-4 rounded-xl" onclick="selectDiag(this,'wrong','❌ কালো ছত্রাক = ছত্রাক সংক্রমণ, পোকা নয়')">
                                <span class="font-bold">❌ কালো ছত্রাক ও পচন</span>
                                <p class="text-sm text-gray-500 mt-1">ছত্রাক সংক্রমণ</p>
                            </div>
                            <div class="diag-opt p-4 rounded-xl" onclick="selectDiag(this,'wrong','❌ শিকড় পচা = জলাবদ্ধতার সমস্যা, ভিন্ন চিকিৎসা')">
                                <span class="font-bold">❌ শিকড় পচা ও দুর্গন্ধ</span>
                                <p class="text-sm text-gray-500 mt-1">জলাবদ্ধতার কারণে শিকড় নষ্ট</p>
                            </div>
                        </div>
                        <div id="pathogen-info" class="hidden bg-orange-50 border border-orange-200 rounded-xl p-3">
                            <p class="font-bold text-orange-800 text-sm">🐛 কাণ্ড মাজরা পোকার জীবনচক্র</p>
                            <p class="text-xs text-orange-700 mt-1">মথ পাতায় ডিম দেয় → ১০ দিনে শুঁয়োপোকা বের হয় → কাণ্ডে ঢুকে ভেতর খায় → ৩০-৪৫ দিনে পূর্ণাঙ্গ মথ হয়</p>
                        </div>
                    </div>`;
                }
            },
            {
                title: "মাপি — পোকার সংখ্যা গণনা (ETL)",
                timerSeconds: 60,
                render: (container) => {
                    window.borer_count = 8;
                    container.innerHTML = `
                    <div class="space-y-4 flex-grow">
                        <div class="bg-amber-50 border border-amber-200 rounded-xl p-3">
                            <p class="font-bold text-amber-800 text-sm">১০০ গোছায় Dead Heart গণনা করুন</p>
                            <p class="text-xs text-amber-700 mt-1">ETL (Economic Threshold Level): ১০% Dead Heart — এর বেশি হলে ব্যবস্থা নিন</p>
                        </div>

                        <div class="flex items-center justify-center gap-6">
                            <button onclick="changeBorerCount(-1)" class="w-12 h-12 bg-red-100 hover:bg-red-200 text-red-700 rounded-full font-bold text-xl transition">−</button>
                            <div class="text-center">
                                <span id="borer-count-display" class="text-5xl font-bold text-amber-700">৮</span>
                                <p class="text-sm text-gray-500">Dead Heart / ১০০ গোছা</p>
                            </div>
                            <button onclick="changeBorerCount(1)" class="w-12 h-12 bg-green-100 hover:bg-green-200 text-green-700 rounded-full font-bold text-xl transition">+</button>
                        </div>

                        <div id="borer-threshold" class="bg-green-50 border border-green-200 rounded-xl p-3 text-center">
                            <p class="font-bold text-green-700">✅ ৮% — ETL এর নিচে, নিরাপদ</p>
                            <p class="text-sm text-green-600 mt-1">প্রাকৃতিক শত্রু (মাকড়শা, পরজীবী বোলতা) নিয়ন্ত্রণে আছে</p>
                        </div>

                        <!-- Pheromone Trap Reading -->
                        <div class="bg-white border border-gray-200 rounded-xl p-3 shadow-sm">
                            <p class="font-bold text-gray-700 text-sm mb-2"><i class="fa-solid fa-flask mr-2 text-purple-500"></i>ফেরোমন ফাঁদের ফলাফল (৭ দিনে)</p>
                            <div class="flex items-center gap-3">
                                <div class="flex-1 bg-gray-100 rounded-full h-4 overflow-hidden">
                                    <div class="h-full bg-orange-400 rounded-full" style="width:45%"></div>
                                </div>
                                <span class="text-sm font-bold text-orange-600">৪৫ মথ/ফাঁদ</span>
                            </div>
                            <p class="text-xs text-gray-500 mt-1">সতর্কতা স্তর: ৫০ মথ/ফাঁদ/সপ্তাহ — এখনও নিরাপদ</p>
                        </div>
                    </div>`;
                    updateBorerThreshold();
                }
            },
            {
                title: "ভাবি — IPM কৌশল নির্বাচন",
                timerSeconds: 75,
                render: (container) => {
                    container.innerHTML = `
                    <div class="space-y-3 flex-grow">
                        <div class="bg-green-50 border border-green-200 rounded-xl p-3">
                            <p class="font-bold text-green-800 text-sm">পোকার সংখ্যা ETL এর নিচে — জৈব পদ্ধতিই যথেষ্ট</p>
                        </div>

                        <!-- Best Option -->
                        <div class="border-2 border-green-400 bg-green-50 rounded-xl p-4 cursor-pointer hover:shadow-md transition" onclick="selectTreatment(this,'ipm_best')">
                            <div class="flex gap-3">
                                <div class="w-10 h-10 bg-green-700 rounded-lg flex items-center justify-center text-white flex-shrink-0">🌿</div>
                                <div class="flex-1">
                                    <div class="flex justify-between">
                                        <h4 class="font-bold text-green-800">জৈব IPM পদ্ধতি ✓ সেরা</h4>
                                        <span class="text-xs bg-green-200 text-green-800 px-2 py-0.5 rounded-full font-bold">৮৫% কার্যকর</span>
                                    </div>
                                    <ul class="text-xs text-gray-600 mt-2 space-y-1">
                                        <li>• ৫০টি ফেরোমন ফাঁদ/হেক্টর স্থাপন করুন</li>
                                        <li>• ট্রাইকোগ্রামা পরজীবী পোকা ছেড়ে দিন</li>
                                        <li>• Dead Heart গাছ তুলে মাটিতে পুঁতুন</li>
                                        <li>• সমান ভাগে নাইট্রোজেন সার দিন</li>
                                    </ul>
                                    <p class="text-green-600 font-bold text-xs mt-2">খরচ: ৳৪০০ | পরিবেশবান্ধব</p>
                                </div>
                            </div>
                        </div>

                        <!-- Chemical (secondary) -->
                        <div class="border-2 border-blue-200 bg-blue-50 rounded-xl p-4 cursor-pointer hover:shadow-md transition" onclick="selectTreatment(this,'chemical2')">
                            <div class="flex gap-3">
                                <div class="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white flex-shrink-0">💊</div>
                                <div class="flex-1">
                                    <h4 class="font-bold text-blue-800">কার্বোফুরান দানা সার</h4>
                                    <p class="text-xs text-gray-600 mt-1">ETL অতিক্রম করলে (১০%+) ব্যবহার করুন — এখন প্রয়োজন নেই</p>
                                    <p class="text-amber-600 font-bold text-xs mt-1">খরচ: ৳৯০০ | পরিবেশ ঝুঁকি বেশি</p>
                                </div>
                            </div>
                        </div>

                        <div id="treatment-feedback" class="hidden"></div>
                    </div>`;
                }
            },
            {
                title: "ঠিক করি — বাস্তব পদক্ষেপ নিন",
                timerSeconds: 60,
                render: (container) => {
                    container.innerHTML = `
                    <div class="space-y-4 flex-grow">
                        <div class="bg-green-50 border-l-4 border-green-600 rounded-r-xl p-4">
                            <h3 class="font-bold text-green-800 text-base mb-3">✅ ৭ দিনের কর্মপরিকল্পনা</h3>
                            <div class="space-y-2 text-sm">
                                <div class="flex gap-3 items-start">
                                    <span class="bg-green-200 text-green-800 px-2 py-0.5 rounded text-xs font-bold flex-shrink-0">দিন ১</span>
                                    <span class="text-green-700">৫০টি ফেরোমন ফাঁদ স্থাপন — জমির সব কোণে সমান দূরত্বে</span>
                                </div>
                                <div class="flex gap-3 items-start">
                                    <span class="bg-green-200 text-green-800 px-2 py-0.5 rounded text-xs font-bold flex-shrink-0">দিন ২</span>
                                    <span class="text-green-700">ট্রাইকোগ্রামা কার্ড (১ লক্ষ ডিম/কার্ড) প্রতি বিঘায় ৫টি</span>
                                </div>
                                <div class="flex gap-3 items-start">
                                    <span class="bg-amber-200 text-amber-800 px-2 py-0.5 rounded text-xs font-bold flex-shrink-0">প্রতিদিন</span>
                                    <span class="text-green-700">Dead Heart গাছ তুলে মাটিতে চাপা দিন — শুঁয়োপোকা মারা পড়বে</span>
                                </div>
                                <div class="flex gap-3 items-start">
                                    <span class="bg-blue-200 text-blue-800 px-2 py-0.5 rounded text-xs font-bold flex-shrink-0">দিন ৭</span>
                                    <span class="text-green-700">ফাঁদের পোকা গণনা — ৫০+ হলে কীটনাশক বিবেচনা করুন</span>
                                </div>
                            </div>
                        </div>

                        <div class="grid grid-cols-3 gap-3">
                            <div class="bg-white border rounded-xl p-3 text-center shadow-sm">
                                <p class="text-xs text-gray-500">IPM খরচ</p>
                                <p class="text-xl font-bold text-blue-600">৳৪০০</p>
                            </div>
                            <div class="bg-white border rounded-xl p-3 text-center shadow-sm">
                                <p class="text-xs text-gray-500">রাসায়নিক সাশ্রয়</p>
                                <p class="text-xl font-bold text-green-600">৳৫০০</p>
                            </div>
                            <div class="bg-white border rounded-xl p-3 text-center shadow-sm">
                                <p class="text-xs text-gray-500">পরিবেশ উপকার</p>
                                <p class="text-xl font-bold text-emerald-600">🌿 উচ্চ</p>
                            </div>
                        </div>

                        <!-- Natural Enemy Conservation -->
                        <div class="bg-amber-50 border border-amber-200 rounded-xl p-3">
                            <p class="font-bold text-amber-800 text-sm mb-1">🦅 প্রাকৃতিক শত্রু সংরক্ষণ</p>
                            <p class="text-xs text-amber-700">মাকড়শা, পরজীবী বোলতা ও লেডিবার্ড বিটল কাণ্ড মাজরার প্রাকৃতিক শত্রু। অপ্রয়োজনীয় কীটনাশক ব্যবহার এদের ধ্বংস করে।</p>
                        </div>
                    </div>`;
                }
            }
        ],
        result: {
            icon: "🌾",
            title: "IPM প্রয়োগ সফল! পরিবেশ রক্ষা!",
            message: "আপনি জৈব পদ্ধতিতে কাণ্ড মাজরা নিয়ন্ত্রণ করে রাসায়নিক খরচ বাঁচিয়েছেন।",
            advice: "সবসময় ETL পরীক্ষা করে সিদ্ধান্ত নিন। প্রয়োজনের বেশি কীটনাশক পরিবেশ ও স্বাস্থ্য ক্ষতি করে।",
            moneySaved: "৳৫,৬০০",
            score: 280
        }
    },

    // ─── Scenario 3: Nitrogen Deficiency ───
    {
        id: 3,
        title: "নাইট্রোজেনের অভাব (N-Deficiency)",
        category: "nutrient",
        severity: "low",
        icon: "fa-flask",
        iconBg: "bg-yellow-600",
        color: "yellow",
        image: "https://www.knowledgebank.irri.org/images/stories/nitrogen-deficiency-field.jpg",
        desc: "ধানের পাতা হলুদ হচ্ছে, গাছ বামন দেখাচ্ছে।",
        weatherNote: "🌧️ অতিরিক্ত বৃষ্টিতে নাইট্রোজেন লিচিং বেড়ে যায়",
        marketPrice: 850,
        fieldArea: 33,
        timerSeconds: 90,
        decisions: [],
        steps: [
            {
                title: "দেখি — পাতার রঙ বিশ্লেষণ",
                timerSeconds: 90,
                render: (container) => {
                    container.innerHTML = `
                    <div class="space-y-4 flex-grow">
                        <div class="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded-r-xl">
                            <h3 class="font-bold text-yellow-800 mb-1">পাতার রঙ দেখুন</h3>
                            <p class="text-yellow-700 text-sm">পুরনো পাতা থেকে হলুদ হওয়া শুরু = নাইট্রোজেন অভাব। নতুন পাতা থেকে = জিংক/সালফার অভাব।</p>
                        </div>
                        <div class="grid grid-cols-2 gap-3">
                            <div class="relative rounded-xl overflow-hidden shadow" style="height:128px">
                                <canvas id="canvas-ndefic-step" class="w-full h-full" style="display:block"></canvas>
                                <div class="absolute bottom-1 left-1 bg-black/60 text-white text-xs px-1.5 py-0.5 rounded">🔬 পাতার রঙ তুলনা</div>
                            </div>
                            <div class="space-y-2">
                                <div class="bg-yellow-50 p-2.5 rounded-lg border border-yellow-200">
                                    <p class="font-bold text-yellow-700 text-xs">N-অভাব</p>
                                    <p class="text-xs text-gray-600">পুরনো পাতা হলুদ, সমান রঙ, সরু গাছ</p>
                                </div>
                                <div class="bg-green-50 p-2.5 rounded-lg border border-green-200">
                                    <p class="font-bold text-green-700 text-xs">স্বাস্থ্যকর</p>
                                    <p class="text-xs text-gray-600">গাঢ় সবুজ, খাড়া, তেজি</p>
                                </div>
                                <div class="bg-blue-50 p-2.5 rounded-lg border border-blue-200">
                                    <p class="font-bold text-blue-700 text-xs">Zn-অভাব</p>
                                    <p class="text-xs text-gray-600">নতুন পাতায় মরচে রঙের দাগ</p>
                                </div>
                            </div>
                        </div>

                        <!-- Field map with yellowing spots -->
                        <div class="bg-green-900 rounded-xl p-3">
                            <p class="text-green-300 text-xs mb-2 font-bold">জমিতে হলুদ পাতার বিস্তার দেখুন</p>
                            <div id="field-map" class="relative w-full" style="height:90px;background:linear-gradient(180deg,#1a4d1a,#0d2b0d);border-radius:8px;overflow:hidden;">
                                <div style="position:absolute;inset:0;background:repeating-linear-gradient(0deg,transparent,transparent 16px,rgba(74,222,128,0.1) 16px,rgba(74,222,128,0.1) 17px)"></div>
                                <div id="wdot-0" onclick="game.scoutPoint(0)" class="field-dot active" style="position:absolute;left:8%;top:15%;cursor:pointer;z-index:5;font-size:8px;">🌿</div>
                                <div id="wdot-1" onclick="game.scoutPoint(1)" class="field-dot" style="position:absolute;left:27%;top:65%;cursor:pointer;z-index:5;"></div>
                                <div id="wdot-2" onclick="game.scoutPoint(2)" class="field-dot" style="position:absolute;left:48%;top:20%;cursor:pointer;z-index:5;"></div>
                                <div id="wdot-3" onclick="game.scoutPoint(3)" class="field-dot" style="position:absolute;left:70%;top:65%;cursor:pointer;z-index:5;"></div>
                                <div id="wdot-4" onclick="game.scoutPoint(4)" class="field-dot" style="position:absolute;left:88%;top:20%;cursor:pointer;z-index:5;"></div>
                                <!-- Yellow patches -->
                                <div style="position:absolute;left:30%;top:20%;width:25%;height:60%;background:rgba(234,179,8,0.25);border-radius:8px;pointer-events:none;"></div>
                            </div>
                            <p id="scout-status" class="text-yellow-300 text-xs mt-1.5">০/৫ স্থান পরীক্ষিত</p>
                        </div>
                    </div>`;
                    game.scoutedPoints = 0;
                    game.scoutFindings = [];
                }
            },
            {
                title: "বুঝি — ঘাটতির ধরন নির্ণয়",
                timerSeconds: 60,
                render: (container) => {
                    container.innerHTML = `
                    <div class="space-y-4 flex-grow">
                        <p class="font-bold text-gray-800">কোন পাতা থেকে হলুদ হওয়া শুরু?</p>
                        <div class="space-y-3">
                            <div class="diag-opt p-4 rounded-xl" onclick="selectDiag(this,'correct','✅ নিচের পাতা থেকে = নাইট্রোজেন অভাব! নাইট্রোজেন মোবাইল পুষ্টি — পুরনো পাতা থেকে নতুনে সরে যায়।')">
                                <span class="font-bold">✅ নিচের পুরনো পাতা থেকে হলুদ শুরু</span>
                                <p class="text-sm text-gray-500 mt-1">নাইট্রোজেন অভাবের বৈশিষ্ট্য</p>
                            </div>
                            <div class="diag-opt p-4 rounded-xl" onclick="selectDiag(this,'wrong','❌ উপরের পাতা থেকে = জিংক বা সালফারের অভাব। ভিন্ন চিকিৎসা দরকার।')">
                                <span class="font-bold">❌ উপরের নতুন পাতা থেকে</span>
                                <p class="text-sm text-gray-500 mt-1">জিংক বা সালফারের অভাব</p>
                            </div>
                            <div class="diag-opt p-4 rounded-xl" onclick="selectDiag(this,'wrong','❌ সব পাতায় একসাথে হলুদ = মাটির pH সমস্যা বা পানির অভাব')">
                                <span class="font-bold">❌ সমস্ত পাতা একসাথে হলুদ</span>
                                <p class="text-sm text-gray-500 mt-1">পানির অভাব বা pH সমস্যা</p>
                            </div>
                        </div>
                        <div id="pathogen-info" class="hidden bg-yellow-50 border border-yellow-200 rounded-xl p-3">
                            <p class="font-bold text-yellow-800 text-sm">💡 কেন নাইট্রোজেন মোবাইল?</p>
                            <p class="text-xs text-yellow-700 mt-1">নাইট্রোজেন গাছের মধ্যে স্থানান্তরিত হতে পারে। অভাব হলে পুরনো পাতা থেকে নতুন পাতায় চলে যায় — তাই পুরনো পাতা আগে হলুদ হয়।</p>
                        </div>
                    </div>`;
                }
            },
            {
                title: "মাপি — LCC দিয়ে মাত্রা পরিমাপ",
                timerSeconds: 60,
                render: (container) => {
                    container.innerHTML = `
                    <div class="space-y-4 flex-grow">
                        <div class="bg-amber-50 border border-amber-200 rounded-xl p-3">
                            <p class="font-bold text-amber-800 text-sm"><i class="fa-solid fa-palette mr-2"></i>পাতার রঙ কার্ড (LCC) দিয়ে পরিমাপ</p>
                            <p class="text-amber-700 text-xs mt-1">IRRI-এর LCC কার্ডের ৪টি রঙের সাথে পাতার রঙ মিলিয়ে দেখুন। রঙ ৩ বা তার নিচে হলে ইউরিয়া দিন।</p>
                        </div>

                        <!-- LCC Color Selector -->
                        <div class="bg-gray-50 border border-gray-200 rounded-xl p-4">
                            <p class="font-bold text-gray-700 text-sm mb-3">পাতার রঙ বেছে নিন:</p>
                            <div class="flex gap-4 justify-center" id="lcc-colors">
                                <div onclick="selectLCC(this,1,'bad')" class="cursor-pointer text-center group">
                                    <div class="w-16 h-16 rounded-xl border-3 border-gray-200 group-hover:border-gray-600 transition shadow"
                                        style="background:#e8d800;border:2px solid #d4c800;"></div>
                                    <p class="text-xs text-gray-500 mt-1">১ — গাঢ় হলুদ</p>
                                    <p class="text-xs text-red-600 font-bold">মারাত্মক</p>
                                </div>
                                <div onclick="selectLCC(this,2,'bad')" class="cursor-pointer text-center group">
                                    <div class="w-16 h-16 rounded-xl border-3 border-gray-200 group-hover:border-gray-600 transition shadow"
                                        style="background:#c8c800;border:2px solid #b4b400;"></div>
                                    <p class="text-xs text-gray-500 mt-1">২ — হলুদ-সবুজ</p>
                                    <p class="text-xs text-red-600 font-bold">অভাব</p>
                                </div>
                                <div onclick="selectLCC(this,3,'warn')" class="cursor-pointer text-center group">
                                    <div class="w-16 h-16 rounded-xl border-3 border-gray-200 group-hover:border-gray-600 transition shadow"
                                        style="background:#8bc34a;border:2px solid #7ab340;"></div>
                                    <p class="text-xs text-gray-500 mt-1">৩ — হালকা সবুজ</p>
                                    <p class="text-xs text-amber-600 font-bold">সতর্ক</p>
                                </div>
                                <div onclick="selectLCC(this,4,'ok')" class="cursor-pointer text-center group">
                                    <div class="w-16 h-16 rounded-xl border-3 border-gray-200 group-hover:border-gray-600 transition shadow"
                                        style="background:#4caf50;border:2px solid #3d9f42;"></div>
                                    <p class="text-xs text-gray-500 mt-1">৪ — গাঢ় সবুজ</p>
                                    <p class="text-xs text-green-600 font-bold">আদর্শ</p>
                                </div>
                            </div>
                            <div id="lcc-result" class="mt-4 text-center bg-amber-50 rounded-lg p-3">
                                <p class="text-amber-700 font-bold">রঙ নির্বাচন করুন →</p>
                            </div>
                        </div>

                        <!-- SPAD Meter info -->
                        <div class="bg-blue-50 border border-blue-200 rounded-xl p-3">
                            <p class="font-bold text-blue-800 text-xs mb-1">📱 বিকল্প: স্মার্টফোন অ্যাপ দিয়ে পাতার রঙ পরিমাপ</p>
                            <p class="text-xs text-blue-700">RiceNet বা Plantix অ্যাপ দিয়ে পাতার ছবি তুলে N-অভাব নির্ণয় করুন — বিনামূল্যে!</p>
                        </div>
                    </div>`;
                }
            },
            {
                title: "ভাবি — সার প্রয়োগ পরিকল্পনা",
                timerSeconds: 60,
                render: (container) => {
                    container.innerHTML = `
                    <div class="space-y-4 flex-grow">
                        <div class="grid grid-cols-1 gap-3">
                            <div class="border-2 border-green-400 bg-green-50 rounded-xl p-4 cursor-pointer hover:shadow-md transition" onclick="selectTreatment(this,'urea')">
                                <div class="flex gap-3">
                                    <div class="w-10 h-10 bg-green-700 rounded-lg flex items-center justify-center text-2xl flex-shrink-0">🌿</div>
                                    <div class="flex-1">
                                        <div class="flex justify-between">
                                            <h4 class="font-bold text-green-800">ইউরিয়া সার ✓ সেরা</h4>
                                            <span class="text-xs bg-green-100 text-green-700 px-2 rounded-full font-bold">৪৬% N</span>
                                        </div>
                                        <p class="text-xs text-gray-600 mt-1">বিঘায় ৮ কেজি — জমিতে পানি রেখে ছিটান, ৩ দিন পানি ধরুন</p>
                                        <div class="grid grid-cols-3 gap-2 mt-2">
                                            <div class="bg-white rounded p-1.5 text-center border">
                                                <p class="text-xs text-gray-500">খরচ/বিঘা</p>
                                                <p class="text-sm font-bold text-green-600">৳২৪০</p>
                                            </div>
                                            <div class="bg-white rounded p-1.5 text-center border">
                                                <p class="text-xs text-gray-500">কার্যকর</p>
                                                <p class="text-sm font-bold text-green-600">৩-৫ দিন</p>
                                            </div>
                                            <div class="bg-white rounded p-1.5 text-center border">
                                                <p class="text-xs text-gray-500">ফলন বৃদ্ধি</p>
                                                <p class="text-sm font-bold text-blue-600">+১৫%</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div class="border-2 border-amber-200 bg-amber-50 rounded-xl p-4 cursor-pointer hover:shadow-md transition" onclick="selectTreatment(this,'compost')">
                                <div class="flex gap-3">
                                    <div class="w-10 h-10 bg-amber-600 rounded-lg flex items-center justify-center text-2xl flex-shrink-0">♻️</div>
                                    <div class="flex-1">
                                        <h4 class="font-bold text-amber-800">জৈব/কম্পোস্ট সার</h4>
                                        <p class="text-xs text-gray-600 mt-1">মাটির স্বাস্থ্য উন্নত করে, দীর্ঘমেয়াদী সমাধান</p>
                                        <div class="grid grid-cols-3 gap-2 mt-2">
                                            <div class="bg-white rounded p-1.5 text-center border">
                                                <p class="text-xs text-gray-500">খরচ</p>
                                                <p class="text-sm font-bold text-amber-600">৳১৫০</p>
                                            </div>
                                            <div class="bg-white rounded p-1.5 text-center border">
                                                <p class="text-xs text-gray-500">কার্যকর</p>
                                                <p class="text-sm font-bold text-amber-600">১৫-২০ দিন</p>
                                            </div>
                                            <div class="bg-white rounded p-1.5 text-center border">
                                                <p class="text-xs text-gray-500">মাটি স্বাস্থ্য</p>
                                                <p class="text-sm font-bold text-green-600">উচ্চ</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div id="treatment-feedback" class="hidden"></div>
                    </div>`;
                }
            },
            {
                title: "ঠিক করি — সার প্রয়োগের সঠিক পদ্ধতি",
                timerSeconds: 60,
                render: (container) => {
                    container.innerHTML = `
                    <div class="space-y-4 flex-grow">
                        <div class="bg-green-50 border-l-4 border-green-600 rounded-r-xl p-4">
                            <h3 class="font-bold text-green-800 text-base mb-3">✅ ইউরিয়া প্রয়োগের বৈজ্ঞানিক পদ্ধতি</h3>
                            <div class="space-y-2 text-sm">
                                <div class="flex gap-3 items-start">
                                    <span class="bg-green-200 text-green-800 px-2 py-0.5 rounded text-xs font-bold flex-shrink-0">ধাপ ১</span>
                                    <span class="text-green-700">জমিতে ৩-৫ সেমি পানি রাখুন — শুকনো জমিতে দিলে গ্যাস হয়ে উড়ে যায়</span>
                                </div>
                                <div class="flex gap-3 items-start">
                                    <span class="bg-green-200 text-green-800 px-2 py-0.5 rounded text-xs font-bold flex-shrink-0">ধাপ ২</span>
                                    <span class="text-green-700">বিঘায় ৮ কেজি ইউরিয়া সমানভাবে ছিটান — বিকেলে দিন (গরমে বাষ্পীভবন কম)</span>
                                </div>
                                <div class="flex gap-3 items-start">
                                    <span class="bg-green-200 text-green-800 px-2 py-0.5 rounded text-xs font-bold flex-shrink-0">ধাপ ৩</span>
                                    <span class="text-green-700">ছিটানোর পর ৩ দিন পানি ধরে রাখুন — N মাটিতে শোষিত হবে</span>
                                </div>
                                <div class="flex gap-3 items-start">
                                    <span class="bg-blue-200 text-blue-800 px-2 py-0.5 rounded text-xs font-bold flex-shrink-0">পরে</span>
                                    <span class="text-green-700">৭ দিন পর LCC দিয়ে পুনরায় পরিমাপ করুন</span>
                                </div>
                            </div>
                        </div>

                        <div class="grid grid-cols-2 gap-3">
                            <div class="bg-white border rounded-xl p-3 shadow-sm text-center">
                                <p class="text-xs text-gray-500">সার খরচ</p>
                                <p class="text-2xl font-bold text-blue-600">৳২৪০</p>
                            </div>
                            <div class="bg-white border rounded-xl p-3 shadow-sm text-center">
                                <p class="text-xs text-gray-500">ফলন বৃদ্ধি (+১৫%)</p>
                                <p class="text-2xl font-bold text-green-600">+৳২,০৪০</p>
                            </div>
                        </div>

                        <!-- Soil Health Tip -->
                        <div class="bg-amber-50 border border-amber-200 rounded-xl p-3">
                            <p class="font-bold text-amber-800 text-sm mb-1">🔬 দীর্ঘমেয়াদী সমাধান</p>
                            <p class="text-xs text-amber-700">প্রতি ৩ বছরে মাটি পরীক্ষা করুন (SRDI কেন্দ্রে)। জৈব সার + রাসায়নিক সারের মিশ্রণে মাটির স্বাস্থ্য ভালো থাকে।</p>
                        </div>
                    </div>`;
                }
            }
        ],
        result: {
            icon: "🌿",
            title: "পুষ্টি ঘাটতি সমাধান!",
            message: "LCC ব্যবহার করে সঠিক সময়ে সার দিয়ে ফলন ১৫% বাড়িয়েছেন।",
            advice: "অতিরিক্ত সার পরিবেশ দূষণ করে ও টাকা নষ্ট করে। LCC দিয়ে সঠিক পরিমাণ নির্ধারণ করুন।",
            moneySaved: "৳৩,২০০",
            score: 220
        }
    }
];

// ═══════════════════════════════════════════════════════
//  GAME ENGINE
// ═══════════════════════════════════════════════════════
const game = {
    currentScenario: null,
    currentStep: 0,
    totalSteps: 5,
    score: 0,
    xp: 0,
    fieldHealth: 85,
    hintUsed: false,
    decisionLog: [],
    scoutedPoints: 0,
    scoutFindings: [],
    correctAnswers: 0,

    start() {
        document.getElementById('screen-intro').classList.add('hidden');
        const ss = document.getElementById('screen-scenarios');
        ss.classList.remove('hidden');
        ss.style.display = 'block';
        this.renderScenarios();
        WeatherEngine.start('rain');
    },

    renderScenarios() {
        const list = document.getElementById('scenario-list');
        const catLabel = {disease:'রোগ', pest:'পোকা', nutrient:'পুষ্টি'};
        const sevLabel = {high:'🔴 জরুরি', medium:'🟡 মাঝারি', low:'🟢 স্বাভাবিক'};
        list.innerHTML = scenarios.map(s => `
            <div class="scenario-card glass rounded-2xl overflow-hidden" onclick="game.selectScenario(${s.id})">
                <div class="h-40 overflow-hidden relative">
                    <canvas id="sc-canvas-${s.id}" class="w-full h-full" style="display:block;background:#1a4d1a"></canvas>
                    <div class="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                    <div class="absolute top-2 right-2 flex gap-1.5">
                        <span class="bg-white/90 text-xs font-bold px-2 py-0.5 rounded-full text-gray-700">${catLabel[s.category]||s.category}</span>
                        <span class="bg-white/90 text-xs font-bold px-2 py-0.5 rounded-full">${sevLabel[s.severity]||''}</span>
                    </div>
                    <div class="absolute bottom-2 left-2 right-2">
                        <p class="text-white text-xs">${s.weatherNote}</p>
                    </div>
                </div>
                <div class="p-4 bg-white">
                    <h3 class="text-lg font-bold text-gray-800 mb-1">${s.title}</h3>
                    <p class="text-gray-500 text-sm mb-3">${s.desc}</p>
                    <button class="w-full bg-gradient-to-r from-green-700 to-green-600 text-white py-2 px-4 rounded-xl font-bold hover:from-green-800 text-sm flex items-center justify-center gap-2 transition">
                        <i class="fa-solid fa-magnifying-glass"></i> নির্ণয় শুরু করুন
                    </button>
                </div>
            </div>`).join('');
        setTimeout(() => FieldPainter.renderScenarioCards(scenarios), 80);
    },

    selectScenario(id) {
        this.currentScenario = scenarios.find(s => s.id === id);
        this.currentStep = 0;
        this.hintUsed = false;
        this.decisionLog = [];
        this.correctAnswers = 0;
        document.getElementById('screen-scenarios').classList.add('hidden');
        const ps = document.getElementById('screen-process');
        ps.classList.remove('hidden');
        ps.style.cssText = 'display:flex;flex-direction:column;gap:1rem;';

        // Set header
        const s = this.currentScenario;
        document.getElementById('sc-icon').className = `w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold ${s.iconBg}`;
        document.getElementById('sc-icon').innerHTML = `<i class="fa-solid ${s.icon}"></i>`;
        document.getElementById('sc-title').textContent = s.title;
        document.getElementById('weather-impact').textContent = s.weatherNote;

        this.renderStep();
    },

    renderStep() {
        const s = this.currentScenario;
        const step = s.steps[this.currentStep];

        // Update stepper
        for (let i = 0; i < 5; i++) {
            const node = document.getElementById('sn' + i);
            if (!node) continue;
            node.className = 'step-node ' + (i < this.currentStep ? 'step-done' : i === this.currentStep ? 'step-active' : 'step-todo');
        }
        for (let i = 0; i < 4; i++) {
            const line = document.getElementById('sl' + i + (i+1));
            if (line) line.style.background = i < this.currentStep ? '#16a34a' : '#d1d5db';
        }

        // Progress bar
        const pct = (this.currentStep / (this.totalSteps - 1)) * 100;
        const pf = document.getElementById('progress-fill');
        if (pf) pf.style.width = pct + '%';

        // Render step content
        const content = document.getElementById('process-content');
        content.innerHTML = `
            <div class="mb-4">
                <h2 class="text-xl font-bold text-green-900 display-font">${step.title}</h2>
                <p class="text-xs text-gray-400 mt-0.5">ধাপ ${this.currentStep + 1} / ${this.totalSteps}</p>
            </div>
            <div class="flex-grow flex flex-col" id="step-body"></div>`;
        step.render(document.getElementById('step-body'));
        FieldPainter.renderStepCanvas(this.currentScenario.id, this.currentStep);

        // Timer
        Timer.start(step.timerSeconds || 90, () => {
            this.score = Math.max(0, this.score - 30);
            this.updateStats();
            this.showTimerWarning();
        });

        // Buttons
        const prev = document.getElementById('btn-prev');
        if (prev) prev.disabled = this.currentStep === 0;
        const next = document.getElementById('btn-next');
        if (next) {
            next.innerHTML = this.currentStep === this.totalSteps - 1
                ? 'ফলাফল দেখুন <i class="fa-solid fa-flag-checkered ml-2"></i>'
                : 'পরবর্তী <i class="fa-solid fa-arrow-right ml-2"></i>';
        }

        this.hintUsed = false;
    },

    scoutPoint(index) {
        const dot = document.getElementById('wdot-' + index);
        if (!dot || dot.classList.contains('scouted') || dot.classList.contains('problem')) return;

        this.scoutedPoints++;
        const findings = [
            'স্থান ১: ৩টি গাছে রোগের লক্ষণ দেখা গেছে',
            'স্থান ২: স্বাভাবিক — কোনো সমস্যা নেই',
            'স্থান ৩: ৮টি গাছ আক্রান্ত — সবচেয়ে বেশি',
            'স্থান ৪: ২টি গাছে হালকা লক্ষণ',
            'স্থান ৫: স্বাভাবিক'
        ];
        const isHotspot = index === 2;
        dot.className = `field-dot ${isHotspot ? 'problem' : 'scouted'}`;
        dot.textContent = isHotspot ? '⚠' : '✓';

        this.scoutFindings.push(findings[index]);

        const status = document.getElementById('scout-status');
        if (status) status.textContent = `${this.scoutedPoints}/৫ স্থান পরীক্ষিত`;

        const ff = document.getElementById('scout-findings');
        const fl = document.getElementById('findings-list');
        if (ff && fl) {
            ff.classList.remove('hidden');
            fl.innerHTML = this.scoutFindings.map(f => `<p>• ${f}</p>`).join('');
        }

        if (this.scoutedPoints === 5) {
            this.score += 30;
            this.xp += 10;
            this.updateStats();
        }
    },

    nextStep() {
        Timer.clear();
        if (this.currentStep < this.totalSteps - 1) {
            this.currentStep++;
            this.score += 40;
            this.xp += 15;
            this.updateStats();
            this.renderStep();
        } else {
            this.showResult();
        }
    },

    prevStep() {
        if (this.currentStep > 0) {
            Timer.clear();
            this.currentStep--;
            this.renderStep();
        }
    },

    showHint() {
        const hints = [
            "W প্যাটার্নে জমির ৫টি স্থানে গিয়ে ২০টি গাছ করে পরীক্ষা করুন — মোট ১০০টি।",
            "দাগের আকৃতি ও অবস্থান দেখুন। ঢেউ আকৃতির দাগ = ছত্রাক। গোলাকার = ব্যাকটেরিয়া।",
            "ETL (Economic Threshold Level) হলো সেই মাত্রা যেখানে চিকিৎসার খরচের চেয়ে ক্ষতি বেশি হয়।",
            "IPM মানে — রাসায়নিক সর্বশেষ বিকল্প। আগে জৈব ও প্রাকৃতিক পদ্ধতি চেষ্টা করুন।",
            "চিকিৎসার সময় বাতাসের দিক, তাপমাত্রা ও আর্দ্রতা বিবেচনা করুন।"
        ];
        document.getElementById('hint-text').textContent = hints[this.currentStep] || hints[0];
        document.getElementById('hint-modal').classList.remove('hidden');
        if (!this.hintUsed) {
            this.score = Math.max(0, this.score - 10);
            this.xp = Math.max(0, this.xp - 5);
            this.updateStats();
            this.hintUsed = true;
        }
    },

    showTimerWarning() {
        // Subtle flash
        const content = document.getElementById('process-content');
        if (content) {
            content.style.border = '2px solid #ef4444';
            setTimeout(() => content.style.border = '', 2000);
        }
    },

    updateStats() {
        const sd = document.getElementById('score-display');
        if (sd) { sd.textContent = this.score; sd.classList.add('count-pop'); setTimeout(() => sd.classList.remove('count-pop'), 500); }

        const xd = document.getElementById('xp-display');
        if (xd) xd.textContent = this.xp + ' XP';

        const xb = document.getElementById('xp-bar');
        if (xb) {
            const nextLevel = [100, 200, 350, 500];
            const levels = [[0,'সাধারণ কৃষক'],[100,'অভিজ্ঞ কৃষক'],[200,'দক্ষ কৃষক'],[350,'বিশেষজ্ঞ কৃষক'],[500,'কিংবদন্তি']];
            const current = levels.filter(l => this.xp >= l[0]).pop();
            const next = nextLevel.find(n => n > this.xp) || 500;
            const prev = current[0];
            const pct = Math.min(100, ((this.xp - prev) / (next - prev)) * 100);
            xb.style.width = pct + '%';

            const ld = document.getElementById('level-display');
            if (ld) ld.textContent = current[1];
        }

        const fh = document.getElementById('field-health');
        const ch = document.getElementById('current-health');
        if (fh) fh.textContent = this.fieldHealth + '%';
        if (ch) ch.textContent = this.fieldHealth + '%';
    },

    async showResult() {
        Timer.clear();
        WeatherEngine.stop();
        const r = this.currentScenario.result;
        const finalScore = this.score + r.score;
        this.score = finalScore;

        document.getElementById('screen-process').classList.add('hidden');
        const rs = document.getElementById('screen-result');
        rs.classList.remove('hidden');
        rs.style.cssText = 'display:flex;flex-direction:column;align-items:center;justify-content:center;';

        document.getElementById('result-icon').textContent = r.icon;
        document.getElementById('result-title').textContent = r.title;
        document.getElementById('result-message').textContent = r.message;
        document.getElementById('result-advice').textContent = r.advice;
        document.getElementById('final-score').textContent = finalScore;
        document.getElementById('money-saved').textContent = r.moneySaved;

        // Decisions summary
        const dl = document.getElementById('decisions-list');
        if (dl && this.decisionLog.length) {
            dl.innerHTML = this.decisionLog.map(d => `<p class="${d.correct ? 'text-green-700' : 'text-red-600'}">${d.correct ? '✅' : '❌'} ${d.text}</p>`).join('');
        } else if (dl) {
            dl.innerHTML = '<p class="text-green-700">✅ সব ধাপ সম্পন্ন করেছেন</p>';
        }

        this.updateStats();
        await StatsEngine.recordGame(finalScore, this.decisionLog);
        this.launchConfetti();
    },

    launchConfetti() {
        const colors = ['#16a34a','#4ade80','#fbbf24','#60a5fa','#f87171','#a78bfa'];
        for (let i = 0; i < 60; i++) {
            const el = document.createElement('div');
            el.className = 'confetti-piece';
            el.style.cssText = `
                left:${Math.random()*100}vw;
                top:-10px;
                background:${colors[Math.floor(Math.random()*colors.length)]};
                width:${6+Math.random()*10}px;
                height:${6+Math.random()*10}px;
                border-radius:${Math.random()>0.5?'50%':'2px'};
                animation-duration:${2+Math.random()*2}s;
                animation-delay:${Math.random()*1.5}s;
            `;
            document.body.appendChild(el);
            setTimeout(() => el.remove(), 5000);
        }
    },

    shareResult() {
        const r = this.currentScenario?.result;
        shareTextContent = `🌾 স্মার্ট কৃষক ৩.০ — আমার ফলাফল!\n\n✅ পরিস্থিতি: ${this.currentScenario?.title}\n🏆 স্কোর: ${this.score} পয়েন্ট\n💰 সাশ্রয়: ${r?.moneySaved}\n\n"দেখি-বুঝি-মাপি-ভাবি-ঠিক করি" পদ্ধতিতে সঠিক কৃষি সিদ্ধান্ত নিন!\n\n#স্বনির্ভর_কৃষি #SmartFarmer #KrishiAI`;
        document.getElementById('share-text-box').textContent = shareTextContent;
        document.getElementById('share-modal').classList.remove('hidden');
    },

    reset() {
        this.currentScenario = null;
        this.currentStep = 0;
        this.score = 0;
        this.xp = 0;
        this.fieldHealth = 85;
        this.decisionLog = [];
        this.updateStats();
        Timer.clear();
        const resultEl = document.getElementById('screen-result');
        resultEl.classList.add('hidden');
        resultEl.style.display = '';
        document.getElementById('screen-intro').classList.remove('hidden');
    }
};

// ═══════════════════════════════════════════════════════
//  GLOBAL HELPER FUNCTIONS
// ═══════════════════════════════════════════════════════
let shareTextContent = '';

function selectDiag(el, type, message) {
    document.querySelectorAll('.diag-opt').forEach(d => {
        d.classList.add('disabled');
        d.style.pointerEvents = 'none';
    });
    el.classList.add(type === 'correct' ? 'correct' : 'wrong');
    el.style.pointerEvents = 'auto';
    el.classList.remove('disabled');

    const fb = document.createElement('p');
    fb.className = `font-bold text-sm mt-2 ${type === 'correct' ? 'text-green-600' : 'text-red-600'}`;
    fb.textContent = message || (type === 'correct' ? '✅ সঠিক! +৫০ পয়েন্ট' : '❌ ভুল হয়েছে');
    el.appendChild(fb);

    if (type === 'correct') {
        game.score += 50; game.xp += 20; game.correctAnswers++;
        game.decisionLog.push({ correct: true, text: message || 'সঠিক নির্ণয়' });
        game.updateStats();
        // Reveal pathogen info
        const pi = document.getElementById('pathogen-info');
        if (pi) { pi.classList.remove('hidden'); pi.classList.add('pop'); }
    } else {
        game.decisionLog.push({ correct: false, text: message || 'ভুল নির্ণয়' });
        // Re-enable other options
        document.querySelectorAll('.diag-opt').forEach(d => {
            if (d !== el) { d.classList.remove('disabled'); d.style.pointerEvents = 'auto'; }
        });
    }
}

function selectTreatment(el, type) {
    // Find siblings - works with or without treatment-options wrapper
    const parent = el.parentElement;
    parent.querySelectorAll(':scope > div').forEach(d => {
        d.style.opacity = '0.5';
        d.style.pointerEvents = 'none';
    });
    el.style.opacity = '1';
    el.style.border = '2px solid #16a34a';

    const goodTypes = ['chemical', 'ipm_best', 'urea'];
    const isGood = goodTypes.includes(type);
    // Try existing feedback div, or create one
    let fb = document.getElementById('treatment-feedback');
    if (!fb) {
        fb = document.createElement('div');
        fb.id = 'treatment-feedback';
        el.parentElement.appendChild(fb);
    }
    fb.classList.remove('hidden');
    fb.innerHTML = `<div class="p-3 rounded-xl mt-2 ${isGood ? 'bg-green-50 border border-green-200 text-green-700' : 'bg-amber-50 border border-amber-200 text-amber-700'} text-sm font-bold">
        ${isGood ? '✅ চমৎকার সিদ্ধান্ত! +৩০ পয়েন্ট' : '⚠️ এই পদ্ধতি ভালো কিন্তু সেরা নয়'}
    </div>`;
    if (isGood) { game.score += 30; game.xp += 15; game.updateStats(); }
    game.decisionLog.push({ correct: isGood, text: 'চিকিৎসা নির্বাচন: ' + type });
}

function selectLCC(el, val, status) {
    document.querySelectorAll('#lcc-colors > div').forEach(d => {
        d.querySelector('div').style.outline = '';
    });
    el.querySelector('div').style.outline = '3px solid #1f2937';
    const msgs = {
        warn: '⚠️ হালকা অভাব (স্তর ৩) — সতর্ক থাকুন, ৩-৪ দিনে সার দিতে হবে',
        ok: '✅ আদর্শ মাত্রা (স্তর ৪) — এখন সার প্রয়োজন নেই',
        bad: `🚨 মারাত্মক অভাব (স্তর ${val}) — এখনই সার দিন!`
    };
    const colors = { warn: 'bg-amber-50 border-amber-200 text-amber-700', ok: 'bg-green-50 border-green-200 text-green-700', bad: 'bg-red-50 border-red-200 text-red-700' };
    const r = document.getElementById('lcc-result');
    if (r) r.innerHTML = `<p class="${colors[status].replace('border-','').split(' ').slice(0,2).join(' ')} font-bold">${msgs[status]}</p>`;
}

function changeBlastCount(delta) {
    window.blastCount = Math.max(0, Math.min(100, (window.blastCount || 28) + delta));
    const el = document.getElementById('blast-count');
    if (el) { el.textContent = toBengaliNum(window.blastCount); el.classList.add('count-pop'); setTimeout(() => el.classList.remove('count-pop'), 400); }
    updateBlastThreshold();
}

function updateBlastThreshold() {
    const el = document.getElementById('blast-threshold');
    if (!el) return;
    const count = window.blastCount || 28;
    const threshold = 20;
    const loss = Math.round(count * 0.4 * 850 * 0.04);
    const lossEl = document.getElementById('loss-calc');
    if (lossEl) lossEl.textContent = '৳' + loss.toLocaleString('bn-BD');
    if (count > threshold) {
        el.className = 'bg-red-50 border border-red-200 rounded-xl p-3 text-center';
        el.innerHTML = `<p class="font-bold text-red-700">⚠️ সতর্কতা স্তর (ETL) অতিক্রান্ত! জরুরি ব্যবস্থা নিন।</p><p class="text-sm text-red-600 mt-1">${count}% আক্রান্ত — চিকিৎসা না করলে ফলন ক্ষতি প্রায় ৳${loss.toLocaleString()}</p>`;
    } else {
        el.className = 'bg-green-50 border border-green-200 rounded-xl p-3 text-center';
        el.innerHTML = `<p class="font-bold text-green-700">✅ ETL এর নিচে — সতর্ক নজরদারি রাখুন</p><p class="text-sm text-green-600 mt-1">${count}% — এখনই ব্যবস্থা জরুরি নয়</p>`;
    }
}

function changeBorerCount(delta) {
    window.borer_count = Math.max(0, Math.min(50, (window.borer_count || 8) + delta));
    const el = document.getElementById('borer-count-display');
    if (el) { el.textContent = toBengaliNum(window.borer_count); el.classList.add('count-pop'); setTimeout(() => el.classList.remove('count-pop'), 400); }
    updateBorerThreshold();
}

function updateBorerThreshold() {
    const el = document.getElementById('borer-threshold');
    if (!el) return;
    const count = window.borer_count || 8;
    if (count >= 10) {
        el.className = 'bg-red-50 border border-red-200 rounded-xl p-3 text-center';
        el.innerHTML = `<p class="font-bold text-red-700">⚠️ ETL অতিক্রান্ত! কীটনাশক প্রয়োজন।</p><p class="text-sm text-red-600 mt-1">${count}% Dead Heart — কার্বোফুরান দানা সার ব্যবহার করুন</p>`;
    } else {
        el.className = 'bg-green-50 border border-green-200 rounded-xl p-3 text-center';
        el.innerHTML = `<p class="font-bold text-green-700">✅ ${count}% — ETL এর নিচে, নিরাপদ</p><p class="text-sm text-green-600 mt-1">প্রাকৃতিক শত্রু ও ফেরোমন ফাঁদ যথেষ্ট</p>`;
    }
}

function toBengaliNum(n) {
    const bn = ['০','১','২','৩','৪','৫','৬','৭','৮','৯'];
    return String(n).split('').map(c => /[0-9]/.test(c) ? bn[parseInt(c)] : c).join('');
}

function closeShareModal() { document.getElementById('share-modal').classList.add('hidden'); }
function copyShareText() {
    navigator.clipboard.writeText(shareTextContent).then(() => {
        const btn = event.target.closest('button');
        const orig = btn.innerHTML;
        btn.innerHTML = '<i class="fa-solid fa-check"></i> কপি!';
        setTimeout(() => btn.innerHTML = orig, 2000);
    });
}
function shareWhatsApp() { window.open('https://wa.me/?text=' + encodeURIComponent(shareTextContent)); }

// ═══════════════════════════════════════════════════════
//  INIT
// ═══════════════════════════════════════════════════════
StatsEngine.init();
</script>
</body>
</html>
