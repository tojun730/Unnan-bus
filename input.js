// グローバル変数
let currentUser = null;
let currentMode = null;
let currentRoute = null;
let currentTrip = null;

// 音声フィードバック用AudioContext
let audioContext = null;

// 音を再生する関数
function playTone(frequency, duration, type = 'sine') {
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = frequency;
    oscillator.type = type;
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + duration);
}

function playClick() {
    playTone(800, 0.05);
}

function playSave() {
    playTone(1000, 0.1);
    setTimeout(() => playTone(1200, 0.1), 100);
}

function playError() {
    playTone(300, 0.2);
}

// 画面切り替え
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(screenId).classList.add('active');
}

// ログイン
function login() {
    playClick();
    const operatorId = document.getElementById('operator-id').value;
    const password = document.getElementById('password').value;
    
    // デモ用認証
    if (operatorId === '001' && password === 'demo') {
        currentUser = {
            id: operatorId,
            name: '雲南市交通局',
            operator: '市営バス'
        };
        showScreen('mode-screen');
    } else {
        playError();
        alert('IDまたはパスワードが正しくありません');
    }
}

// ログアウト
function logout() {
    playClick();
    if (confirm('ログアウトしますか？')) {
        currentUser = null;
        currentMode = null;
        currentRoute = null;
        currentTrip = null;
        document.getElementById('operator-id').value = '';
        document.getElementById('password').value = '';
        showScreen('login-screen');
    }
}

// モード選択
function selectMode(mode) {
    playClick();
    currentMode = mode;
    
    const modeNames = {
        'regional': '地域バス',
        'wide': '広域バス',
        'demand': 'デマンドバス',
        'dandan': 'だんだんタクシー'
    };
    
    document.getElementById('route-title').textContent = modeNames[mode] + ' - 路線選択';
    
    // 路線リストを表示
    displayRoutes(mode);
    showScreen('route-screen');
}

// 路線リスト表示
function displayRoutes(mode) {
    const container = document.getElementById('route-container');
    container.innerHTML = '';
    
    const routes = getRoutesForMode(mode);
    
    routes.forEach(route => {
        const item = document.createElement('div');
        item.className = 'route-item';
        item.onclick = () => selectRoute(route);
        
        item.innerHTML = `
            <div class="route-name">${route.name}</div>
            <div class="route-detail">${route.detail || ''}</div>
        `;
        
        container.appendChild(item);
    });
}

// モード別路線データ
function getRoutesForMode(mode) {
    const routeData = {
        'regional': [
            { id: 'yoshida-daito', name: '吉田大東線', detail: '平日5便・土日3便' },
            { id: 'daito-kisu', name: '大東木次線', detail: '平日6便・土日4便' },
            { id: 'kamo-mitoya', name: '加茂三刀屋線', detail: '平日4便・土日2便' }
        ],
        'wide': [
            { id: 'matsue-unnan', name: '松江雲南線', detail: '平日8便・土日6便' },
            { id: 'izumo-unnan', name: '出雲雲南線', detail: '平日6便・土日4便' }
        ],
        'demand': [
            { id: 'yoshida-area', name: '吉田地区', detail: '予約制運行' },
            { id: 'daito-area', name: '大東地区', detail: '予約制運行' },
            { id: 'kamo-area', name: '加茂地区', detail: '予約制運行' }
        ],
        'dandan': [
            { id: 'dandan-service', name: 'だんだんタクシー', detail: '市内全域対応' }
        ]
    };
    
    return routeData[mode] || [];
}

// 路線選択
function selectRoute(route) {
    playClick();
    currentRoute = route;
    
    // だんだんタクシーの場合は便選択をスキップ
    if (currentMode === 'dandan') {
        showInputScreen(null);
    } else {
        // 便選択画面を表示
        displayTrips(route);
    }
}

// 便リスト表示
function displayTrips(route) {
    const container = document.getElementById('route-container');
    container.innerHTML = '<div style="padding: 1rem; font-size: 1.25rem; color: #666;">便を選択してください</div>';
    
    // サンプル便データ
    const trips = [
        { id: '1', name: '1便', time: '07:30発' },
        { id: '2', name: '2便', time: '09:00発' },
        { id: '3', name: '3便', time: '12:30発' },
        { id: '4', name: '4便', time: '15:00発' },
        { id: '5', name: '5便', time: '17:30発' }
    ];
    
    trips.forEach(trip => {
        const item = document.createElement('div');
        item.className = 'route-item';
        item.onclick = () => selectTrip(trip);
        
        item.innerHTML = `
            <div class="route-name">${trip.name}</div>
            <div class="route-detail">${trip.time}</div>
        `;
        
        container.appendChild(item);
    });
}

// 便選択
function selectTrip(trip) {
    playClick();
    currentTrip = trip;
    showInputScreen(trip);
}

