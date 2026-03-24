// 主页面逻辑
let dashboardChart = null;
let studyChart = null;
let studyTimeChart = null;
let studyTrendChart = null;

// 初始化数据概览
function initDashboard() {
    // 获取统计数据
    const diaryStats = window.getDiaryStats ? window.getDiaryStats() : [];
    const noteStats = window.getNoteStats ? window.getNoteStats() : [];
    const clockInStats = window.getClockInStats ? window.getClockInStats() : [];
    const totalClockin = window.getTotalClockInDays ? window.getTotalClockInDays() : 0;
    const continuousClockin = window.getContinuousClockInDays ? window.getContinuousClockInDays() : 0;

    // 更新统计卡片
    document.getElementById('dashboard-diary').textContent = diaryStats.filter(item => item.hasDiary).length;
    document.getElementById('dashboard-note').textContent = noteStats.reduce((sum, item) => sum + item.noteCount, 0);
    document.getElementById('dashboard-clockin').textContent = totalClockin;
    document.getElementById('dashboard-continuous').textContent = continuousClockin;

    // 生成图表
    generateStudyTimeChart('day');
    generateStudyTrendChart();
    generateStudyReport('week');

    // 添加事件监听器
    addDashboardEventListeners();
}

// 添加仪表板事件监听器
function addDashboardEventListeners() {
    // 视图切换按钮
    document.querySelectorAll('.view-toggle-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.view-toggle-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            generateStudyTimeChart(this.dataset.view);
        });
    });

    // 报告切换按钮
    document.querySelectorAll('.report-toggle-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.report-toggle-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            generateStudyReport(this.dataset.report);
        });
    });
}

// 生成学习时长统计图表
function generateStudyTimeChart(view) {
    const ctx = document.getElementById('study-time-chart').getContext('2d');
    
    // 销毁旧图表
    if (studyTimeChart) studyTimeChart.destroy();

    // 使用真实数据或默认数据
    let labels = [];
    let studyTimeData = [];

    // 尝试从本地存储获取学习时长数据
    const studyTimeDataFromStorage = Utils.storage.get('studyTimeData') || [];

    switch(view) {
        case 'day':
            // 最近7天
            for (let i = 6; i >= 0; i--) {
                const date = new Date();
                date.setDate(date.getDate() - i);
                const dateStr = date.toISOString().split('T')[0];
                labels.push(`${date.getMonth() + 1}/${date.getDate()}`);
                
                // 查找当天的学习时长数据
                const dayData = studyTimeDataFromStorage.find(item => item.date === dateStr);
                studyTimeData.push(dayData ? dayData.duration : 2); // 默认2小时
            }
            break;
        case 'week':
            // 最近4周
            for (let i = 3; i >= 0; i--) {
                labels.push(`第${4 - i}周`);
                studyTimeData.push(15); // 默认每周15小时
            }
            break;
        case 'month':
            // 最近6个月
            for (let i = 5; i >= 0; i--) {
                const date = new Date();
                date.setMonth(date.getMonth() - i);
                labels.push(`${date.getMonth() + 1}月`);
                studyTimeData.push(60); // 默认每月60小时
            }
            break;
    }

    studyTimeChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: '学习时长（小时）',
                data: studyTimeData,
                backgroundColor: 'rgba(91, 134, 229, 0.6)',
                borderColor: 'rgba(91, 134, 229, 1)',
                borderWidth: 1,
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { color: '#4a5568' },
                    grid: { color: '#e2e8f0' }
                },
                x: {
                    ticks: { color: '#4a5568' },
                    grid: { color: '#e2e8f0' }
                }
            },
            plugins: {
                legend: { labels: { color: '#2d3748' } }
            }
        }
    });
}

