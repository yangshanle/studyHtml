// 登录/注册核心逻辑
document.addEventListener('DOMContentLoaded', function() {
    // 绑定标签切换
    document.getElementById('login-tab').addEventListener('click', function() {
        switchAuthTab('login');
    });
    document.getElementById('register-tab').addEventListener('click', function() {
        switchAuthTab('register');
    });

    // 绑定按钮事件
    document.getElementById('login-btn').addEventListener('click', login);
    document.getElementById('register-btn').addEventListener('click', register);
    document.getElementById('logout-btn').addEventListener('click', logout);
    document.getElementById('change-pwd-btn').addEventListener('click', changePassword);

    // 初始化
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        switchToAppPage(savedUser);
    } else {
        switchAuthTab('login');
    }
});

// 切换登录/注册标签
function switchAuthTab(type) {
    // 切换标签样式
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.getElementById(`${type}-tab`).classList.add('active');
    
    // 切换表单
    document.querySelectorAll('.auth-form').forEach(form => form.classList.remove('active'));
    document.getElementById(`${type}-form`).classList.add('active');
    
    // 清空提示
    document.getElementById(`${type}-tip`).textContent = '';
}

// 登录
function login() {
    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value.trim();
    const tipEl = document.getElementById('login-tip');

    if (!username || !password) {
        tipEl.textContent = '用户名和密码不能为空！';
        return;
    }

    const users = JSON.parse(localStorage.getItem('users') || '{}');
    if (!users[username]) {
        tipEl.textContent = '用户名或密码错误！';
        return;
    }

    // 验证密码（使用简单的哈希比较）
    if (!verifyPassword(password, users[username])) {
        tipEl.textContent = '用户名或密码错误！';
        return;
    }

    // 登录成功
    localStorage.setItem('currentUser', username);
    switchToAppPage(username);
}

// 注册
function register() {
    const username = document.getElementById('reg-username').value.trim();
    const password = document.getElementById('reg-password').value.trim();
    const repassword = document.getElementById('reg-repassword').value.trim();
    const tipEl = document.getElementById('register-tip');

    if (!username || !password) {
        tipEl.textContent = '用户名和密码不能为空！';
        return;
    }
    if (password.length < 6) {
        tipEl.textContent = '密码长度不能少于6位！';
        return;
    }
    if (password !== repassword) {
        tipEl.textContent = '两次密码不一致！';
        return;
    }

    const users = JSON.parse(localStorage.getItem('users') || '{}');
    if (users[username]) {
        tipEl.textContent = '用户名已存在！';
        return;
    }

    // 注册成功（使用简单的哈希存储密码）
    users[username] = hashPassword(password);
    localStorage.setItem('users', JSON.stringify(users));
    tipEl.textContent = '注册成功！即将跳转到登录页';
    
    setTimeout(() => {
        switchAuthTab('login');
        document.getElementById('reg-username').value = '';
        document.getElementById('reg-password').value = '';
        document.getElementById('reg-repassword').value = '';
    }, 1500);
}

// 修改密码
function changePassword() {
    const username = localStorage.getItem('currentUser');
    if (!username) return;

    const oldPwd = prompt('请输入原密码：');
    if (!oldPwd) return;

    const users = JSON.parse(localStorage.getItem('users') || '{}');
    if (!verifyPassword(oldPwd, users[username])) {
        alert('原密码错误！');
        return;
    }

    const newPwd = prompt('请输入新密码（≥6位）：');
    if (!newPwd || newPwd.length < 6) {
        alert('新密码长度不能少于6位！');
        return;
    }

    const confirmPwd = prompt('请确认新密码：');
    if (newPwd !== confirmPwd) {
        alert('两次密码不一致！');
        return;
    }

    users[username] = hashPassword(newPwd);
    localStorage.setItem('users', JSON.stringify(users));
    alert('密码修改成功！');
}

// 简单的密码哈希函数
function hashPassword(password) {
    // 使用简单的哈希算法（实际生产环境应使用更安全的算法）
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
        const char = password.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }
    return hash.toString(16);
}

// 验证密码
function verifyPassword(password, hashedPassword) {
    return hashPassword(password) === hashedPassword;
}

// 退出登录
function logout() {
    localStorage.removeItem('currentUser');
    document.getElementById('auth-page').classList.add('active');
    document.getElementById('app-page').classList.remove('active');
    // 清空输入框
    document.getElementById('login-username').value = '';
    document.getElementById('login-password').value = '';
}

// 修改密码
function changePassword() {
    const username = localStorage.getItem('currentUser');
    if (!username) return;

    const oldPwd = prompt('请输入原密码：');
    if (!oldPwd) return;

    const users = JSON.parse(localStorage.getItem('users') || '{}');
    if (users[username] !== oldPwd) {
        alert('原密码错误！');
        return;
    }

    const newPwd = prompt('请输入新密码（≥6位）：');
    if (!newPwd || newPwd.length < 6) {
        alert('新密码长度不能少于6位！');
        return;
    }

    const confirmPwd = prompt('请确认新密码：');
    if (newPwd !== confirmPwd) {
        alert('两次密码不一致！');
        return;
    }

    users[username] = newPwd;
    localStorage.setItem('users', JSON.stringify(users));
    alert('密码修改成功！');
}

