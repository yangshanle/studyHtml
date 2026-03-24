/**
 * 打卡模块 - 日历+打卡记录
 */
const ClockInModule = {
    // 初始化
    init: function() {
        this.bindEvents();
        this.renderCalendar();
        this.updateClockInStats();
        
        // 登录后重新加载
        window.addEventListener('userLogin', () => {
            this.renderCalendar();
            this.updateClockInStats();
        });
    },

    // 绑定事件
    bindEvents: function() {
        // 打卡按钮
        document.getElementById('clockin-btn').addEventListener('click', this.clockInToday.bind(this));
    },

    // 今日打卡
    clockInToday: function() {
        const today = Utils.formatDate();
        let clockInRecords = Utils.storage.get('clockInRecords') || [];

        // 检查是否已打卡
        if (clockInRecords.includes(today)) {
            alert('今日已打卡！无需重复打卡');
            return;
        }

        // 显示敲木鱼动画
        this.showWoodenFishAnimation();

        // 添加打卡记录
        clockInRecords.push(today);
        Utils.storage.set('clockInRecords', clockInRecords);
        
        // 更新UI
        this.renderCalendar();
        this.updateClockInStats();
        
        // 禁用打卡按钮
        document.getElementById('clockin-btn').disabled = true;
        document.getElementById('clockin-btn').textContent = '今日已打卡';
        
        // 提示
        setTimeout(() => {
            alert('打卡成功！坚持就是胜利✊');
        }, 1000);
    },

    // 显示敲木鱼动画
    showWoodenFishAnimation: function() {
        // 创建敲木鱼动画容器
        const animationContainer = document.createElement('div');
        animationContainer.style.position = 'fixed';
        animationContainer.style.top = '0';
        animationContainer.style.left = '0';
        animationContainer.style.width = '100%';
        animationContainer.style.height = '100%';
        animationContainer.style.backgroundColor = 'rgba(0, 0, 0, 0.7)';
        animationContainer.style.display = 'flex';
        animationContainer.style.justifyContent = 'center';
        animationContainer.style.alignItems = 'center';
        animationContainer.style.zIndex = '1000';
        animationContainer.style.backdropFilter = 'blur(5px)';
        
        // 创建木鱼元素
        const woodenFish = document.createElement('div');
        woodenFish.innerHTML = '🐟';
        woodenFish.style.fontSize = '100px';
        woodenFish.style.animation = 'woodenFish 1s ease-in-out';
        
        // 创建锤子元素
        const hammer = document.createElement('div');
        hammer.innerHTML = '🔨';
        hammer.style.fontSize = '60px';
        hammer.style.position = 'absolute';
        hammer.style.animation = 'hammer 1s ease-in-out';
        
        // 添加动画样式
        const style = document.createElement('style');
        style.textContent = `
            @keyframes woodenFish {
                0% { transform: rotate(0deg); }
                25% { transform: rotate(10deg); }
                50% { transform: rotate(0deg); }
                75% { transform: rotate(-10deg); }
                100% { transform: rotate(0deg); }
            }
            @keyframes hammer {
                0% { transform: translate(0, 0) rotate(0deg); }
                50% { transform: translate(-50px, 50px) rotate(-45deg); }
                100% { transform: translate(0, 0) rotate(0deg); }
            }
        `;
        
        animationContainer.appendChild(style);
        animationContainer.appendChild(woodenFish);
        animationContainer.appendChild(hammer);
        document.body.appendChild(animationContainer);
        
        // 1秒后移除动画
        setTimeout(() => {
            document.body.removeChild(animationContainer);
        }, 1000);
    },

    // 渲染日历
    renderCalendar: function() {
        const now = new Date();
        const year = now.getFullYear();
        const month = now.getMonth() + 1;
        const today = Utils.formatDate();
        
        // 获取当月第一天和最后一天
        const firstDay = Utils.getMonthFirstDay(year, month);
        const lastDay = Utils.getMonthLastDay(year, month);
        
        // 获取打卡记录
        const clockInRecords = Utils.storage.get('clockInRecords') || [];

        const calendar = document.getElementById('clockin-calendar');
        calendar.innerHTML = '';

        // 补全月初空白
        const firstDayWeek = firstDay.getDay() || 7; // 周日为0，转为7
        for (let i = 1; i < firstDayWeek; i++) {
            const emptyDay = document.createElement('div');
            emptyDay.className = 'calendar-day';
            calendar.appendChild(emptyDay);
        }

        // 生成日期
        for (let day = 1; day <= lastDay.getDate(); day++) {
            const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const dayEl = document.createElement('div');
            dayEl.className = 'calendar-day';
            dayEl.textContent = day;

            // 已打卡
            if (clockInRecords.includes(dateStr)) {
                dayEl.classList.add('clocked');
            }

            // 今天
            if (dateStr === today) {
                dayEl.style.border = '2px solid var(--primary-color)';
                
                // 今天已打卡则禁用按钮
                if (clockInRecords.includes(today)) {
                    document.getElementById('clockin-btn').disabled = true;
                    document.getElementById('clockin-btn').textContent = '今日已打卡';
                }
            }

            calendar.appendChild(dayEl);
        }
    },

    // 更新打卡统计
    updateClockInStats: function() {
        const clockInRecords = Utils.storage.get('clockInRecords') || [];
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');

        // 累计打卡数
        const totalClockin = clockInRecords.length;
        const continuousClockin = this.calcContinueClockIn(clockInRecords);
        
        // 更新页面上的打卡统计
        const totalClockinEl = document.getElementById('total-clockin');
        const continuousClockinEl = document.getElementById('continuous-clockin');
        
        if (totalClockinEl) {
            totalClockinEl.textContent = totalClockin;
        }
        
        if (continuousClockinEl) {
            continuousClockinEl.textContent = continuousClockin;
        }
    },

    // 计算连续打卡天数
    calcContinueClockIn: function(records) {
        if (records.length === 0) return 0;

        // 排序记录
        records.sort((a, b) => new Date(a) - new Date(b));
        
        let continueCount = 1;
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = Utils.formatDate(yesterday);

        // 检查今天是否打卡
        const todayStr = Utils.formatDate();
        if (!records.includes(todayStr)) {
            // 检查昨天
            if (!records.includes(yesterdayStr)) {
                return 0;
            } else {
                // 从昨天往前算
                continueCount = 1;
                let checkDate = new Date(yesterday);
                while (true) {
                    checkDate.setDate(checkDate.getDate() - 1);
                    const checkDateStr = Utils.formatDate(checkDate);
                    if (records.includes(checkDateStr)) {
                        continueCount++;
                    } else {
                        break;
                    }
                }
                return continueCount;
            }
        }

        // 从今天往前算
        let checkDate = new Date(today);
        while (true) {
            checkDate.setDate(checkDate.getDate() - 1);
            const checkDateStr = Utils.formatDate(checkDate);
            if (records.includes(checkDateStr)) {
                continueCount++;
            } else {
                break;
            }
        }

        return continueCount;
    }
};

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    ClockInModule.init();
});

// 暴露到全局
window.ClockInModule = ClockInModule;
window.initClockInModule = function() {
    ClockInModule.init();
};