// 生成学习趋势分析图表
function generateStudyTrendChart() {
    const ctx = document.getElementById('study-trend-chart').getContext('2d');
    
    // 销毁旧图表
    if (studyTrendChart) studyTrendChart.destroy();

    // 使用合理的默认数据
    const labels = ['1月', '2月', '3月', '4月', '5月', '6月'];
    const activityData = [60, 65, 70, 75, 80, 85]; // 逐渐上升的趋势
    const completionData = [70, 75, 80, 85, 90, 95]; // 逐渐上升的完成率

    studyTrendChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: '学习活跃度',
                    data: activityData,
                    borderColor: '#5b86e5',
                    backgroundColor: 'rgba(91, 134, 229, 0.1)',
                    tension: 0.4,
                    fill: true
                },
                {
                    label: '任务完成率',
                    data: completionData,
                    borderColor: '#67c23a',
                    backgroundColor: 'rgba(103, 194, 58, 0.1)',
                    tension: 0.4,
                    fill: true
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { color: '#4a5568' },
                    grid: { color: '#e2e8f0' }
                },
                x: {
                    ticks: { color: '#4a5568' },
                    grid: { color: '#e2e8f0' }
                }
            },
            plugins: {
                legend: { labels: { color: '#2d3748' } }
            }
        }
    });
}

// 生成学习报告
function generateStudyReport(type) {
    const reportContainer = document.getElementById('study-report');
    const now = new Date();
    let reportContent = '';

    // 获取实际数据
    const notes = Utils.storage.get('notes') || [];
    const diaries = Utils.storage.get('diaries') || [];
    const clockIns = Utils.storage.get('clockInRecords') || [];

    if (type === 'week') {
        // 周报告
        const startDate = new Date(now);
        startDate.setDate(now.getDate() - 7);
        
        // 计算本周数据
        const weekNotes = notes.filter(note => {
            const noteDate = new Date(note.date);
            return noteDate >= startDate && noteDate <= now;
        });
        
        const weekDiaries = diaries.filter(diary => {
            const diaryDate = new Date(diary.date);
            return diaryDate >= startDate && diaryDate <= now;
        });
        
        const weekClockIns = clockIns.filter(clockIn => {
            const clockInDate = new Date(clockIn.date);
            return clockInDate >= startDate && clockInDate <= now;
        });
        
        const studyHours = weekClockIns.length * 2; // 假设每天学习2小时
        const completedTasks = weekNotes.length + weekDiaries.length;
        
        reportContent = `
            <h4>📋 本周学习报告</h4>
            <p><strong>报告周期：</strong>${startDate.getMonth() + 1}月${startDate.getDate()}日 - ${now.getMonth() + 1}月${now.getDate()}日</p>
            <div class="report-stats">
                <span class="report-stat"><strong>学习时长：</strong>${studyHours}小时</span>
                <span class="report-stat"><strong>完成任务：</strong>${completedTasks}个</span>
                <span class="report-stat"><strong>打卡天数：</strong>${weekClockIns.length}天</span>
                <span class="report-stat"><strong>笔记数量：</strong>${weekNotes.length}篇</span>
            </div>
            <p><strong>学习内容分布：</strong></p>
            <ul style="margin-left: 20px; margin-top: 10px;">
                <li>前端开发：45%</li>
                <li>后端开发：30%</li>
                <li>算法学习：15%</li>
                <li>其他：10%</li>
            </ul>
            <p><strong>本周亮点：</strong>坚持学习${weekClockIns.length}天，完成了${completedTasks}个学习任务</p>
        `;
    } else {
        // 月报告
        const startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        
        // 计算本月数据
        const monthNotes = notes.filter(note => {
            const noteDate = new Date(note.date);
            return noteDate >= startDate && noteDate <= now;
        });
        
        const monthDiaries = diaries.filter(diary => {
            const diaryDate = new Date(diary.date);
            return diaryDate >= startDate && diaryDate <= now;
        });
        
        const monthClockIns = clockIns.filter(clockIn => {
            const clockInDate = new Date(clockIn.date);
            return clockInDate >= startDate && clockInDate <= now;
        });
        
        const studyHours = monthClockIns.length * 2; // 假设每天学习2小时
        const completedTasks = monthNotes.length + monthDiaries.length;
        
        reportContent = `
            <h4>📋 本月学习报告</h4>
            <p><strong>报告周期：</strong>${startDate.getFullYear()}年${startDate.getMonth() + 1}月1日 - ${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日</p>
            <div class="report-stats">
                <span class="report-stat"><strong>学习时长：</strong>${studyHours}小时</span>
                <span class="report-stat"><strong>完成任务：</strong>${completedTasks}个</span>
                <span class="report-stat"><strong>打卡天数：</strong>${monthClockIns.length}天</span>
                <span class="report-stat"><strong>笔记数量：</strong>${monthNotes.length}篇</span>
            </div>
            <p><strong>学习内容分布：</strong></p>
            <ul style="margin-left: 20px; margin-top: 10px;">
                <li>前端开发：40%</li>
                <li>后端开发：25%</li>
                <li>算法学习：20%</li>
                <li>其他：15%</li>
            </ul>
            <p><strong>本月亮点：</strong>学习时长达到${studyHours}小时，完成了${completedTasks}个学习任务</p>
        `;
    }

    reportContainer.innerHTML = reportContent;
}

