/**
 * 日记模块 - 增删改查
 */
const DiaryModule = {
    // 初始化
    init: function() {
        this.bindEvents();
        this.loadDiaries();
        this.updateDiaryCount();
        
        // 默认显示今天日期
        document.getElementById('diary-date-input').value = Utils.formatDate();

        // 登录后重新加载
        window.addEventListener('userLogin', () => {
            this.loadDiaries();
            this.updateDiaryCount();
        });
    },

    // 绑定事件
    bindEvents: function() {
        // 保存日记
        document.getElementById('save-diary-btn').addEventListener('click', this.saveDiary.bind(this));
    },

    // 保存日记
    saveDiary: function() {
        try {
            const date = document.getElementById('diary-date-input').value;
            const content = document.getElementById('diary-text').value.trim();
            const tags = document.getElementById('diary-tag-input').value.trim().split(',').map(tag => tag.trim()).filter(tag => tag);

            if (!date || !content) {
                alert('日期和内容不能为空！');
                return;
            }

            // 显示加载状态
            const saveBtn = document.getElementById('save-diary-btn');
            const originalText = saveBtn.textContent;
            saveBtn.textContent = '保存中...';
            saveBtn.disabled = true;

            // 模拟保存延迟
            setTimeout(() => {
                // 获取现有日记
                let diaries = Utils.storage.get('diaries') || [];
                
                // 创建新日记（不覆盖现有日记）
                const diary = {
                    id: Utils.generateId(),
                    date: date,
                    content: content,
                    tags: tags,
                    createTime: new Date().getTime(),
                    updateTime: new Date().getTime()
                };

                // 添加新日记到开头
                diaries.unshift(diary);

                // 保存
                Utils.storage.set('diaries', diaries);
                
                // 刷新列表
                this.loadDiaries();
                this.updateDiaryCount();
                
                // 提示
                alert('日记保存成功！');
                
                // 清空输入
                document.getElementById('diary-text').value = '';
                document.getElementById('diary-tag-input').value = '';
                
                // 恢复按钮状态
                saveBtn.textContent = originalText;
                saveBtn.disabled = false;
            }, 500);
        } catch (error) {
            Utils.handleError(error, '保存日记失败');
            const saveBtn = document.getElementById('save-diary-btn');
            saveBtn.textContent = '保存日记';
            saveBtn.disabled = false;
        }
    },

    // 加载日记列表
    loadDiaries: function() {
        try {
            const diaryList = document.getElementById('diary-list');
            
            // 显示加载状态
            Utils.showLoading(diaryList, '加载日记中...');

            // 模拟加载延迟
            setTimeout(() => {
                const diaries = Utils.storage.get('diaries') || [];
                diaryList.innerHTML = '';

                if (diaries.length === 0) {
                    diaryList.innerHTML = '<p class="settings-tip">暂无日记记录，开始记录你的学习之旅吧！</p>';
                    return;
                }

                diaries.forEach(diary => {
                    const diaryItem = document.createElement('div');
                    diaryItem.className = 'diary-item';
                    diaryItem.style.cursor = 'pointer';
                    
                    const tagsHtml = diary.tags.length > 0 ? 
                        `<div class="tags">标签：${diary.tags.join('、')}</div>` : '';

                    diaryItem.innerHTML = `
                        <h3>${diary.date}</h3>
                        ${tagsHtml}
                    `;

                    // 点击日记查看详细内容
                    diaryItem.addEventListener('click', () => {
                        // 创建详细内容弹窗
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
                        modalContent.style.maxWidth = '600px';
                        modalContent.style.maxHeight = '80%';
                        modalContent.style.overflow = 'auto';
                        
                        const tagsHtmlFull = diary.tags.length > 0 ? 
                            `<div style="margin: 10px 0;"><span style="font-weight: 500;">标签：</span>${diary.tags.join('、')}</div>` : '';
                        
                        modalContent.innerHTML = `
                            <h2 style="margin-top: 0; color: var(--primary-color);">${diary.date}</h2>
                            ${tagsHtmlFull}
                            <div style="margin: 20px 0; line-height: 1.6;">${diary.content.replace(/\n/g, '<br>')}</div>
                            <div style="display: flex; gap: 10px; margin-top: 20px;">
                                <button id="edit-diary-btn" style="padding: 10px 20px; background-color: var(--primary-color); color: white; border: none; border-radius: 5px; cursor: pointer;">编辑</button>
                                <button id="close-modal" style="padding: 10px 20px; background-color: var(--text-placeholder); color: white; border: none; border-radius: 5px; cursor: pointer;">关闭</button>
                            </div>
                        `;
                        
                        modal.appendChild(modalContent);
                        document.body.appendChild(modal);
                        
                        // 关闭按钮事件
                        document.getElementById('close-modal').addEventListener('click', () => {
                            document.body.removeChild(modal);
                        });
                        
                        // 编辑按钮事件
                        document.getElementById('edit-diary-btn').addEventListener('click', () => {
                            document.body.removeChild(modal);
                            // 回填到编辑区
                            document.getElementById('diary-date-input').value = diary.date;
                            document.getElementById('diary-text').value = diary.content;
                            document.getElementById('diary-tag-input').value = diary.tags.join(',');
                        });
                        
                        // 点击外部关闭
                        modal.addEventListener('click', (e) => {
                            if (e.target === modal) {
                                document.body.removeChild(modal);
                            }
                        });
                    });

                    diaryList.appendChild(diaryItem);
                });
            }, 500);
        } catch (error) {
            Utils.handleError(error, '加载日记失败');
            const diaryList = document.getElementById('diary-list');
            diaryList.innerHTML = '<p class="settings-tip">加载日记失败，请刷新页面重试</p>';
        }
    },

    // 更新日记计数
    updateDiaryCount: function() {
        const diaries = Utils.storage.get('diaries') || [];
        // 这里可以添加更新日记计数的逻辑
        console.log('日记数量:', diaries.length);
    }
};

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    DiaryModule.init();
});

