/**
 * 笔记模块 - 增删改查 + 分类管理
 */
const NoteModule = {
    currentCategory: '',
    currentNoteId: '',

    // 初始化
    init: function() {
        this.bindEvents();
        this.loadCategories();
        this.loadNotes();
        this.updateNoteCount();
        
        // 登录后重新加载
        window.addEventListener('userLogin', () => {
            this.loadCategories();
            this.loadNotes();
            this.updateNoteCount();
        });
    },

    // 绑定事件
    bindEvents: function() {
        // 添加分类
        document.getElementById('add-category-btn').addEventListener('click', this.addCategory.bind(this));
        
        // 保存笔记
        document.getElementById('save-note-btn').addEventListener('click', this.saveNote.bind(this));
        
        // 删除笔记
        document.getElementById('delete-note-btn').addEventListener('click', this.deleteNote.bind(this));
    },

    // 添加分类
    addCategory: function() {
        const categoryName = document.getElementById('new-category').value.trim();
        if (!categoryName) {
            alert('分类名称不能为空！');
            return;
        }

        // 获取现有分类
        let categories = Utils.storage.get('noteCategories') || [];
        if (categories.includes(categoryName)) {
            alert('该分类已存在！');
            return;
        }

        // 添加分类
        categories.push(categoryName);
        Utils.storage.set('noteCategories', categories);
        
        // 刷新分类列表
        this.loadCategories();
        
        // 清空输入
        document.getElementById('new-category').value = '';
        
        // 激活新分类
        this.switchCategory(categoryName);
    },

    // 加载分类列表
    loadCategories: function() {
        const categories = Utils.storage.get('noteCategories') || [];
        const categoryList = document.getElementById('note-categories');
        categoryList.innerHTML = '';

        // 全部笔记
        const allItem = document.createElement('div');
        allItem.className = `category-item ${!this.currentCategory ? 'active' : ''}`;
        allItem.style.display = 'flex';
        allItem.style.alignItems = 'center';
        allItem.style.padding = '10px';
        allItem.style.marginBottom = '8px';
        allItem.style.borderRadius = '8px';
        allItem.style.cursor = 'pointer';
        allItem.style.transition = 'all 0.2s ease';
        allItem.innerHTML = '<span style="margin-right: 8px;">📁</span> 全部笔记';
        allItem.addEventListener('click', () => {
            this.switchCategory('');
        });
        categoryList.appendChild(allItem);

        // 自定义分类
        categories.forEach(category => {
            const categoryItem = document.createElement('div');
            categoryItem.className = `category-item ${this.currentCategory === category ? 'active' : ''}`;
            categoryItem.style.display = 'flex';
            categoryItem.style.alignItems = 'center';
            categoryItem.style.padding = '10px';
            categoryItem.style.marginBottom = '8px';
            categoryItem.style.borderRadius = '8px';
            categoryItem.style.cursor = 'pointer';
            categoryItem.style.transition = 'all 0.2s ease';
            categoryItem.innerHTML = `<span style="margin-right: 8px;">📂</span> ${category}`;
            categoryItem.addEventListener('click', () => {
                this.switchCategory(category);
            });
            categoryList.appendChild(categoryItem);
        });

        // 添加悬停效果
        const categoryItems = categoryList.querySelectorAll('.category-item');
        categoryItems.forEach(item => {
            item.addEventListener('mouseenter', () => {
                item.style.backgroundColor = '#f0f4f8';
            });
            item.addEventListener('mouseleave', () => {
                if (!item.classList.contains('active')) {
                    item.style.backgroundColor = '';
                }
            });
        });
    },

    // 切换分类
    switchCategory: function(category, keepEditor = false) {
        this.currentCategory = category;
        this.loadCategories();
        this.loadNotes();
        
        // 只有在不需要保持编辑区内容时才清空
        if (!keepEditor) {
            this.clearEditor();
        }
    },

    // 保存笔记
    saveNote: function() {
        const title = document.getElementById('note-title').value.trim();
        const content = document.getElementById('note-content').value.trim();

        if (!title || !content) {
            alert('标题和内容不能为空！');
            return;
        }

        if (!this.currentCategory && Utils.storage.get('noteCategories').length === 0) {
            alert('请先添加笔记分类！');
            return;
        }

        // 获取现有笔记
        let notes = Utils.storage.get('notes') || [];
        
        // 构建笔记对象
        const note = {
            id: this.currentNoteId || Utils.generateId(),
            title: title,
            content: content,
            category: this.currentCategory,
            createTime: this.currentNoteId ? notes.find(n => n.id === this.currentNoteId).createTime : new Date().getTime(),
            updateTime: new Date().getTime()
        };

        // 更新或添加笔记
        const existingIndex = notes.findIndex(n => n.id === note.id);
        if (existingIndex >= 0) {
            notes[existingIndex] = note;
        } else {
            notes.unshift(note);
        }

        // 保存
        Utils.storage.set('notes', notes);
        
        // 刷新列表
        this.loadNotes();
        this.updateNoteCount();
        
        // 提示
        alert('笔记保存成功！');
        
        // 清空编辑区
        this.clearEditor();
    },

    // 删除笔记
    deleteNote: function() {
        if (!this.currentNoteId) {
            alert('请先选择要删除的笔记！');
            return;
        }

        if (!confirm('确定要删除这篇笔记吗？删除后无法恢复！')) {
            return;
        }

        // 获取现有笔记
        let notes = Utils.storage.get('notes') || [];
        notes = notes.filter(note => note.id !== this.currentNoteId);
        
        // 保存
        Utils.storage.set('notes', notes);
        
        // 刷新列表
        this.loadNotes();
        this.updateNoteCount();
        
        // 清空编辑区
        this.clearEditor();
        
        // 提示
        alert('笔记删除成功！');
    },

    // 加载笔记列表
    loadNotes: function() {
        let notes = Utils.storage.get('notes') || [];
        
        // 筛选分类
        if (this.currentCategory) {
            notes = notes.filter(note => note.category === this.currentCategory);
        }

        const noteList = document.getElementById('note-list');
        noteList.innerHTML = '';

        if (notes.length === 0) {
            noteList.innerHTML = '<p class="settings-tip">暂无笔记记录，开始记录你的学习笔记吧！</p>';
            return;
        }

        notes.forEach(note => {
            const noteItem = document.createElement('div');
            noteItem.className = 'note-item';
            noteItem.style.cursor = 'pointer';
            
            noteItem.innerHTML = `
                <h3>${note.title}</h3>
                <span class="category">${note.category}</span>
            `;

            // 点击笔记查看详细内容
            noteItem.addEventListener('click', () => {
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
                
                modalContent.innerHTML = `
                    <h2 style="margin-top: 0; color: var(--secondary-green);">${note.title}</h2>
                    <div style="margin: 10px 0;"><span style="font-weight: 500;">分类：</span><span style="color: var(--primary-color);">${note.category}</span></div>
                    <div style="margin: 20px 0; line-height: 1.6;">${note.content.replace(/\n/g, '<br>')}</div>
                    <div style="display: flex; gap: 10px; margin-top: 20px;">
                        <button id="edit-note-btn" style="padding: 10px 20px; background-color: var(--primary-color); color: white; border: none; border-radius: 5px; cursor: pointer;">编辑</button>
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
                document.getElementById('edit-note-btn').addEventListener('click', () => {
                    document.body.removeChild(modal);
                    // 填充到编辑区
                    this.currentNoteId = note.id;
                    document.getElementById('note-title').value = note.title;
                    document.getElementById('note-content').value = note.content;
                    
                    // 激活对应分类，保持编辑区内容
                    this.switchCategory(note.category, true);
                });
                
                // 点击外部关闭
                modal.addEventListener('click', (e) => {
                    if (e.target === modal) {
                        document.body.removeChild(modal);
                    }
                });
            });

            noteList.appendChild(noteItem);
        });
    },

    // 清空编辑区
    clearEditor: function() {
        this.currentNoteId = '';
        document.getElementById('note-title').value = '';
        document.getElementById('note-content').value = '';
    },

    // 更新笔记计数
    updateNoteCount: function() {
        const notes = Utils.storage.get('notes') || [];
        // 这里可以添加更新笔记计数的逻辑
        console.log('笔记数量:', notes.length);
    }
};

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    NoteModule.init();
});

// 暴露到全局
window.NoteModule = NoteModule;
window.initNoteModule = function() {
    NoteModule.init();
};

// 加载所有分类（用于分类管理页面）
window.loadAllCategories = function() {
    const categories = Utils.storage.get('noteCategories') || [];
    const categoryList = document.getElementById('manage-category-list');
    categoryList.innerHTML = '';

    if (categories.length === 0) {
        categoryList.innerHTML = '<p class="settings-tip">暂无笔记分类</p>';
        return;
    }

    categories.forEach(category => {
        const categoryItem = document.createElement('div');
        categoryItem.className = 'category-item';
        categoryItem.textContent = category;
        categoryItem.addEventListener('click', () => {
            document.getElementById('edit-category-name').value = category;
        });
        categoryList.appendChild(categoryItem);
    });

    // 绑定分类编辑按钮
    document.getElementById('rename-category-btn').addEventListener('click', function() {
        const oldName = document.getElementById('edit-category-name').value.trim();
        if (!oldName) {
            alert('请先选择要编辑的分类！');
            return;
        }

        const newName = prompt('请输入新的分类名称：', oldName);
        if (!newName || newName.trim() === '') {
            return;
        }

        let categories = Utils.storage.get('noteCategories') || [];
        const index = categories.indexOf(oldName);
        if (index >= 0) {
            categories[index] = newName.trim();
            Utils.storage.set('noteCategories', categories);
            
            // 更新笔记中的分类名称
            let notes = Utils.storage.get('notes') || [];
            notes = notes.map(note => {
                if (note.category === oldName) {
                    return { ...note, category: newName.trim() };
                }
                return note;
            });
            Utils.storage.set('notes', notes);
            
            alert('分类重命名成功！');
            window.loadAllCategories();
        }
    });

    document.getElementById('delete-category-btn').addEventListener('click', function() {
        const categoryName = document.getElementById('edit-category-name').value.trim();
        if (!categoryName) {
            alert('请先选择要删除的分类！');
            return;
        }

        if (!confirm(`确定要删除分类 "${categoryName}" 吗？该分类下的所有笔记也将被删除！`)) {
            return;
        }

        // 删除分类
        let categories = Utils.storage.get('noteCategories') || [];
        categories = categories.filter(c => c !== categoryName);
        Utils.storage.set('noteCategories', categories);
        
        // 删除该分类下的笔记
        let notes = Utils.storage.get('notes') || [];
        notes = notes.filter(note => note.category !== categoryName);
        Utils.storage.set('notes', notes);
        
        alert('分类删除成功！');
        window.loadAllCategories();
    });
};