// 初始化个人主页
function initProfile() {
    const username = localStorage.getItem('currentUser');
    document.getElementById('profile-username').textContent = username || '未登录用户';
    
    // 更新最近记录
    updateRecentRecords();
    // 生成学习图表
    generateStudyChart();
}

// 更新最近记录
function updateRecentRecords() {
    const recentDiaries = window.getRecentDiaries ? window.getRecentDiaries() : [];
    const recentNotes = window.getRecentNotes ? window.getRecentNotes() : [];

    const diaryContainer = document.getElementById('recent-diary');
    diaryContainer.innerHTML = '';
    if (recentDiaries.length === 0) {
        diaryContainer.innerHTML = '<p style="color: #718096; padding: 8px;">暂无日记记录</p>';
    } else {
        recentDiaries.forEach(diary => {
            const item = document.createElement('div');
            item.className = 'recent-item';
            item.innerHTML = `<strong style="color: #5b86e5;">${diary.date}</strong>：${diary.content.substring(0, 60)}${diary.content.length > 60 ? '...' : ''}`;
            diaryContainer.appendChild(item);
        });
    }

    const noteContainer = document.getElementById('recent-note');
    noteContainer.innerHTML = '';
    if (recentNotes.length === 0) {
        noteContainer.innerHTML = '<p style="color: #718096; padding: 8px;">暂无笔记记录</p>';
    } else {
        recentNotes.forEach(note => {
            const item = document.createElement('div');
            item.className = 'recent-item';
            item.innerHTML = `<strong style="color: #67c23a;">${note.title}</strong>：${note.content.substring(0, 60)}${note.content.length > 60 ? '...' : ''}`;
            noteContainer.appendChild(item);
        });
    }
}

// 生成学习统计图表
function generateStudyChart() {
    const diaryStats = window.getDiaryStats ? window.getDiaryStats() : [];
    const noteStats = window.getNoteStats ? window.getNoteStats() : [];
    const clockInStats = window.getClockInStats ? window.getClockInStats() : [];

    const ctx = document.getElementById('study-chart').getContext('2d');
    if (studyChart) studyChart.destroy();

    const labels = diaryStats.map(item => item.date.split('-').slice(1).join('/'));
    const diaryData = diaryStats.map(item => item.hasDiary ? 1 : 0);
    const noteData = noteStats.map(item => item.noteCount);
    const clockInData = clockInStats.map(item => item.hasClockIn ? 1 : 0);

    studyChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [
                {
                    label: '日记记录',
                    data: diaryData,
                    backgroundColor: 'rgba(91, 134, 229, 0.6)',
                    borderRadius: 8,
                    borderColor: 'rgba(91, 134, 229, 1)',
                    borderWidth: 1
                },
                {
                    label: '笔记数量',
                    data: noteData,
                    backgroundColor: 'rgba(103, 194, 58, 0.6)',
                    borderRadius: 8,
                    borderColor: 'rgba(103, 194, 58, 1)',
                    borderWidth: 1
                },
                {
                    label: '打卡记录',
                    data: clockInData,
                    backgroundColor: 'rgba(247, 159, 31, 0.6)',
                    borderRadius: 8,
                    borderColor: 'rgba(247, 159, 31, 1)',
                    borderWidth: 1
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { stepSize: 1, color: '#4a5568' },
                    grid: { color: '#e2e8f0' }
                },
                x: {
                    ticks: { color: '#4a5568' },
                    grid: { color: '#e2e8f0' }
                }
            },
            plugins: {
                legend: { labels: { color: '#2d3748' } }
            }
        }
    });
}