// 切换到应用页面
function switchToAppPage(username) {
    document.getElementById('auth-page').classList.remove('active');
    document.getElementById('app-page').classList.add('active');
    
    // 更新顶部用户名
    document.getElementById('top-username').textContent = `👤 ${username}`;
    document.getElementById('profile-username').textContent = username;

    // 初始化所有功能模块
    initAllModules();
}

// 初始化所有模块
function initAllModules() {
    // 触发各模块初始化
    if (window.initDiaryModule) window.initDiaryModule();
    if (window.initNoteModule) window.initNoteModule();
    if (window.initClockInModule) window.initClockInModule();
    if (window.initSettingsModule) window.initSettingsModule();
    if (window.initDashboard) window.initDashboard();
    
    // 默认显示数据概览
    switchPage('dashboard');
}

// 页面切换核心函数
function switchPage(pageId) {
    // 隐藏所有内容页
    document.querySelectorAll('.content-page').forEach(page => page.classList.remove('active'));
    const targetPage = document.getElementById(`${pageId}-page`);
    if (targetPage) {
        targetPage.classList.add('active');
    }

    // 重置激活态
    document.querySelectorAll('.top-nav-btn, .sidebar-btn').forEach(btn => btn.classList.remove('active'));
    
    // 激活顶部按钮
    const topNavBtns = document.querySelectorAll('.top-nav-btn');
    topNavBtns.forEach(btn => {
        const btnPageId = btn.textContent.trim().includes('数据概览') ? 'dashboard' :
                         btn.textContent.trim().includes('快速写日记') ? 'diary' :
                         btn.textContent.trim().includes('今日打卡') ? 'clockIn' : '';
        if (btnPageId === pageId) {
            btn.classList.add('active');
        }
    });
    
    // 激活侧边栏按钮
    const sidebarBtns = document.querySelectorAll('.sidebar-btn');
    sidebarBtns.forEach(btn => {
        const btnPageId = btn.textContent.trim().includes('每日日记') ? 'diary' :
                         btn.textContent.trim().includes('历史日记') ? 'diary-history' :
                         btn.textContent.trim().includes('我的笔记') ? 'note' :
                         btn.textContent.trim().includes('笔记分类') ? 'note-category' :
                         btn.textContent.trim().includes('今日打卡') ? 'clockIn' :
                         btn.textContent.trim().includes('打卡日历') ? 'clockIn-history' :
                         btn.textContent.trim().includes('个人数据') ? 'profile' :
                         btn.textContent.trim().includes('个性化设置') ? 'settings' : '';
        if (btnPageId === pageId) {
            btn.classList.add('active');
        }
    });

    // 特殊页面初始化
    switch(pageId) {
        case 'dashboard':
            if (window.initDashboard) window.initDashboard();
            break;
        case 'diary-history':
            if (window.loadDiaryHistory) window.loadDiaryHistory();
            break;
        case 'note-category':
            if (window.loadAllCategories) window.loadAllCategories();
            break;
        case 'clockIn-history':
            if (window.renderCalendar) window.renderCalendar();
            break;
        case 'profile':
            if (window.initProfile) window.initProfile();
            break;
    }
}

// 绑定侧边栏/顶部导航的页面切换
document.addEventListener('DOMContentLoaded', function() {
    // 顶部导航
    const topNavBtns = document.querySelectorAll('.top-nav-btn');
    topNavBtns.forEach(btn => {
        const pageId = btn.textContent.trim().includes('数据概览') ? 'dashboard' :
                      btn.textContent.trim().includes('快速写日记') ? 'diary' :
                      btn.textContent.trim().includes('今日打卡') ? 'clockIn' : '';
        if (pageId) {
            btn.addEventListener('click', () => switchPage(pageId));
        }
    });

    // 侧边栏
    const sidebarBtns = document.querySelectorAll('.sidebar-btn');
    sidebarBtns.forEach(btn => {
        const pageId = btn.textContent.trim().includes('每日日记') ? 'diary' :
                      btn.textContent.trim().includes('历史日记') ? 'diary-history' :
                      btn.textContent.trim().includes('我的笔记') ? 'note' :
                      btn.textContent.trim().includes('笔记分类') ? 'note-category' :
                      btn.textContent.trim().includes('今日打卡') ? 'clockIn' :
                      btn.textContent.trim().includes('打卡日历') ? 'clockIn-history' :
                      btn.textContent.trim().includes('个人数据') ? 'profile' :
                      btn.textContent.trim().includes('个性化设置') ? 'settings' : '';
        if (pageId) {
            btn.addEventListener('click', () => switchPage(pageId));
        }
    });
});

// 挂载到全局
window.switchAuthTab = switchAuthTab;
window.switchPage = switchPage;
window.logout = logout;