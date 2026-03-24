/**
 * 工具函数库 - 全局通用方法
 */
const Utils = {
    // 日期格式化：yyyy-mm-dd
    formatDate: function(date = new Date()) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    },

    // 获取当月第一天
    getMonthFirstDay: function(year = new Date().getFullYear(), month = new Date().getMonth() + 1) {
        return new Date(year, month - 1, 1);
    },

    // 获取当月最后一天
    getMonthLastDay: function(year = new Date().getFullYear(), month = new Date().getMonth() + 1) {
        return new Date(year, month, 0);
    },

    // 本地存储封装（带用户隔离）
    storage: {
        // 获取当前登录用户
        getCurrentUser: function() {
            return localStorage.getItem('currentUser') || '';
        },

        // 存储数据（自动拼接用户名）
        set: function(key, data) {
            const user = this.getCurrentUser();
            const fullKey = user ? `${user}_${key}` : key;
            localStorage.setItem(fullKey, JSON.stringify(data));
        },

        // 获取数据（自动拼接用户名）
        get: function(key) {
            const user = this.getCurrentUser();
            const fullKey = user ? `${user}_${key}` : key;
            const data = localStorage.getItem(fullKey);
            return data ? JSON.parse(data) : null;
        },

        // 删除数据
        remove: function(key) {
            const user = this.getCurrentUser();
            const fullKey = user ? `${user}_${key}` : key;
            localStorage.removeItem(fullKey);
        },

        // 清空当前用户所有数据
        clearUserData: function() {
            const user = this.getCurrentUser();
            if (!user) return;
            
            Object.keys(localStorage).forEach(key => {
                if (key.startsWith(user + '_')) {
                    localStorage.removeItem(key);
                }
            });
        }
    },

    // 验证用户名（3-12位，字母数字下划线）
    validateUsername: function(username) {
        const reg = /^[a-zA-Z0-9_]{3,12}$/;
        return reg.test(username);
    },

    // 验证密码（≥6位）
    validatePassword: function(password) {
        return password.length >= 6;
    },

    // 生成唯一ID
    generateId: function() {
        return Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    },

    // 防抖函数
    debounce: function(fn, delay = 300) {
        let timer = null;
        return function(...args) {
            clearTimeout(timer);
            timer = setTimeout(() => {
                fn.apply(this, args);
            }, delay);
        };
    },

    // 显示提示（替代alert，可扩展）
    showTip: function(el, text, type = 'error') {
        el.textContent = text;
        el.style.color = type === 'success' ? '#67c23a' : '#fa7070';
        
        // 3秒后清空
        setTimeout(() => {
            el.textContent = '';
        }, 3000);
    },

    // 显示加载状态
    showLoading: function(element, text = '加载中...') {
        element.innerHTML = `<div style="display: flex; align-items: center; justify-content: center; padding: 20px;"><div class="loading-spinner" style="border: 3px solid #f3f3f3; border-top: 3px solid #5b86e5; border-radius: 50%; width: 20px; height: 20px; animation: spin 1s linear infinite; margin-right: 10px;"></div><span>${text}</span></div>`;
        // 添加动画样式
        if (!document.getElementById('loading-style')) {
            const style = document.createElement('style');
            style.id = 'loading-style';
            style.textContent = '@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }';
            document.head.appendChild(style);
        }
    },

    // 隐藏加载状态
    hideLoading: function(element) {
        element.innerHTML = '';
    },

    // 处理错误
    handleError: function(error, message = '操作失败') {
        console.error('Error:', error);
        alert(`${message}: ${error.message || error}`);
    },

    // 格式化时间
    formatTime: function(date = new Date()) {
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        const seconds = String(date.getSeconds()).padStart(2, '0');
        return `${hours}:${minutes}:${seconds}`;
    },

    // 格式化日期时间
    formatDateTime: function(date = new Date()) {
        return this.formatDate(date) + ' ' + this.formatTime(date);
    },

    // 计算时间差（返回小时数）
    calculateHoursDiff: function(startDate, endDate) {
        const diffMs = endDate - startDate;
        return diffMs / (1000 * 60 * 60);
    },

    // 生成随机颜色
    generateRandomColor: function() {
        const letters = '0123456789ABCDEF';
        let color = '#';
        for (let i = 0; i < 6; i++) {
            color += letters[Math.floor(Math.random() * 16)];
        }
        return color;
    },

    // 检查浏览器支持
    checkBrowserSupport: function() {
        const features = {
            localStorage: 'localStorage' in window,
            notifications: 'Notification' in window,
            chart: 'Chart' in window
        };
        return features;
    }
};

// 暴露到全局
window.Utils = Utils;