// 入力画面表示
function showInputScreen(trip) {
    const title = currentMode === 'dandan' 
        ? `${currentRoute.name} - データ入力`
        : `${currentRoute.name} ${trip.name} - データ入力`;
    
    document.getElementById('input-title').textContent = title;
    
    // 今日の日付をデフォルト設定
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('operation-date').value = today;
    
    // 入力フィールドをリセット
    resetInputFields();
    
    // だんだんタクシーの場合は専用入力画面
    if (currentMode === 'dandan') {
        document.getElementById('fixed-route-inputs').style.display = 'none';
        document.getElementById('dandan-inputs').style.display = 'block';
        populateODPoints();
    } else {
        document.getElementById('fixed-route-inputs').style.display = 'block';
        document.getElementById('dandan-inputs').style.display = 'none';
    }
    
    showScreen('input-screen');
}

// OD地点のドロップダウンを設定
function populateODPoints() {
    const points = [
        '雲南市役所',
        '木次駅',
        '大東駅',
        '加茂中央',
        '吉田総合センター',
        '三刀屋文化体育館',
        '掛合総合センター',
        '市立病院',
        'ラメール',
        'その他'
    ];
    
    const originSelect = document.getElementById('origin-point');
    const destSelect = document.getElementById('destination-point');
    
    originSelect.innerHTML = '<option value="">選択してください</option>';
    destSelect.innerHTML = '<option value="">選択してください</option>';
    
    points.forEach(point => {
        originSelect.innerHTML += `<option value="${point}">${point}</option>`;
        destSelect.innerHTML += `<option value="${point}">${point}</option>`;
    });
}

// 入力フィールドをリセット
function resetInputFields() {
    document.getElementById('passengers').value = '';
    document.getElementById('cash-revenue').value = '';
    document.getElementById('ticket-count').value = '';
    document.getElementById('dandan-passengers').value = '';
    document.getElementById('dandan-fare').value = '';
    document.getElementById('remarks').value = '';
}

// データ保存
function saveData() {
    playClick();
    
    const operationDate = document.getElementById('operation-date').value;
    
    if (!operationDate) {
        playError();
        alert('運行日を入力してください');
        return;
    }
    
    // データオブジェクト作成
    const data = {
        timestamp: new Date().toISOString(),
        operationDate: operationDate,
        operator: currentUser.operator,
        mode: currentMode,
        route: currentRoute.name,
        trip: currentTrip ? currentTrip.name : null
    };
    
    // モード別データ取得
    if (currentMode === 'dandan') {
        const origin = document.getElementById('origin-point').value;
        const destination = document.getElementById('destination-point').value;
        const passengers = document.getElementById('dandan-passengers').value;
        const fare = document.getElementById('dandan-fare').value;
        
        if (!origin || !destination || !passengers || !fare) {
            playError();
            alert('すべての項目を入力してください');
            return;
        }
        
        data.origin = origin;
        data.destination = destination;
        data.passengers = parseInt(passengers);
        data.fare = parseInt(fare);
    } else {
        const passengers = document.getElementById('passengers').value;
        const cashRevenue = document.getElementById('cash-revenue').value;
        const ticketCount = document.getElementById('ticket-count').value;
        
        if (!passengers && !cashRevenue && !ticketCount) {
            playError();
            alert('少なくとも1つの項目を入力してください');
            return;
        }
        
        data.passengers = passengers ? parseInt(passengers) : 0;
        data.cashRevenue = cashRevenue ? parseInt(cashRevenue) : 0;
        data.ticketCount = ticketCount ? parseInt(ticketCount) : 0;
    }
    
    data.remarks = document.getElementById('remarks').value;
    
    // localStorageに保存
    saveToLocalStorage(data);
    
    // 保存成功音
    playSave();
    
    // 完了画面表示
    showCompleteScreen(data);
}

// localStorageに保存
function saveToLocalStorage(data) {
    let records = JSON.parse(localStorage.getItem('unnan_transport_data') || '[]');
    records.push(data);
    localStorage.setItem('unnan_transport_data', JSON.stringify(records));
}

// 完了画面表示
function showCompleteScreen(data) {
    const message = currentMode === 'dandan'
        ? `${data.origin} → ${data.destination}<br>${data.passengers}名 / ${data.fare}円`
        : `乗車人数: ${data.passengers}人<br>現金収入: ${data.cashRevenue}円<br>回数券: ${data.ticketCount}枚`;
    
    document.getElementById('complete-message').innerHTML = 
        `<strong>${data.route}${data.trip ? ' ' + data.trip : ''}</strong><br>${message}`;
    
    showScreen('complete-screen');
}

// モード選択に戻る
function backToMode() {
    playClick();
    currentRoute = null;
    currentTrip = null;
    showScreen('mode-screen');
}

// 路線選択に戻る
function backToRoute() {
    playClick();
    currentTrip = null;
    displayRoutes(currentMode);
    showScreen('route-screen');
}

// 同じ路線を続けて入力
function continueSameRoute() {
    playClick();
    if (currentMode === 'dandan') {
        showInputScreen(null);
    } else {
        displayTrips(currentRoute);
        showScreen('route-screen');
    }
}

// 初期化
document.addEventListener('DOMContentLoaded', () => {
    // Enterキーでログイン
    document.getElementById('password').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            login();
        }
    });
});