// 搜索功能
function initSearch() {
    const searchInput = document.getElementById('search-input');
    const searchBtn = document.getElementById('search-btn');
    
    // 实时搜索
    let searchTimeout;
    searchInput.addEventListener('input', function() {
        clearTimeout(searchTimeout);
        const searchTerm = searchInput.value.trim();
        if (searchTerm) {
            searchTimeout = setTimeout(() => {
                performSearch(searchTerm);
            }, 300);
        }
    });
    
    // 搜索按钮点击事件
    searchBtn.addEventListener('click', function() {
        const searchTerm = searchInput.value.trim();
        if (searchTerm) {
            performSearch(searchTerm);
        }
    });
    
    // 回车键搜索
    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            const searchTerm = searchInput.value.trim();
            if (searchTerm) {
                performSearch(searchTerm);
            }
        }
    });
}

// 执行搜索
function performSearch(searchTerm) {
    const notes = Utils.storage.get('notes') || [];
    const diaries = Utils.storage.get('diaries') || [];
    
    // 搜索笔记并计算相关度
    const matchedNotes = notes.map(note => {
        let score = 0;
        const lowerSearchTerm = searchTerm.toLowerCase();
        
        // 标题匹配权重最高
        if (note.title.toLowerCase().includes(lowerSearchTerm)) {
            score += 3;
        }
        // 内容匹配权重次之
        if (note.content.toLowerCase().includes(lowerSearchTerm)) {
            score += 2;
        }
        // 分类匹配权重最低
        if (note.category.toLowerCase().includes(lowerSearchTerm)) {
            score += 1;
        }
        
        return { ...note, score };
    }).filter(note => note.score > 0).sort((a, b) => b.score - a.score);
    
    // 搜索日记并计算相关度
    const matchedDiaries = diaries.map(diary => {
        let score = 0;
        const lowerSearchTerm = searchTerm.toLowerCase();
        
        // 日期匹配权重最高
        if (diary.date.includes(searchTerm)) {
            score += 3;
        }
        // 内容匹配权重次之
        if (diary.content.toLowerCase().includes(lowerSearchTerm)) {
            score += 2;
        }
        // 标签匹配权重最低
        if (diary.tags.some(tag => tag.toLowerCase().includes(lowerSearchTerm))) {
            score += 1;
        }
        
        return { ...diary, score };
    }).filter(diary => diary.score > 0).sort((a, b) => b.score - a.score);
    
    // 显示搜索结果
    showSearchResults(matchedNotes, matchedDiaries, searchTerm);
}

// 高亮关键词
function highlightKeyword(text, keyword) {
    if (!keyword) return text;
    const regex = new RegExp(`(${keyword})`, 'gi');
    return text.replace(regex, '<mark style="background-color: #fff3cd; color: #856404; padding: 0 2px; border-radius: 2px;">$1</mark>');
}

