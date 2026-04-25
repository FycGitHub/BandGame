// 游戏状态管理
class WaveformGame {
    constructor() {
        this.currentLevel = 1;
        this.currentSubLevel = 1;
        this.parameters = {
            A: 1.0,
            omega: 1.0,
            B: 0.0
        };
        this.chart = null;
        this.levels = this.getLevelsData();
        this.audioContext = null;
        this.createAudioContext();

        // 语音播报相关
        this.speechSynthesis = null;
        this.isSpeaking = false;
        this.lastSpokenKnowledge = null;

        this.init();
    }

    init() {
        // 检查并清理缓存数据（页面刷新或重新打开时）
        this.checkAndClearCache();

        // 检查是否有预选关卡
        const selectedLevel = localStorage.getItem('selectedLevel');
        if (selectedLevel) {
            this.currentLevel = parseInt(selectedLevel);
            this.currentSubLevel = 1;
            localStorage.removeItem('selectedLevel'); // 清除选择
            console.log('从播报页面进入，设置关卡为:', this.currentLevel);
        }

        // 初始化语音合成
        this.initSpeechSynthesis();

        // 简化初始化流程
        console.log('开始初始化游戏组件');
        this.setupChart();
        this.setupEventListeners();
        this.loadLevel();
        this.addStartupAnimations();
        console.log('游戏组件初始化完成');

        // 页面进入后检查是否需要播放关卡介绍语音
        this.checkAndPlayIntroVoice();
    }

    // 检查并清理缓存数据（页面刷新或重新打开时）
    checkAndClearCache() {
        console.log('=== game.js checkAndClearCache 被调用 ===');

        // 检查是否是从其他页面正常返回的（检查sessionStorage、localStorage和导航标志）
        const isNormalNavigation = sessionStorage.getItem('normalNavigation') ||
                                   localStorage.getItem('normalNavigationBackup') ||
                                   localStorage.getItem('selectedLevel') ||
                                   sessionStorage.getItem('pageLoaded');
        console.log('isNormalNavigation (sessionStorage):', sessionStorage.getItem('normalNavigation'));
        console.log('normalNavigationBackup (localStorage):', localStorage.getItem('normalNavigationBackup'));
        console.log('最终isNormalNavigation:', isNormalNavigation);

        if (isNormalNavigation) {
            // 正常的页面导航，不清理缓存
            console.log('检测到正常页面导航，保留缓存数据');
            sessionStorage.removeItem('normalNavigation');
            localStorage.removeItem('normalNavigationBackup');
            // 设置页面已加载标记
            sessionStorage.setItem('pageLoaded', 'true');
            return;
        }

        // 使用sessionStorage来检测页面是否是首次加载
        const isFirstLoad = !sessionStorage.getItem('pageLoaded');

        if (isFirstLoad) {
            // 首次加载或刷新，清理所有缓存数据
            console.log('检测到页面刷新或重新打开，清理缓存数据');

            // 清理localStorage中的所有游戏相关数据
            const keysToRemove = [
                'selectedLevel',
                'playIntroVoice',
                'level1Task1Completed',
                'level1Task2Completed',
                'level2Task1Completed',
                'level2Task2Completed',
                'level3Task1Completed',
                'gameCompleted'
            ];

            keysToRemove.forEach(key => {
                localStorage.removeItem(key);
            });

            // 设置页面已加载标记
            sessionStorage.setItem('pageLoaded', 'true');
        } else {
            console.log('页面正常加载，无需清理缓存');
        }
    }

