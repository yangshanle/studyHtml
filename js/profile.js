/**
 * 个人主页 - 数据统计+最近记录
 */
const ProfileModule = {
    // 初始化
    init: function() {
        this.loadRecentRecords();
        
        // 登录后重新加载
        window.addEventListener('userLogin', () => {
            this.loadRecentRecords();
        });

        // 其他模块更新时刷新
        ['diaryCount', 'noteCount', 'clockInCount', 'fishCount'].forEach(id => {
            const observer = new MutationObserver(() => {
                this.loadRecentRecords();
            });
            observer.observe(document.getElementById(id), { childList: true, characterData: true });
        });
    },

    // 加载最近记录
    loadRecentRecords: function() {
        // 获取最近日记容器
        const recentDiary = document.getElementById('recent-diary');
        recentDiary.innerHTML = '';
        
        // 获取最近笔记容器
        const recentNote = document.getElementById('recent-note');
        recentNote.innerHTML = '';

        // 获取各类记录
        const diaries = Utils.storage.get('diaries') || [];
        const notes = Utils.storage.get('notes') || [];

        // 显示最近3条日记
        if (diaries.length === 0) {
            recentDiary.innerHTML = '<p style="color: #718096; padding: 8px;">暂无日记记录</p>';
        } else {
            diaries.slice(0, 3).forEach(diary => {
                const item = document.createElement('div');
                item.className = 'recent-item';
                item.innerHTML = `<strong style="color: #5b86e5;">${diary.date}</strong>：${diary.content.substring(0, 60)}${diary.content.length > 60 ? '...' : ''}`;
                recentDiary.appendChild(item);
            });
        }

        // 显示最近3条笔记
        if (notes.length === 0) {
            recentNote.innerHTML = '<p style="color: #718096; padding: 8px;">暂无笔记记录</p>';
        } else {
            notes.slice(0, 3).forEach(note => {
                const item = document.createElement('div');
                item.className = 'recent-item';
                item.innerHTML = `<strong style="color: #67c23a;">${note.title}</strong>：${note.content.substring(0, 60)}${note.content.length > 60 ? '...' : ''}`;
                recentNote.appendChild(item);
            });
        }
    }
};

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    ProfileModule.init();
});

// 暴露到全局
window.ProfileModule = ProfileModule;