// 暴露到全局
window.DiaryModule = DiaryModule;
window.initDiaryModule = function() {
    DiaryModule.init();
};

// 加载日记历史
window.loadDiaryHistory = function() {
    const diaries = Utils.storage.get('diaries') || [];
    const diaryList = document.getElementById('diary-history-list');
    diaryList.innerHTML = '';

    if (diaries.length === 0) {
        diaryList.innerHTML = '<p class="settings-tip">暂无日记记录</p>';
        return;
    }

    // 按日期分组
    const groupedDiaries = {};
    diaries.forEach(diary => {
        const month = diary.date.substring(0, 7); // YYYY-MM
        if (!groupedDiaries[month]) {
            groupedDiaries[month] = [];
        }
        groupedDiaries[month].push(diary);
    });

    // 渲染分组日记
    Object.keys(groupedDiaries).sort().reverse().forEach(month => {
        const monthDiaries = groupedDiaries[month];
        const monthEl = document.createElement('div');
        monthEl.className = 'diary-month-group';
        monthEl.innerHTML = `<h3>${month}</h3>`;
        
        monthDiaries.forEach(diary => {
            const diaryItem = document.createElement('div');
            diaryItem.className = 'diary-item';
            diaryItem.style.cursor = 'pointer';
            diaryItem.style.transition = 'background-color 0.2s ease';
            diaryItem.style.padding = '10px';
            diaryItem.style.borderRadius = '8px';
            diaryItem.style.marginBottom = '10px';
            
            const tagsHtml = diary.tags.length > 0 ? 
                `<div class="tags">标签：${diary.tags.join('、')}</div>` : '';

            diaryItem.innerHTML = `
                <h4>${diary.date}</h4>
                ${tagsHtml}
                <div class="content">${diary.content.substring(0, 100)}${diary.content.length > 100 ? '...' : ''}</div>
            `;

            // 添加点击事件
            diaryItem.addEventListener('click', () => {
                // 创建详细内容弹窗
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
                modalContent.style.maxWidth = '600px';
                modalContent.style.maxHeight = '80%';
                modalContent.style.overflow = 'auto';
                
                const tagsHtmlFull = diary.tags.length > 0 ? 
                    `<div class="tags" style="margin: 10px 0;">标签：${diary.tags.join('、')}</div>` : '';
                
                modalContent.innerHTML = `
                    <h2 style="margin-top: 0;">${diary.date}</h2>
                    ${tagsHtmlFull}
                    <div style="margin: 20px 0;">${diary.content.replace(/\n/g, '<br>')}</div>
                    <button id="close-modal" style="margin-top: 20px; padding: 10px 20px; background-color: #5b86e5; color: white; border: none; border-radius: 5px; cursor: pointer;">关闭</button>
                `;
                
                modal.appendChild(modalContent);
                document.body.appendChild(modal);
                
                // 关闭按钮事件
                document.getElementById('close-modal').addEventListener('click', () => {
                    document.body.removeChild(modal);
                });
                
                // 点击外部关闭
                modal.addEventListener('click', (e) => {
                    if (e.target === modal) {
                        document.body.removeChild(modal);
                    }
                });
            });

            // 添加悬停效果
            diaryItem.addEventListener('mouseenter', () => {
                diaryItem.style.backgroundColor = '#f0f4f8';
            });
            
            diaryItem.addEventListener('mouseleave', () => {
                diaryItem.style.backgroundColor = '';
            });

            monthEl.appendChild(diaryItem);
        });

        diaryList.appendChild(monthEl);
    });
};