    // 创建音频上下文
    createAudioContext() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            console.log('Web Audio API not supported');
        }
    }

    // 初始化语音合成
    initSpeechSynthesis() {
        if ('speechSynthesis' in window) {
            this.speechSynthesis = window.speechSynthesis;
            console.log('语音合成API支持');
        } else {
            console.log('浏览器不支持语音合成API');
        }
    }

    // 检查并播放关卡介绍语音
    checkAndPlayIntroVoice() {
        const playIntroVoice = localStorage.getItem('playIntroVoice');
        if (playIntroVoice === 'true') {
            // 清除标志
            localStorage.removeItem('playIntroVoice');

            // 播放关卡介绍语音
            this.playLevelIntroVoice();
        } else {
            // 如果不需要播放关卡介绍，播放任务背景语音（针对直接进入游戏的情况）
            this.playTaskBackgroundVoice();
        }
    }

    // 播放关卡介绍语音（从index.html跳转过来时）
    playLevelIntroVoice() {
        if (!this.speechSynthesis) {
            console.log('语音合成不可用，跳过关卡介绍播报');
            return;
        }

        let introText = '';
        let knowledgeText = '';

        switch(this.currentLevel) {
            case 1:
                introText = '关卡1：音频编程部·音量与降噪调试。任务背景紧急播报！开发手机音乐APP时，音频原始波形突发故障——音量微弱、杂音泛滥，用户体验直线下降！你的任务是调整正弦波形参数，精准优化信号！';
                knowledgeText = '计算机专业链接：振幅A对应音频采样的振幅值，A越大，音量越洪亮；垂直平移b是噪声阈值，调高b，就能一键过滤掉低于阈值的杂音！这，就是你们未来编写音频处理代码的核心原理，记牢啦';
                break;
            case 2:
                introText = '关卡2：游戏引擎部·物理振动模拟 国产硬核手游《机甲先锋》研发遇阻！机甲跳跃落地时，振动波形完全不符合真实物理效果——不是落地太轻像棉花，就是太重直接"砸穿"地面！你的任务，是调整波形疏密和强度，让机甲动作丝滑又真实！';
                knowledgeText = '计算机专业链接：划重点！角频率ω对应振动频率，ω越大，机甲振动越频繁；振幅A对应振动强度，A调对，落地冲击力才够真实！游戏物理引擎的底层逻辑，就是用正弦函数代码，模拟万物碰撞、振动的规律，酷不酷！';
                break;
            case 3:
                introText = '终极关卡3：卫星通信部·信号传输优化。紧急任务！北斗卫星向地面传输定位数据时，信号波形突发畸变，定位精度严重下降！你的任务，是调整核心参数，修复畸变波形，保障北斗导航精准无误！';
                knowledgeText = '同学们，北斗卫星的通信信号，不是单一的波形，而是无数个正弦波叠加而成的复合波形！你们今天在屏幕上拖动的每一个参数滑块，都是未来保障卫星通信稳定的关键！记住——学好正弦函数，就是掌握国产科技软件的核心密码；练好数字信号本领，就是为科技强国筑牢根基！';
                break;
        }

        // 先播放关卡介绍
        const utterance = new SpeechSynthesisUtterance(introText);
        utterance.lang = 'zh-CN';
        utterance.rate = 0.8;
        utterance.pitch = 1.1;
        utterance.volume = 0.8;

        utterance.onstart = () => {
            this.isSpeaking = true;
            console.log('开始播放关卡介绍语音');
        };

        utterance.onend = () => {
            this.isSpeaking = false;
            console.log('关卡介绍语音播放完成');

            // 关卡介绍播报完成后，不再播报专业知识点
            // 专业知识点只在完成任务后播报
        };

        utterance.onerror = (event) => {
            this.isSpeaking = false;
            console.error('关卡介绍语音播报出错:', event);
        };

        this.speechSynthesis.speak(utterance);
    }

    // 播放专业知识语音
    playKnowledgeVoice(knowledgeText) {
        if (!this.speechSynthesis) {
            console.log('语音合成不可用，跳过专业知识播报');
            return;
        }

        const utterance = new SpeechSynthesisUtterance(knowledgeText);
        utterance.lang = 'zh-CN';
        utterance.rate = 0.8;
        utterance.pitch = 1.0;
        utterance.volume = 0.8;

        utterance.onstart = () => {
            this.isSpeaking = true;
            console.log('开始播放专业知识语音');
        };

        utterance.onend = () => {
            this.isSpeaking = false;
            console.log('专业知识语音播放完成');
        };

        utterance.onerror = (event) => {
            this.isSpeaking = false;
            console.error('专业知识语音播报出错:', event);
        };

        this.speechSynthesis.speak(utterance);
    }

    // 播放任务背景语音（保留原方法，用于直接进入游戏的情况）
    playTaskBackgroundVoice() {
        if (!this.speechSynthesis) {
            console.log('语音合成不可用，跳过任务背景播报');
            return;
        }

        let taskBackgroundText = '';

        switch(this.currentLevel) {
            case 1:
                taskBackgroundText = "任务背景紧急播报！开发手机音乐APP时，音频原始波形突发故障——音量微弱、杂音泛滥，用户体验直线下降！你的任务是调整正弦波形参数，精准优化信号！";
                break;
            case 2:
                taskBackgroundText = "任务背景紧急播报！国产硬核手游《机甲先锋》研发遇阻！机甲跳跃落地时，振动波形完全不符合真实物理效果——不是落地太轻像棉花，就是太重直接\"砸穿\"地面！你的任务，是调整波形疏密和强度，让机甲动作丝滑又真实！";
                break;
            case 3:
                // 关卡3：卫星通信部不播放任务背景语音
                console.log('关卡3：卫星通信部，跳过任务背景播报');
                return;
        }

        const utterance = new SpeechSynthesisUtterance(taskBackgroundText);
        utterance.lang = 'zh-CN';
        utterance.rate = 0.8;
        utterance.pitch = 1.1;
        utterance.volume = 0.8;

        utterance.onstart = () => {
            this.isSpeaking = true;
            console.log('开始播放任务背景语音');
        };

        utterance.onend = () => {
            this.isSpeaking = false;
            console.log('任务背景语音播放完成');
        };

        utterance.onerror = (event) => {
            this.isSpeaking = false;
            console.error('任务背景语音播报出错:', event);
        };

        this.speechSynthesis.speak(utterance);
    }

    // 添加启动动画
    addStartupAnimations() {
        // 为参数图标添加脉冲动画
        const icons = document.querySelectorAll('.param-icon');
        icons.forEach((icon, index) => {
            setTimeout(() => {
                icon.classList.add('pulse-animation');
                setTimeout(() => {
                    icon.classList.remove('pulse-animation');
                }, 2000);
            }, index * 200);
        });

        // 为滑块添加渐显动画
        const sliders = document.querySelectorAll('.slider-group');
        sliders.forEach((slider, index) => {
            slider.style.opacity = '0';
            slider.style.transform = 'translateY(20px)';

            setTimeout(() => {
                slider.style.transition = 'all 0.5s ease-out';
                slider.style.opacity = '1';
                slider.style.transform = 'translateY(0)';
            }, 1000 + index * 100);
        });

        // 为波形容器添加网格动画
        setTimeout(() => {
            document.querySelector('.waveform-container').classList.add('animated');
        }, 2000);
    }

    // 关卡数据
    getLevelsData() {
        return {
            1: {
                name: "音频编程部·音量与降噪调试",
                subLevels: [
                    {
                        target: { A: 1.2, omega: 1.0, B: 0.3 },
                        start: { A: 0.5, omega: 1.0, B: -0.2 },
                        description: "开发手机音乐APP时，音频原始波形存在音量不足、噪声干扰问题"
                    },
                    {
                        target: { A: 1.8, omega: 1.0, B: -0.5 },
                        start: { A: 1.0, omega: 1.0, B: 0.0 },
                        description: "进阶任务：优化音频信号质量"
                    }
                ],
                knowledge: "振幅A对应音频采样的振幅值，A越大，音量越洪亮；垂直平移b是噪声阈值，调高b，就能一键过滤掉低于阈值的杂音！这，就是你们未来编写音频处理代码的核心原理，记牢啦"
            },
            2: {
                name: "游戏引擎部·物理振动模拟",
                subLevels: [
                    {
                        target: { A: 1.5, omega: 2.0, B: 0.0 },
                        start: { A: 1.5, omega: 1.0, B: 0.0 },
                        description: "开发国产手游《机甲先锋》时，机甲跳跃落地的振动波形不符合真实物理效果"
                    },
                    {
                        target: { A: 2.0, omega: 3.0, B: 0.4 },
                        start: { A: 1.0, omega: 1.0, B: 0.0 },
                        description: "进阶任务：综合优化机甲物理效果"
                    }
                ],
                knowledge: "角频率ω对应振动频率，ω越大，机甲振动越频繁；振幅A对应振动强度，A调对，落地冲击力才够真实！游戏物理引擎的底层逻辑，就是用正弦函数代码，模拟万物碰撞、振动的规律，酷不酷！"
            },
            3: {
                name: "卫星通信部·信号传输优化",
                subLevels: [
                    {
                        target: { A: 1.6, omega: 1.5, B: 0.8 },
                        start: { A: 1.0, omega: 1.0, B: 0.0 },
                        description: "北斗卫星向地面传输定位数据时，信号波形畸变，需要调整参数修复"
                    }
                ],
                knowledge: "同学们，北斗卫星的通信信号，不是单一的波形，而是无数个正弦波叠加而成的复合波形！你们今天在屏幕上拖动的每一个参数滑块，都是未来保障卫星通信稳定的关键！记住——学好正弦函数，就是掌握国产科技软件的核心密码；练好数字信号本领，就是为科技强国筑牢根基！"
            }
        };
    }

    // 设置Chart.js波形图
    setupChart() {
        const canvas = document.getElementById('waveformChart');
        if (!canvas) {
            console.error('找不到waveformChart canvas元素');
            return;
        }

        const ctx = canvas.getContext('2d');
        if (!ctx) {
            console.error('无法获取canvas 2d上下文');
            return;
        }

        // 设置canvas尺寸
        const container = canvas.parentElement;
        if (container) {
            const rect = container.getBoundingClientRect();
            canvas.width = rect.width || 400;
            canvas.height = rect.height || 200;
            console.log('设置canvas尺寸:', canvas.width, 'x', canvas.height);
        }

        console.log('初始化Chart.js图表');

        // 检查Chart构造函数是否存在
        if (typeof Chart === 'undefined') {
            console.error('Chart.js库未加载');
            return;
        }

        this.chart = new Chart(ctx, {
            type: 'line',
            data: {
                datasets: [{
                    label: '你的波形',
                    data: [],
                    borderColor: '#667eea',
                    backgroundColor: 'rgba(102, 126, 234, 0.1)',
                    borderWidth: 3,
                    fill: false,
                    pointRadius: 0,
                    tension: 0.4
                }, {
                    label: '标准波形',
                    data: [],
                    borderColor: '#00d4ff',
                    backgroundColor: 'rgba(0, 212, 255, 0.1)',
                    borderWidth: 2,
                    fill: false,
                    pointRadius: 0,
                    tension: 0.4,
                    borderDash: [5, 5]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                animation: {
                    duration: 300,
                    easing: 'easeOutQuart'
                },
                scales: {
                    x: {
                        type: 'linear',
                        position: 'bottom',
                        min: 0,
                        max: 4 * Math.PI,
                        grid: {
                            color: 'rgba(0,0,0,0.1)'
                        },
                        ticks: {
                            callback: function(value) {
                                return (value / Math.PI).toFixed(1) + 'π';
                            }
                        }
                    },
                    y: {
                        min: -3,
                        max: 3,
                        grid: {
                            color: 'rgba(0,0,0,0.1)'
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: true,
                        position: 'top',
                        labels: {
                            usePointStyle: true,
                            padding: 20,
                            font: {
                                size: 14,
                                weight: 'bold'
                            }
                        }
                    },
                    tooltip: {
                        enabled: false
                    }
                },
                interaction: {
                    intersect: false,
                    mode: 'index'
                }
            }
        });

        console.log('Chart.js图表初始化完成');

        this.updateWaveform();
    }

    // 更新波形数据
    updateWaveform() {
        console.log('开始更新波形图表, 当前关卡:', this.currentLevel);

        // 确保图表已初始化
        if (!this.chart) {
            console.warn('图表未初始化，跳过更新');
            return;
        }

        console.log('图表存在，开始生成数据');
        console.log('当前参数:', this.parameters);

        const xValues = [];
        const playerYValues = [];
        const targetYValues = [];

        // 生成x值 (0 到 4π)
        for (let x = 0; x <= 4 * Math.PI; x += 0.1) {
            xValues.push(x);
            // 玩家波形
            const playerY = this.parameters.A * Math.sin(this.parameters.omega * x) + this.parameters.B;
            playerYValues.push(playerY);

            // 目标波形
            const currentLevel = this.levels[this.currentLevel];
            if (!currentLevel || !currentLevel.subLevels[this.currentSubLevel - 1]) {
                console.error('关卡数据不完整:', this.currentLevel, this.currentSubLevel);
                return;
            }
            const target = currentLevel.subLevels[this.currentSubLevel - 1].target;
            const targetY = target.A * Math.sin(target.omega * x) + target.B;
            targetYValues.push(targetY);
        }

        // 更新图表数据
        try {
            this.chart.data.labels = xValues;
            this.chart.data.datasets[0].data = playerYValues;
            this.chart.data.datasets[1].data = targetYValues;
            this.chart.update('active');

            // 强制重新渲染canvas
            const canvas = document.getElementById('waveformChart');
            if (canvas) {
                const ctx = canvas.getContext('2d');
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                this.chart.render();
            }

            console.log('图表更新完成，数据点数量:', playerYValues.length);
        } catch (error) {
            console.error('图表更新失败:', error);
            // 尝试重新初始化图表
            this.chart = null;
            setTimeout(() => this.setupChart(), 100);
        }

        this.updateUI();
        this.checkMatch();
    }

    // 更新UI显示
    updateUI() {
        // 更新函数显示（显示标准波形）
        const currentLevel = this.levels[this.currentLevel];
        const target = currentLevel.subLevels[this.currentSubLevel - 1].target;
        document.getElementById('paramA').textContent = target.A.toFixed(1);
        document.getElementById('paramOmega').textContent = target.omega.toFixed(1);
        document.getElementById('paramB').textContent = target.B.toFixed(1);

        // 更新滑块显示值（带动画）
        this.updateDisplayWithAnimation('displayA', this.parameters.A);
        this.updateDisplayWithAnimation('displayOmega', this.parameters.omega);
        this.updateDisplayWithAnimation('displayB', this.parameters.B);

        // 更新滑块位置
        document.getElementById('sliderA').value = this.parameters.A;
        document.getElementById('sliderOmega').value = this.parameters.omega;
        document.getElementById('sliderB').value = this.parameters.B;
    }

    // 带动画的数值更新
    updateDisplayWithAnimation(elementId, value) {
        const element = document.getElementById(elementId);
        const newValue = value.toFixed(1);

        if (element.textContent !== newValue) {
            element.classList.add('animate');
            element.textContent = newValue;

            setTimeout(() => {
                element.classList.remove('animate');
            }, 300);
        }
    }

    // 检查波形匹配度
    checkMatch() {
        const currentLevel = this.levels[this.currentLevel];
        const target = currentLevel.subLevels[this.currentSubLevel - 1].target;

        // 计算匹配误差
        let totalError = 0;
        const samplePoints = 100;

        for (let i = 0; i < samplePoints; i++) {
            const x = (i / samplePoints) * 4 * Math.PI;
            const playerY = this.parameters.A * Math.sin(this.parameters.omega * x) + this.parameters.B;
            const targetY = target.A * Math.sin(target.omega * x) + target.B;
            totalError += Math.abs(playerY - targetY);
        }

        const averageError = totalError / samplePoints;
        const matchPercentage = Math.max(0, (1 - averageError / 0.5) * 100); // 0.5为最大容许误差

        // 更新进度条
        const clampedPercentage = Math.min(100, Math.max(0, matchPercentage));
        document.getElementById('progressFill').style.width = clampedPercentage + '%';
        document.getElementById('progressPercent').textContent = clampedPercentage.toFixed(1) + '%';
        document.getElementById('signalStrength').textContent = clampedPercentage.toFixed(1) + '%';

        // 检查是否匹配成功
        if (clampedPercentage >= 95) {
            this.showSuccess();
        } else if (clampedPercentage < 50) {
            // 参数偏差较大时播放失败音效
            this.playFailureSound();
        }
    }

    // 显示成功弹窗
    showSuccess() {
        const currentLevel = this.levels[this.currentLevel];
        document.getElementById('successSubtitle').textContent =
            `恭喜完成${currentLevel.name}的挑战！`;

        document.getElementById('knowledgeText').textContent = currentLevel.knowledge;
        document.getElementById('successPopup').style.display = 'block';

        // 添加成功特效
        this.addSuccessEffects();

        // 播放成功音效（如果支持）
        this.playSuccessSound();

        // 任务完成后播放专业知识点语音
        setTimeout(() => {
            this.speakKnowledge(currentLevel.knowledge, true);
        }, 1000); // 延迟1秒，给成功音效一些时间
    }

    // 添加成功特效
    addSuccessEffects() {
        const waveformContainer = document.querySelector('.waveform-container');

        // 添加波形容器成功动画
        waveformContainer.classList.add('success');

        // 添加数据流动画
        setTimeout(() => {
            const dataStream = document.createElement('div');
            dataStream.className = 'data-stream';
            waveformContainer.appendChild(dataStream);

            setTimeout(() => {
                dataStream.remove();
                waveformContainer.classList.remove('success');
            }, 2000);
        }, 500);

        // 添加粒子效果
        this.addParticles();

        // 高亮信号强度
        document.querySelector('.signal-strength').classList.add('high');
        setTimeout(() => {
            document.querySelector('.signal-strength').classList.remove('high');
        }, 3000);
    }

    // 添加粒子效果
    addParticles() {
        const container = document.querySelector('.waveform-container');
        const particleCount = 20;

        for (let i = 0; i < particleCount; i++) {
            setTimeout(() => {
                const particle = document.createElement('div');
                particle.className = 'particle';
                particle.style.left = Math.random() * 100 + '%';
                particle.style.animationDelay = Math.random() * 2 + 's';
                container.appendChild(particle);

                setTimeout(() => {
                    particle.remove();
                }, 3000);
            }, i * 100);
        }
    }

    // 播放成功音效
    playSuccessSound() {
        if (!this.audioContext) return;

        const currentLevel = this.currentLevel;

        switch(currentLevel) {
            case 1:
                // 关卡1：清晰的纯音乐片段（2秒）
                this.playPureMusic();
                break;
            case 2:
                // 关卡2：机甲平稳落地的"哐当"声+喝彩声
                this.playMechLanding();
                break;
            case 3:
                // 关卡3：卫星信号满格的"滴滴"声
                this.playSatelliteSignal();
                break;
        }
    }

    // 播放纯音乐（关卡1）
    playPureMusic() {
        // 简化的旋律：do-re-mi-fa-sol
        const notes = [523.25, 587.33, 659.25, 698.46, 783.99];
        notes.forEach((note, index) => {
            setTimeout(() => {
                this.playSimpleTone(note, 0.8);
            }, index * 200);
        });
    }

    // 播放机甲落地声（关卡2）
    playMechLanding() {
        // 先播放落地"哐当"声
        this.playSimpleTone(150, 0.6); // 低沉的落地声

        // 然后播放喝彩声（上升音调）
        setTimeout(() => {
            this.playSimpleTone([523.25, 659.25, 783.99], 0.4, 0.1);
        }, 300);
    }

    // 播放卫星信号声（关卡3）
    playSatelliteSignal() {
        // 滴滴声：高频信号接收声
        const signals = [1200, 1400, 1200, 1400, 1200];
        signals.forEach((freq, index) => {
            setTimeout(() => {
                this.playSimpleTone(freq, 0.2);
            }, index * 150);
        });
    }

    // 播放失败音效
    playFailureSound() {
        const currentLevel = this.currentLevel;

        switch(currentLevel) {
            case 1:
                // 关卡1：刺耳的电流声（1秒）
                this.playStaticNoise();
                break;
            case 2:
                // 关卡2：机甲失控的"哐当哐当"碰撞声
                this.playMechCrash();
                break;
            case 3:
                // 关卡3：信号干扰的杂音（可以复用电流声）
                this.playStaticNoise();
                break;
        }
    }

    // 播放电流声（关卡1和3）
    playStaticNoise() {
        // 刺耳的电流杂音
        const noiseBuffer = this.audioContext.createBuffer(1, this.audioContext.sampleRate * 1, this.audioContext.sampleRate);
        const output = noiseBuffer.getChannelData(0);

        for (let i = 0; i < output.length; i++) {
            output[i] = Math.random() * 2 - 1;
        }

        const source = this.audioContext.createBufferSource();
        const gainNode = this.audioContext.createGain();
        const filter = this.audioContext.createBiquadFilter();

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1000, this.audioContext.currentTime);

        gainNode.gain.setValueAtTime(0.1, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 1);

        source.buffer = noiseBuffer;
        source.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        source.start();
        source.stop(this.audioContext.currentTime + 1);
    }

    // 播放机甲碰撞声（关卡2）
    playMechCrash() {
        // 快速的碰撞音效
        const crashes = [200, 180, 160];
        crashes.forEach((freq, index) => {
            setTimeout(() => {
                this.playSimpleTone(freq, 0.3);
            }, index * 100);
        });
    }

    // 播放简单音调
    playSimpleTone(frequency, duration, delay = 0) {
        if (!this.audioContext) return;

        setTimeout(() => {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();

            oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
            gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);

            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);

            oscillator.start();
            oscillator.stop(this.audioContext.currentTime + duration);
        }, delay * 1000);
    }

    // 播报知识点内容
    speakKnowledge(text, forceSpeak = false) {
        if (!this.speechSynthesis) {
            console.log('语音合成不可用');
            return;
        }

        // 如果正在播报，先停止
        if (this.isSpeaking) {
            this.speechSynthesis.cancel();
        }

        // 检查是否是重复内容，避免重复播报（除非强制播报）
        if (!forceSpeak && this.lastSpokenKnowledge === text) {
            console.log('跳过重复播报');
            return;
        }

        // 添加前缀说明这是专业知识点播报
        const fullText = "专业知识点播报：" + text;
        const utterance = new SpeechSynthesisUtterance(fullText);
        utterance.lang = 'zh-CN'; // 设置为中文
        utterance.rate = 0.8; // 语速稍微慢一些，便于理解
        utterance.pitch = 1; // 音调正常
        utterance.volume = 0.8; // 音量适中

        utterance.onstart = () => {
            this.isSpeaking = true;
            console.log('开始播报知识点');
        };

        utterance.onend = () => {
            this.isSpeaking = false;
            this.lastSpokenKnowledge = text;
            console.log('知识点播报完成');
        };

        utterance.onerror = (event) => {
            this.isSpeaking = false;
            console.error('语音播报出错:', event);
        };

        this.speechSynthesis.speak(utterance);
    }

    // 停止语音播报
    stopSpeaking() {
        if (this.speechSynthesis && this.isSpeaking) {
            this.speechSynthesis.cancel();
            this.isSpeaking = false;
            console.log('停止语音播报');
        }
    }

    // 加载关卡
    loadLevel(forceSpeak = false) {
        console.log('加载关卡:', this.currentLevel, '子关卡:', this.currentSubLevel, '强制播报:', forceSpeak);

        const currentLevel = this.levels[this.currentLevel];
        if (!currentLevel) {
            console.error('找不到关卡数据:', this.currentLevel);
            return;
        }

        const subLevel = currentLevel.subLevels[this.currentSubLevel - 1];
        if (!subLevel) {
            console.error('找不到子关卡数据:', this.currentLevel, this.currentSubLevel);
            return;
        }

        console.log('关卡参数:', subLevel);

        // 更新部门名称
        const departmentElement = document.querySelector('.department-name');
        if (departmentElement) {
            departmentElement.textContent = currentLevel.name;
            console.log('更新部门名称为:', currentLevel.name);
        } else {
            console.warn('找不到部门名称元素');
        }

        // 设置初始参数
        this.parameters = { ...subLevel.start };
        console.log('设置玩家参数为:', this.parameters);

        // 确保图表已初始化后再更新
        if (this.chart) {
            this.updateWaveform();
        } else {
            console.warn('图表还未初始化，延迟更新');
            setTimeout(() => this.updateWaveform(), 100);
        }

        // 重置进度
        const progressFill = document.getElementById('progressFill');
        const progressPercent = document.getElementById('progressPercent');
        const signalStrength = document.getElementById('signalStrength');

        if (progressFill) progressFill.style.width = '0%';
        if (progressPercent) progressPercent.textContent = '0%';
        if (signalStrength) signalStrength.textContent = '0.0%';

        console.log('关卡加载完成');

        // 处理语音播报
        if (forceSpeak) {
            console.log('强制播报模式，播放任务背景语音');
            // 延迟一小段时间再播报，确保页面加载完成
            setTimeout(() => {
                this.playTaskBackgroundVoice();
            }, 500);
        }
    }

    // 下一关
    nextLevel() {
        console.log('=== nextLevel 被调用 ===');
        console.log('当前关卡:', this.currentLevel, '当前子关卡:', this.currentSubLevel);

        // 停止当前语音播报
        this.stopSpeaking();

        document.getElementById('successPopup').style.display = 'none';

        // 标记当前任务已完成
        const taskKey = `level${this.currentLevel}Task${this.currentSubLevel}Completed`;
        console.log('标记任务完成:', taskKey);
        localStorage.setItem(taskKey, 'true');

        const currentLevel = this.levels[this.currentLevel];

        if (this.currentSubLevel < currentLevel.subLevels.length) {
            // 同一关卡的下一任务
            this.currentSubLevel++;
            // 完成第一个任务后进入第二个任务不要进行任何的语音播报
            this.loadLevel(false);
        } else if (this.currentLevel === 1) {
            // 音频编程部两个任务完成后，回到index.html，进度2/5
            this.returnToIndexWithProgress();
        } else if (this.currentLevel === 2) {
            // 游戏引擎部两个任务完成后，回到index.html，进度4/5
            console.log('游戏引擎部任务完成，准备返回首页显示4/5进度');
            this.returnToIndexWithProgress();
        } else if (this.currentLevel === 3) {
            // 卫星通信部任务完成后，回到index.html，进度5/5
            this.returnToIndexWithProgress();
        }
    }


    // 播放庆贺音效
    playCelebrationSound() {
        // 播放欢快的庆祝音乐
        if (this.audioContext) {
            // 简化的庆祝旋律
            const notes = [523.25, 659.25, 783.99, 1046.50, 783.99, 659.25, 523.25];
            notes.forEach((note, index) => {
                setTimeout(() => {
                    this.playSimpleTone(note, 0.5);
                }, index * 150);
            });
        }
    }

    // 返回关卡选择界面
    returnToLevelSelection() {
        // 停止所有音效和语音
        this.stopSpeaking();
        if (this.audioContext) {
            try {
                this.audioContext.close();
            } catch (e) {
                console.log('Audio context already closed');
            }
        }

        // 设置标志，表示是从游戏返回的，需要显示关卡选择界面
        localStorage.setItem('returnToLevelSelection', 'true');

        // 设置标志表示这是正常的页面导航，不是刷新
        sessionStorage.setItem('normalNavigation', 'true');

        // 同时设置一个localStorage标志作为备份
        localStorage.setItem('normalNavigationBackup', 'true');

        // 使用setTimeout确保标志设置完成后再跳转
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 10);
    }

    // 返回index.html并更新进度
    returnToIndexWithProgress() {
        console.log('=== returnToIndexWithProgress 被调用 ===');
        console.log('当前关卡:', this.currentLevel, '当前子关卡:', this.currentSubLevel);

        // 停止所有音效和语音
        this.stopSpeaking();
        if (this.audioContext) {
            try {
                this.audioContext.close();
            } catch (e) {
                console.log('Audio context already closed');
            }
        }

        // 计算当前完成的总任务数量
        const level1Task1Completed = localStorage.getItem('level1Task1Completed') === 'true';
        const level1Task2Completed = localStorage.getItem('level1Task2Completed') === 'true';
        const level2Task1Completed = localStorage.getItem('level2Task1Completed') === 'true';
        const level2Task2Completed = localStorage.getItem('level2Task2Completed') === 'true';
        const level3Task1Completed = localStorage.getItem('level3Task1Completed') === 'true';

        console.log('任务完成状态:', {
            level1Task1: level1Task1Completed,
            level1Task2: level1Task2Completed,
            level2Task1: level2Task1Completed,
            level2Task2: level2Task2Completed,
            level3Task1: level3Task1Completed
        });

        let completedTasks = 0;
        if (level1Task1Completed) completedTasks++;
        if (level1Task2Completed) completedTasks++;
        if (level2Task1Completed) completedTasks++;
        if (level2Task2Completed) completedTasks++;
        if (level3Task1Completed) completedTasks++;

        console.log('已完成任务数量:', completedTasks);

        // 设置标志表示是从游戏返回的，需要显示关卡选择界面
        console.log('设置returnToLevelSelection标志，completedTasks =', completedTasks);
        localStorage.setItem('returnToLevelSelection', 'true');
        // 确保清除gameCompleted标志，避免冲突
        localStorage.removeItem('gameCompleted');

        // 设置标志表示这是正常的页面导航，不是刷新
        sessionStorage.setItem('normalNavigation', 'true');
        console.log('设置normalNavigation标志');

        // 同时设置一个localStorage标志作为备份
        localStorage.setItem('normalNavigationBackup', 'true');

        // 使用setTimeout确保标志设置完成后再跳转
        setTimeout(() => {
            console.log('跳转到index.html');
            window.location.href = 'index.html';
        }, 10);
    }

    // 显示未完成所有任务的警告
    showIncompleteTasksWarning(completedTasks) {
        // 计算已完成的任务数量
        const level1Task1Completed = localStorage.getItem('level1Task1Completed') === 'true';
        const level1Task2Completed = localStorage.getItem('level1Task2Completed') === 'true';
        const level2Task1Completed = localStorage.getItem('level2Task1Completed') === 'true';
        const level2Task2Completed = localStorage.getItem('level2Task2Completed') === 'true';
        const level3Task1Completed = localStorage.getItem('level3Task1Completed') === 'true';

        let completedTaskCount = 0;
        if (level1Task1Completed) completedTaskCount++;
        if (level1Task2Completed) completedTaskCount++;
        if (level2Task1Completed) completedTaskCount++;
        if (level2Task2Completed) completedTaskCount++;
        if (level3Task1Completed) completedTaskCount++;

        // 创建警告弹窗
        const warningPopup = document.createElement('div');
        warningPopup.id = 'warningPopup';
        warningPopup.innerHTML = `
            <div class="warning-content">
                <h3>任务未完成</h3>
                <p>您已完成 ${completedTaskCount}/5 个挑战任务</p>
                <p>需要完成所有挑战任务才能获得最终奖励！</p>
                <button onclick="closeWarningPopup()">返回关卡选择</button>
            </div>
        `;

        // 添加样式
        warningPopup.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 10000;
        `;

        const warningContent = warningPopup.querySelector('.warning-content');
        warningContent.style.cssText = `
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            padding: 30px;
            border-radius: 15px;
            text-align: center;
            color: white;
            max-width: 400px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
        `;

        const button = warningContent.querySelector('button');
        button.style.cssText = `
            background: #4CAF50;
            color: white;
            border: none;
            padding: 12px 24px;
            border-radius: 8px;
            font-size: 16px;
            cursor: pointer;
            margin-top: 20px;
            transition: background 0.3s;
        `;

        button.onmouseover = () => button.style.background = '#45a049';
        button.onmouseout = () => button.style.background = '#4CAF50';

        document.body.appendChild(warningPopup);

        // 添加关闭函数到全局
        window.closeWarningPopup = () => {
            document.body.removeChild(warningPopup);
            // 延迟一下再返回关卡选择界面
            setTimeout(() => {
                this.returnToLevelSelection();
            }, 300);
        };
    }

    // 播报恭喜获得勋章
    speakCongratulations() {
        if (!this.speechSynthesis) {
            console.log('语音合成不可用');
            return;
        }

        const congratulationText = "恭喜获得首席信号工程师勋章！";
        const utterance = new SpeechSynthesisUtterance(congratulationText);
        utterance.lang = 'zh-CN';
        utterance.rate = 0.8;
        utterance.pitch = 1.2; // 稍微提高音调，显得更庆祝
        utterance.volume = 0.9;

        utterance.onstart = () => {
            this.isSpeaking = true;
            console.log('开始播报获得勋章');
        };

        utterance.onend = () => {
            this.isSpeaking = false;
            console.log('勋章播报完成');
        };

        utterance.onerror = (event) => {
            this.isSpeaking = false;
            console.error('勋章语音播报出错:', event);
        };

        this.speechSynthesis.speak(utterance);
    }

    // 设置事件监听器
    setupEventListeners() {
        console.log('开始设置事件监听器');

        // 滑块事件
        ['A', 'omega', 'B'].forEach(param => {
            const sliderId = `slider${param.charAt(0).toUpperCase() + param.slice(1)}`;
            const displayId = `display${param.charAt(0).toUpperCase() + param.slice(1)}`;

            const slider = document.getElementById(sliderId);
            const display = document.getElementById(displayId);

            console.log(`查找滑块元素: ${sliderId} ->`, slider);
            console.log(`查找显示元素: ${displayId} ->`, display);

            if (slider && display) {
                slider.addEventListener('input', (e) => {
                    const newValue = parseFloat(e.target.value);
                    console.log(`滑块 ${param} 从 ${this.parameters[param]} 改变为 ${newValue}`);
                    this.parameters[param] = newValue;
                    display.textContent = this.parameters[param].toFixed(1);
                    this.updateWaveform();
                });
                console.log(`成功绑定 ${param} 滑块事件`);
            } else {
                console.error(`找不到滑块或显示元素: ${sliderId}, ${displayId}`);
            }
        });
    }


}

// 全局函数

function nextLevel() {
    if (window.game) {
        window.game.nextLevel();
    }
}

function backToBroadcast() {
    window.location.href = 'index.html';
}

// 初始化游戏
document.addEventListener('DOMContentLoaded', () => {
    window.game = new WaveformGame();
});

// 页面卸载时停止语音播报并清除sessionStorage标记
window.addEventListener('beforeunload', () => {
    if (window.game && window.game.stopSpeaking) {
        window.game.stopSpeaking();
    }

    // 清除sessionStorage标记，确保下次重新打开时会被认为是首次加载
    sessionStorage.removeItem('pageLoaded');
    sessionStorage.removeItem('normalNavigation');
    localStorage.removeItem('normalNavigationBackup');
});