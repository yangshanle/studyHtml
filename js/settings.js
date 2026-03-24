/**
 * 设置模块 - 背景设置 + 音乐播放
 */
const SettingsModule = {
    // 音乐列表
    musicList: [
        {
            name: '轻柔钢琴曲',
            url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'
        },
        {
            name: '自然雨声',
            url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3'
        },
        {
            name: '冥想音乐',
            url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3'
        }
    ],
    currentMusicIndex: 0,
    isPlaying: false,

    // 初始化
    init: function() {
        this.bindEvents();
        this.loadBgSettings();
        this.initMusicPlayer();
        this.initReminder();
        
        // 登录后重新加载
        window.addEventListener('userLogin', () => {
            this.loadBgSettings();
            this.initReminder();
        });
    },

    // 绑定事件
    bindEvents: function() {
        // 保存背景
        document.getElementById('save-bg-btn').addEventListener('click', this.saveBg.bind(this));
        
        // 音乐控制
        document.getElementById('play-music-btn').addEventListener('click', this.playMusic.bind(this));
        document.getElementById('pause-music-btn').addEventListener('click', this.pauseMusic.bind(this));
        document.getElementById('music-volume').addEventListener('input', this.changeVolume.bind(this));
        
        // 数据导出
        document.getElementById('export-json-btn').addEventListener('click', this.exportAsJSON.bind(this));
        document.getElementById('export-markdown-btn').addEventListener('click', this.exportAsMarkdown.bind(this));
        document.getElementById('export-all-btn').addEventListener('click', this.exportAllData.bind(this));
        
        // 提醒设置
        document.getElementById('save-reminder-btn').addEventListener('click', this.saveReminderSettings.bind(this));
        document.getElementById('test-reminder-btn').addEventListener('click', this.testReminder.bind(this));
    },

    // 导出为JSON
    exportAsJSON: function() {
        const data = {
            notes: Utils.storage.get('notes') || [],
            diaries: Utils.storage.get('diaries') || [],
            clockIns: Utils.storage.get('clockInRecords') || [],
            exportDate: new Date().toISOString()
        };
        
        const jsonString = JSON.stringify(data, null, 2);
        this.downloadFile(jsonString, 'study-data.json', 'application/json');
    },

    // 导出为Markdown
    exportAsMarkdown: function() {
        const notes = Utils.storage.get('notes') || [];
        const diaries = Utils.storage.get('diaries') || [];
        
        let markdownContent = `# 学习记录导出\n\n`;
        
        // 导出笔记
        if (notes.length > 0) {
            markdownContent += `## 笔记\n\n`;
            notes.forEach(note => {
                markdownContent += `### ${note.title}\n`;
                markdownContent += `**分类：** ${note.category}\n`;
                markdownContent += `**创建时间：** ${note.date}\n\n`;
                markdownContent += `${note.content}\n\n`;
                markdownContent += `---\n\n`;
            });
        }
        
        // 导出日记
        if (diaries.length > 0) {
            markdownContent += `## 日记\n\n`;
            diaries.forEach(diary => {
                markdownContent += `### ${diary.date}\n`;
                if (diary.tags && diary.tags.length > 0) {
                    markdownContent += `**标签：** ${diary.tags.join(', ')}\n`;
                }
                markdownContent += `\n${diary.content}\n\n`;
                markdownContent += `---\n\n`;
            });
        }
        
        this.downloadFile(markdownContent, 'study-data.md', 'text/markdown');
    },

    // 一键导出所有数据
    exportAllData: function() {
        const data = {
            notes: Utils.storage.get('notes') || [],
            diaries: Utils.storage.get('diaries') || [],
            clockIns: Utils.storage.get('clockInRecords') || [],
            userSettings: Utils.storage.get('bgSettings') || {},
            exportDate: new Date().toISOString()
        };
        
        const jsonString = JSON.stringify(data, null, 2);
        this.downloadFile(jsonString, 'study-all-data.json', 'application/json');
    },

    // 下载文件
    downloadFile: function(content, filename, mimeType) {
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        alert('导出成功！文件已保存到本地。');
    },

    // 初始化提醒功能
    initReminder: function() {
        this.loadReminderSettings();
        this.loadReminderHistory();
        this.checkNotificationPermission();
        this.scheduleReminders();
    },

    // 检查通知权限
    checkNotificationPermission: function() {
        if ('Notification' in window) {
            if (Notification.permission === 'default') {
                Notification.requestPermission();
            }
        }
    },

    // 保存提醒设置
    saveReminderSettings: function() {
        const time = document.getElementById('reminder-time').value;
        const frequency = document.getElementById('reminder-frequency').value;
        const content = document.getElementById('reminder-content').value;

        if (!time || !content) {
            alert('请填写完整的提醒设置！');
            return;
        }

        const reminderSettings = {
            time: time,
            frequency: frequency,
            content: content,
            enabled: true
        };

        Utils.storage.set('reminderSettings', reminderSettings);
        this.scheduleReminders();
        alert('提醒设置保存成功！');
    },

    // 加载提醒设置
    loadReminderSettings: function() {
        const settings = Utils.storage.get('reminderSettings');
        if (settings) {
            document.getElementById('reminder-time').value = settings.time;
            document.getElementById('reminder-frequency').value = settings.frequency;
            document.getElementById('reminder-content').value = settings.content;
        }
    },

    // 测试提醒
    testReminder: function() {
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('学习提醒测试', {
                body: document.getElementById('reminder-content').value || '该学习了！',
                icon: 'https://picsum.photos/200/200'
            });
            this.addReminderHistory('测试提醒', new Date().toLocaleString());
            alert('测试提醒已发送！');
        } else {
            alert('请先允许浏览器通知权限！');
        }
    },

    // 调度提醒
    scheduleReminders: function() {
        const settings = Utils.storage.get('reminderSettings');
        if (!settings || !settings.enabled) return;

        // 清除现有的定时器
        if (this.reminderTimer) {
            clearInterval(this.reminderTimer);
        }

        // 每分钟检查一次
        this.reminderTimer = setInterval(() => {
            this.checkReminder();
        }, 60000);
    },

    // 检查是否需要发送提醒
    checkReminder: function() {
        const settings = Utils.storage.get('reminderSettings');
        if (!settings || !settings.enabled) return;

        const now = new Date();
        const currentTime = now.toTimeString().substring(0, 5);
        const dayOfWeek = now.getDay();

        // 检查时间是否匹配
        if (currentTime !== settings.time) return;

        // 检查频率
        let shouldRemind = false;
        switch(settings.frequency) {
            case 'daily':
                shouldRemind = true;
                break;
            case 'weekdays':
                shouldRemind = dayOfWeek >= 1 && dayOfWeek <= 5;
                break;
            case 'custom':
                // 这里可以扩展为自定义日期
                shouldRemind = true;
                break;
        }

        if (shouldRemind) {
            this.sendReminder(settings.content);
        }
    },

    // 发送提醒
    sendReminder: function(content) {
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('学习提醒', {
                body: content,
                icon: 'https://picsum.photos/200/200'
            });
            this.addReminderHistory(content, new Date().toLocaleString());
        }
    },

    // 添加提醒历史
    addReminderHistory: function(content, time) {
        const history = Utils.storage.get('reminderHistory') || [];
        history.unshift({
            content: content,
            time: time,
            read: false
        });
        // 只保留最近20条
        if (history.length > 20) {
            history.splice(20);
        }
        Utils.storage.set('reminderHistory', history);
        this.loadReminderHistory();
    },

    // 加载提醒历史
    loadReminderHistory: function() {
        const history = Utils.storage.get('reminderHistory') || [];
        const historyList = document.getElementById('reminder-history-list');

        if (history.length === 0) {
            historyList.innerHTML = '<p style="color: var(--text-placeholder); text-align: center;">暂无提醒历史</p>';
            return;
        }

        historyList.innerHTML = '';
        history.forEach(item => {
            const reminderItem = document.createElement('div');
            reminderItem.className = `reminder-item ${item.read ? 'read' : ''}`;
            reminderItem.innerHTML = `
                <div class="reminder-time">${item.time}</div>
                <div class="reminder-content">${item.content}</div>
            `;
            reminderItem.addEventListener('click', () => {
                item.read = true;
                Utils.storage.set('reminderHistory', history);
                reminderItem.classList.add('read');
            });
            historyList.appendChild(reminderItem);
        });
    },

    // 初始化音乐播放器
    initMusicPlayer: function() {
        const audio = document.getElementById('bg-music');
        this.loadCurrentMusic();
        
        // 自动播放下一首
        audio.addEventListener('ended', () => {
            this.playNextMusic();
        });
    },

    // 加载当前音乐
    loadCurrentMusic: function() {
        const audio = document.getElementById('bg-music');
        const music = this.musicList[this.currentMusicIndex];
        audio.src = music.url;
    },

    // 播放音乐
    playMusic: function() {
        const audio = document.getElementById('bg-music');
        audio.play();
        this.isPlaying = true;
        alert('音乐播放开始');
    },

    // 暂停音乐
    pauseMusic: function() {
        const audio = document.getElementById('bg-music');
        audio.pause();
        this.isPlaying = false;
        alert('音乐已暂停');
    },

    // 切换到下一首
    playNextMusic: function() {
        this.currentMusicIndex = (this.currentMusicIndex + 1) % this.musicList.length;
        this.loadCurrentMusic();
        if (this.isPlaying) {
            document.getElementById('bg-music').play();
        }
    },

    // 调整音量
    changeVolume: function(e) {
        const audio = document.getElementById('bg-music');
        audio.volume = e.target.value;
    },

    // 保存背景设置
    saveBg: function() {
        const bgUpload = document.getElementById('bg-upload');
        const bgStyle = document.getElementById('bg-style-select').value;

        if (!bgUpload.files || bgUpload.files.length === 0) {
            alert('请先选择背景图片！');
            return;
        }

        const file = bgUpload.files[0];
        const reader = new FileReader();
        
        reader.onload = (e) => {
            // 保存背景设置
            const bgSettings = {
                image: e.target.result,
                style: bgStyle
            };
            Utils.storage.set('bgSettings', bgSettings);
            
            // 应用背景
            this.applyBgSettings(bgSettings);
            
            alert('背景设置成功！');
        };
        
        reader.readAsDataURL(file);
    },

    // 加载背景设置
    loadBgSettings: function() {
        const bgSettings = Utils.storage.get('bgSettings');
        if (bgSettings) {
            this.applyBgSettings(bgSettings);
            document.getElementById('bg-style-select').value = bgSettings.style;
        } else {
            this.applyDefaultBg();
        }
    },

    // 应用背景设置
    applyBgSettings: function(settings) {
        document.body.style.backgroundImage = `url(${settings.image})`;
        document.body.style.backgroundSize = settings.style;
        document.body.style.backgroundRepeat = 'no-repeat';
        document.body.style.backgroundPosition = 'center';
        document.body.style.backgroundAttachment = 'fixed';
    },

    // 应用默认背景
    applyDefaultBg: function() {
        document.body.style.backgroundImage = 'url(https://picsum.photos/1920/1080)';
        document.body.style.backgroundSize = 'cover';
        document.body.style.backgroundRepeat = 'no-repeat';
        document.body.style.backgroundPosition = 'center';
        document.body.style.backgroundAttachment = 'fixed';
        document.getElementById('bg-style-select').value = 'cover';
    }
};

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    SettingsModule.init();
});

// 暴露到全局
window.SettingsModule = SettingsModule;
window.initSettingsModule = function() {
    SettingsModule.init();
};