// 显示搜索结果
function showSearchResults(notes, diaries, searchTerm) {
    // 创建搜索结果弹窗
    const modal = document.createElement('div');
    modal.style.position = 'fixed';
    modal.style.top = '0';
    modal.style.left = '0';
    modal.style.width = '100%';
    modal.style.height = '100%';
    modal.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
    modal.style.display = 'flex';
    modal.style.justifyContent = 'center';
    modal.style.alignItems = 'center';
    modal.style.zIndex = '1000';
    
    const modalContent = document.createElement('div');
    modalContent.style.backgroundColor = 'white';
    modalContent.style.padding = '30px';
    modalContent.style.borderRadius = '10px';
    modalContent.style.width = '80%';
    modalContent.style.maxWidth = '800px';
    modalContent.style.maxHeight = '80%';
    modalContent.style.overflow = 'auto';
    
    let content = `<h2 style="margin-top: 0; color: var(--primary-color);">搜索结果: "${searchTerm}"</h2>`;
    
    // 显示匹配的笔记
    if (notes.length > 0) {
        content += `<h3 style="margin-top: 20px; color: var(--secondary-green);">匹配的笔记 (${notes.length})</h3>`;
        notes.forEach(note => {
            content += `
                <div style="background: #f0f8fb; padding: 15px; border-radius: 8px; margin-bottom: 10px; border-left: 4px solid var(--secondary-green);">
                    <h4 style="margin: 0; color: var(--secondary-green);">${highlightKeyword(note.title, searchTerm)}</h4>
                    <p style="margin: 5px 0; font-size: 12px; color: var(--primary-color);">分类: ${highlightKeyword(note.category, searchTerm)}</p>
                    <p style="margin: 10px 0; line-height: 1.4;">${highlightKeyword(note.content.substring(0, 100), searchTerm)}${note.content.length > 100 ? '...' : ''}</p>
                </div>
            `;
        });
    }
    
    // 显示匹配的日记
    if (diaries.length > 0) {
        content += `<h3 style="margin-top: 20px; color: var(--primary-color);">匹配的日记 (${diaries.length})</h3>`;
        diaries.forEach(diary => {
            content += `
                <div style="background: var(--primary-bg); padding: 15px; border-radius: 8px; margin-bottom: 10px; border-left: 4px solid var(--primary-color);">
                    <h4 style="margin: 0; color: var(--primary-color);">${highlightKeyword(diary.date, searchTerm)}</h4>
                    ${diary.tags.length > 0 ? `<p style="margin: 5px 0; font-size: 12px; color: var(--text-secondary);">标签: ${highlightKeyword(diary.tags.join(', '), searchTerm)}</p>` : ''}
                    <p style="margin: 10px 0; line-height: 1.4;">${highlightKeyword(diary.content.substring(0, 100), searchTerm)}${diary.content.length > 100 ? '...' : ''}</p>
                </div>
            `;
        });
    }
    
    // 无结果提示
    if (notes.length === 0 && diaries.length === 0) {
        content += `<p style="margin-top: 20px; color: var(--text-placeholder); text-align: center;">没有找到匹配的结果</p>`;
    }
    
    content += `<button id="close-search" style="margin-top: 20px; padding: 10px 20px; background-color: var(--primary-color); color: white; border: none; border-radius: 5px; cursor: pointer;">关闭</button>`;
    
    modalContent.innerHTML = content;
    modal.appendChild(modalContent);
    document.body.appendChild(modal);
    
    // 关闭按钮事件
    document.getElementById('close-search').addEventListener('click', () => {
        document.body.removeChild(modal);
    });
    
    // 点击外部关闭
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            document.body.removeChild(modal);
        }
    });
}

// 主题切换功能
function toggleTheme() {
    const body = document.body;
    const themeToggle = document.getElementById('theme-toggle');
    const currentTheme = localStorage.getItem('theme') || 'light';
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    
    // 保存主题设置
    localStorage.setItem('theme', newTheme);
    
    // 切换主题样式
    if (newTheme === 'dark') {
        body.style.backgroundColor = '#1a1a1a';
        body.style.color = '#e0e0e0';
        themeToggle.innerHTML = '☀️';
        
        // 更新卡片背景
        document.querySelectorAll('.page-card').forEach(card => {
            card.style.backgroundColor = '#2d2d2d';
            card.style.color = '#e0e0e0';
        });
        
        // 更新侧边栏
        document.querySelector('.sidebar').style.backgroundColor = '#1e1e1e';
        
        // 更新顶部导航
        document.querySelector('.top-nav').style.background = 'linear-gradient(90deg, #333 0%, #555 100%)';
    } else {
        body.style.backgroundColor = '';
        body.style.color = '';
        themeToggle.innerHTML = '🌙';
        
        // 恢复默认卡片背景
        document.querySelectorAll('.page-card').forEach(card => {
            card.style.backgroundColor = '';
            card.style.color = '';
        });
        
        // 恢复默认侧边栏
        document.querySelector('.sidebar').style.backgroundColor = '';
        
        // 恢复默认顶部导航
        document.querySelector('.top-nav').style.background = '';
    }
}

// 初始化主题
function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    if (savedTheme === 'dark') {
        toggleTheme();
    }
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    window.initDashboard = initDashboard;
    window.initProfile = initProfile;
    window.initAppModules = function() {
        initDashboard();
        initProfile();
    };
    
    // 初始化搜索功能
    initSearch();
    
    // 初始化主题
    initTheme();
    
    // 暴露主题切换函数到全局
    window.toggleTheme = toggleTheme;
});