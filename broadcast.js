// 开场播报系统
class BroadcastSystem {
    constructor() {
        this.currentStep = 0;
        this.isPlaying = false;
        this.voiceEnabled = true;
        this.speechSynthesis = window.speechSynthesis;
        this.audioContext = null;
        this.script = this.getBroadcastScript();
        this.currentLevel = 1;

        this.init();
    }

    init() {
        // 检查是否需要清理缓存数据（页面刷新或重新打开）
        this.checkAndClearCache();

        this.setupEventListeners();
        this.createAudioContext();
        this.showInitialState();
        // 移除自动播放，等待用户交互
        // this.playOpeningSound();
    }

    // 检查并清理缓存数据（页面刷新或重新打开时）
    checkAndClearCache() {
        console.log('=== checkAndClearCache 被调用 ===');

        // 检查是否是从游戏页面正常返回的（检查sessionStorage、localStorage和returnToLevelSelection标志）
        const isNormalNavigation = sessionStorage.getItem('normalNavigation') ||
                                   localStorage.getItem('normalNavigationBackup') ||
                                   localStorage.getItem('returnToLevelSelection');
        console.log('isNormalNavigation (sessionStorage):', sessionStorage.getItem('normalNavigation'));
        console.log('normalNavigationBackup (localStorage):', localStorage.getItem('normalNavigationBackup'));
        console.log('returnToLevelSelection (localStorage):', localStorage.getItem('returnToLevelSelection'));
        console.log('最终isNormalNavigation:', isNormalNavigation);

        if (isNormalNavigation) {
            // 正常的页面导航，不清理缓存
            console.log('检测到正常页面导航，保留缓存数据');
            console.log('保留的任务状态:');
            console.log('- level1Task1:', localStorage.getItem('level1Task1Completed'));
            console.log('- level1Task2:', localStorage.getItem('level1Task2Completed'));
            console.log('- level2Task1:', localStorage.getItem('level2Task1Completed'));
            console.log('- level2Task2:', localStorage.getItem('level2Task2Completed'));
            console.log('- level3Task1:', localStorage.getItem('level3Task1Completed'));

            sessionStorage.removeItem('normalNavigation');
            localStorage.removeItem('normalNavigationBackup');
            // 注意：不要清理 returnToLevelSelection，它需要在 showInitialState 中使用
            return;
        }

        // 使用sessionStorage来检测页面是否是首次加载
        const isFirstLoad = !sessionStorage.getItem('pageLoaded');
        console.log('isFirstLoad:', isFirstLoad);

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

    // 播报脚本
    getBroadcastScript() {
        return [
            {
                id: 1,
                text: "欢迎玩家来到波形编程师·数字信号闯关营！你已成功入职中国智能科技实验室，解锁身份——计算机数字信号工程师！",
                action: "welcome",
                effect: "identity",
                duration: 8000
            },
            {
                id: 2,
                text: "接下来，请你攻克以下三大核心任务!完成全部挑战，即可解锁\"首席信号工程师\"专属勋章，成为守护国产科技的技术先锋！准备好，闯关开始！",
                action: "tasks",
                effect: "tasks",
                duration: 10000
            }
        ];
    }

    // 设置事件监听器
    setupEventListeners() {
        document.getElementById('voiceBtn').addEventListener('click', () => {
            this.toggleVoice();
        });

        document.getElementById('nextBtn').addEventListener('click', () => {
            this.nextStep();
        });

        document.getElementById('skipBtn').addEventListener('click', () => {
            this.skipBroadcast();
        });

        // 勋章播报按钮事件
        const speakMedalBtn = document.getElementById('speakMedalBtn');
        if (speakMedalBtn) {
            speakMedalBtn.addEventListener('click', () => {
                this.speakCongratulations();
            });
        }

    }

    // 创建音频上下文
    createAudioContext() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            console.log('Audio context created, state:', this.audioContext.state);
        } catch (e) {
            console.log('Web Audio API not supported');
        }
    }

    // 切换语音
    toggleVoice() {
        this.voiceEnabled = !this.voiceEnabled;
        const voiceBtn = document.getElementById('voiceBtn');
        const voiceIcon = voiceBtn.querySelector('.voice-icon');
        const voiceText = voiceBtn.querySelector('.voice-text');

        if (this.voiceEnabled) {
            voiceIcon.textContent = '🔊';
            voiceText.textContent = '开启语音';
        } else {
            voiceIcon.textContent = '🔇';
            voiceText.textContent = '关闭语音';
        }
    }

    // 播放开场音效
    playOpeningSound() {
        console.log('Attempting to play opening sound...');
        if (!this.audioContext) {
            console.log('No audio context available');
            return;
        }

        console.log('Audio context state:', this.audioContext.state);

        // 轻快的电子音 + 数据流穿梭声
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        const filter = this.audioContext.createBiquadFilter();

        // 设置电子音
        oscillator.frequency.setValueAtTime(523.25, this.audioContext.currentTime); // C5
        oscillator.frequency.setValueAtTime(659.25, this.audioContext.currentTime + 0.1); // E5
        oscillator.frequency.setValueAtTime(783.99, this.audioContext.currentTime + 0.2); // G5

        // 设置滤波器创造数据流效果
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1000, this.audioContext.currentTime);
        filter.frequency.exponentialRampToValueAtTime(200, this.audioContext.currentTime + 2);

        // 设置音量渐弱
        gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 2);

        // 连接节点
        oscillator.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        // 播放音效
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 2);

        console.log('Opening sound started');
    }

    // 开始播报
    startBroadcast() {
        this.isPlaying = true;
        this.currentStep = 0;
        this.playCurrentStep();
    }

    // 下一句
    nextStep() {
        if (this.currentStep < this.script.length - 1) {
            this.currentStep++;
            this.updateProgress();
            this.playCurrentStep();
        } else {
            this.finishBroadcast();
        }
    }

    // 播放当前步骤
    async playCurrentStep() {
        const step = this.script[this.currentStep];

        // 显示文字（前两句同时显示，其他句子语音播放完后显示）
        if (this.currentStep <= 1) {
            // 第一句和第二句：文字和语音同时显示
            this.updateSpeechBubble(step.text);
            this.performAction(step.action);
            this.applyEffect(step.effect);

            if (this.voiceEnabled) {
                await this.speakText(step.text);
            }
        } else {
            // 其他句子：先执行动作和特效，再播放语音，最后显示文字
            this.performAction(step.action);
            this.applyEffect(step.effect);

            if (this.voiceEnabled) {
                await this.speakText(step.text);
            }

            // 语音播放完成后显示文字
            this.updateSpeechBubble(step.text);
        }

        // 等待停顿时间，然后自动播放下一句或显示关卡选择
        if (this.currentStep < this.script.length - 1) {
            setTimeout(() => {
                if (this.isPlaying) {
                    this.nextStep();
                }
            }, 800); // 句子间停顿时间：0.8秒
        } else {
            // 最后一句播报完成后，显示关卡选择界面
            setTimeout(() => {
                this.showLevelSelection();
            }, 500); // 最后播报后到关卡选择：0.5秒
        }
    }

    // 更新播报气泡
    updateSpeechBubble(text) {
        const speechText = document.getElementById('speechText');
        speechText.style.animation = 'none';
        setTimeout(() => {
            speechText.textContent = text;
            speechText.style.animation = 'textFadeIn 0.5s ease-out';
        }, 10);
    }

    // 执行动作
    performAction(action) {
        switch(action) {
            case 'welcome':
                this.showWelcome();
                break;
            case 'tasks':
                this.showTasks();
                break;
            case 'reward':
                this.showReward();
                break;
            case 'level1':
                this.showLevel1();
                break;
            case 'level2':
                this.showLevel2();
                break;
            case 'level3':
                this.showLevel3();
                break;
            case 'knowledge1':
            case 'knowledge2':
                this.showKnowledge();
                break;
            case 'final':
                this.showFinal();
                break;
        }
    }

    // 应用特效
    applyEffect(effect) {
        switch(effect) {
            case 'identity':
                this.playIdentitySound();
                break;
            case 'tasks':
                this.highlightTasks();
                break;
            case 'badge':
                this.showBadgeEffect();
                break;
            case 'level1':
                this.playLevelSound('level1');
                break;
            case 'level2':
                this.playLevelSound('level2');
                break;
            case 'level3':
                this.playLevelSound('level3');
                break;
            case 'knowledge':
                this.playKnowledgeSound();
                break;
            case 'inspiration':
                this.playInspirationSound();
                break;
        }
    }

    // 显示欢迎
    showWelcome() {
        // 标题动画
        document.querySelector('.main-title').style.animation = 'titleGlow 2s ease-in-out infinite alternate';
    }

    // 显示任务 (这个方法现在由playCurrentStep的最后一句触发)
    showTasks() {
        const tasksPreview = document.getElementById('tasksPreview');
        tasksPreview.style.opacity = '1';
        // 不在这里显示关卡选择，改由playCurrentStep控制
    }

    // 显示关卡选择界面
    showLevelSelection() {
        console.log('显示关卡选择界面');

        // 隐藏播报气泡，显示关卡选择
        const speechBubble = document.getElementById('speechBubble');
        speechBubble.style.display = 'none';

        const taskCards = document.querySelectorAll('.task-card');
        taskCards.forEach((card, index) => {
            const level = card.getAttribute('data-level');

            // 检查关卡完成状态
            const isCompleted = this.checkLevelCompleted(level);
            console.log(`关卡 ${level} 完成状态:`, isCompleted);

            if (isCompleted) {
                // 添加完成标记
                card.classList.add('completed');
                const completedIcon = document.createElement('div');
                completedIcon.className = 'completed-icon';
                card.appendChild(completedIcon);

                // 已完成的关卡不添加点击事件
                return;
            } else {
                card.classList.add('selectable');
                card.style.cursor = 'pointer';
            }

            // 添加关卡详情显示
            card.addEventListener('mouseenter', () => {
                const levelDetails = card.querySelector('.level-details');
                if (levelDetails) {
                    levelDetails.style.display = 'block';
                }
            });

            card.addEventListener('mouseleave', () => {
                const levelDetails = card.querySelector('.level-details');
                if (levelDetails) {
                    levelDetails.style.display = 'none';
                }
            });

            // 添加点击事件
            card.addEventListener('click', () => {
                this.selectLevel(level);
            });
        });

        // 显示任务面板
        const tasksPreview = document.getElementById('tasksPreview');
        tasksPreview.style.opacity = '1';

        // 显示提示文字
        const controlSection = document.querySelector('.control-section');
        if (controlSection) {
            const hintDiv = document.createElement('div');
            hintDiv.className = 'level-selection-hint';
            hintDiv.innerHTML = '<p>请选择要挑战的关卡</p><p>鼠标悬停可查看详细挑战内容</p>';
            controlSection.insertBefore(hintDiv, controlSection.firstChild);
        }
    }

    // 选择关卡
    async selectLevel(level) {
        console.log('选择关卡:', level);

        // 停止所有音效和语音
        this.stopAllAudio();

        // 保存选择的关卡
        localStorage.setItem('selectedLevel', level);

        // 标记需要在详情页面播放语音
        localStorage.setItem('playIntroVoice', 'true');

        // 显示关卡介绍文字（不播放语音）
        this.showLevelIntroText(level);

        // 设置标志表示这是正常的页面导航，不是刷新
        sessionStorage.setItem('normalNavigation', 'true');

        // 同时设置一个localStorage标志作为备份
        localStorage.setItem('normalNavigationBackup', 'true');

        // 跳转到游戏页面
        setTimeout(() => {
            window.location.href = 'game.html';
        }, 200);
    }

    // 显示关卡介绍文字（不播放语音）
    showLevelIntroText(level) {
        let introText = '';

        switch(level) {
            case '1':
                introText = '关卡1：音频编程部·音量与降噪调试。任务背景紧急播报！开发手机音乐APP时，音频原始波形突发故障——音量微弱、杂音泛滥，用户体验直线下降！你的任务是调整正弦波形参数，精准优化信号！';
                break;
            case '2':
                introText = '关卡2：游戏引擎部·物理振动模拟 国产硬核手游《机甲先锋》研发遇阻！机甲跳跃落地时，振动波形完全不符合真实物理效果——不是落地太轻像棉花，就是太重直接"砸穿"地面！你的任务，是调整波形疏密和强度，让机甲动作丝滑又真实！';
                break;
            case '3':
                introText = '终极关卡3：卫星通信部·信号传输优化。紧急任务！北斗卫星向地面传输定位数据时，信号波形突发畸变，定位精度严重下降！你的任务，是调整核心参数，修复畸变波形，保障北斗导航精准无误！';
                break;
        }

        // 显示关卡介绍文字
        const speechText = document.getElementById('speechText');
        speechText.textContent = introText;
    }

    // 检查关卡完成状态
    checkLevelCompleted(level) {
        switch(level) {
            case '1':
                // 音频编程部：需要完成两个任务
                return localStorage.getItem('level1Task1Completed') === 'true' &&
                       localStorage.getItem('level1Task2Completed') === 'true';
            case '2':
                // 游戏引擎部：需要完成两个任务
                return localStorage.getItem('level2Task1Completed') === 'true' &&
                       localStorage.getItem('level2Task2Completed') === 'true';
            case '3':
                // 卫星通信部：需要完成一个任务
                return localStorage.getItem('level3Task1Completed') === 'true';
            default:
                return false;
        }
    }

    // 显示关卡介绍（包含语音播放，用于详情页面）
    async showLevelIntro(level) {
        let introText = '';
        let knowledgeText = '';

        switch(level) {
            case '1':
                introText = '关卡1：音频编程部·音量与降噪调试。任务背景紧急播报！开发手机音乐APP时，音频原始波形突发故障——音量微弱、杂音泛滥，用户体验直线下降！你的任务是调整正弦波形参数，精准优化信号！';
                knowledgeText = '计算机专业链接：振幅A对应音频采样的振幅值，A越大，音量越洪亮；垂直平移b是噪声阈值，调高b，就能一键过滤掉低于阈值的杂音！这，就是你们未来编写音频处理代码的核心原理，记牢啦';
                break;
            case '2':
                introText = '关卡2：游戏引擎部·物理振动模拟 国产硬核手游《机甲先锋》研发遇阻！机甲跳跃落地时，振动波形完全不符合真实物理效果——不是落地太轻像棉花，就是太重直接"砸穿"地面！你的任务，是调整波形疏密和强度，让机甲动作丝滑又真实！';
                knowledgeText = '计算机专业链接：划重点！角频率ω对应振动频率，ω越大，机甲振动越频繁；振幅A对应振动强度，A调对，落地冲击力才够真实！游戏物理引擎的底层逻辑，就是用正弦函数代码，模拟万物碰撞、振动的规律，酷不酷！';
                break;
            case '3':
                introText = '终极关卡3：卫星通信部·信号传输优化。紧急任务！北斗卫星向地面传输定位数据时，信号波形突发畸变，定位精度严重下降！你的任务，是调整核心参数，修复畸变波形，保障北斗导航精准无误！';
                knowledgeText = '同学们，北斗卫星的通信信号，不是单一的波形，而是无数个正弦波叠加而成的复合波形！你们今天在屏幕上拖动的每一个参数滑块，都是未来保障卫星通信稳定的关键！记住——学好正弦函数，就是掌握国产科技软件的核心密码；练好数字信号本领，就是为科技强国筑牢根基！';
                break;
        }

        // 显示关卡介绍
        const speechText = document.getElementById('speechText');
        speechText.textContent = introText;

        if (this.voiceEnabled) {
            await this.speakText(introText);

            // 关卡2和关卡3不播报专业知识点，其他关卡正常播报
            if (level !== '2' && level !== '3') {
                await new Promise(resolve => setTimeout(resolve, 1000)); // 停顿1秒

                // 显示专业知识
                speechText.textContent = knowledgeText;
                await this.speakText(knowledgeText);
            }
        }

        // 进入关卡
        setTimeout(() => {
            this.enterLevel(level);
        }, 2000);
    }

    // 进入关卡
    enterLevel(level) {
        // 停止所有音效
        this.stopAllAudio();

        // 保存选择的关卡到localStorage
        localStorage.setItem('selectedLevel', level);

        // 跳转到游戏页面
        window.location.href = 'game.html';
    }

    // 高亮任务
    highlightTasks() {
        const taskCards = document.querySelectorAll('.task-card');
        taskCards.forEach((card, index) => {
            setTimeout(() => {
                card.classList.add('highlight');
                setTimeout(() => {
                    card.classList.remove('highlight');
                }, 1000);
            }, index * 800);
        });
    }

    // 显示奖励
    showReward() {
        const rewardPreview = document.getElementById('rewardPreview');
        rewardPreview.style.opacity = '1';
    }

    // 显示关卡1
    showLevel1() {
        document.getElementById('taskCard1').classList.add('highlight');
    }

    // 显示关卡2
    showLevel2() {
        document.getElementById('taskCard2').classList.add('highlight');
    }

    // 显示关卡3
    showLevel3() {
        document.getElementById('taskCard3').classList.add('highlight');
    }

    // 显示知识点
    showKnowledge() {
        // 添加一些视觉提示
        const speechBubble = document.getElementById('speechBubble');
        speechBubble.style.boxShadow = '0 0 30px rgba(0, 212, 255, 0.5)';
        setTimeout(() => {
            speechBubble.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.2)';
        }, 2000);
    }

    // 显示最终内容
    showFinal() {
        // 背景变化
        document.body.style.background = 'linear-gradient(135deg, #ff6b6b 0%, #4ecdc4 100%)';
    }

    // 播放身份音效
    playIdentitySound() {
        this.playSimpleTone([523.25, 659.25], 0.5);
    }

    // 播放关卡切换音效
    playLevelSound(level) {
        switch(level) {
            case 'level1':
                // 清脆的"叮咚"声
                this.playSimpleTone([1046.50, 1318.51], 0.3);
                break;
            case 'level2':
                // 机甲启动嗡鸣
                this.playMechSound();
                break;
            case 'level3':
                // 卫星信号滴滴声
                this.playSatelliteSound();
                break;
        }
    }

    // 播放知识音效（短促的"滴"声）
    playKnowledgeSound() {
        this.playSimpleTone([2093.00], 0.2);
    }

    // 播放升华音效（悠扬旋律）
    playInspirationSound() {
        // 简化的国风旋律
        const notes = [523.25, 587.33, 659.25, 698.46, 783.99];
        notes.forEach((note, index) => {
            setTimeout(() => {
                this.playSimpleTone([note], 0.8);
            }, index * 300);
        });
    }

    // 播放机甲声效
    playMechSound() {
        if (!this.audioContext) return;

        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.frequency.setValueAtTime(150, this.audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(200, this.audioContext.currentTime + 1);

        gainNode.gain.setValueAtTime(0.4, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 1);

        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        oscillator.start();
        oscillator.stop(this.audioContext.currentTime + 1);
    }

    // 播放卫星声效
    playSatelliteSound() {
        this.playSimpleTone([800, 1000, 800, 1000], 0.2, 0.15);
    }

    // 播放简单音调
    playSimpleTone(frequencies, duration, interval = 0) {
        if (!this.audioContext) return;

        frequencies.forEach((freq, index) => {
            setTimeout(() => {
                const oscillator = this.audioContext.createOscillator();
                const gainNode = this.audioContext.createGain();

                oscillator.frequency.setValueAtTime(freq, this.audioContext.currentTime);
                gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);

                oscillator.connect(gainNode);
                gainNode.connect(this.audioContext.destination);

                oscillator.start();
                oscillator.stop(this.audioContext.currentTime + duration);
            }, index * (interval * 1000 || 0));
        });
    }

    // 语音播报
    speakText(text) {
        return new Promise((resolve) => {
            if (this.speechSynthesis) {
                this.speechSynthesis.cancel();

                const utterance = new SpeechSynthesisUtterance(text);
                utterance.lang = 'zh-CN';
                utterance.rate = 0.8; // 语速稍慢，确保清晰
                utterance.pitch = 1.1; // 温和音调
                utterance.volume = 0.8;

                // 监听语音播放结束事件
                utterance.onend = () => {
                    resolve();
                };

                // 监听语音播放错误事件
                utterance.onerror = () => {
                    resolve(); // 即使出错也继续
                };

                this.speechSynthesis.speak(utterance);
            } else {
                // 如果不支持语音合成，直接resolve
                resolve();
            }
        });
    }

    // 更新进度（播报进度，不影响任务进度条）
    updateProgress() {
        // 播报进度不使用进度条，只在控制台显示（可选）
        console.log(`播报进度: ${this.currentStep + 1}/${this.script.length}`);
    }

    // 跳过播报
    skipBroadcast() {
        this.isPlaying = false;
        // 停止所有音效
        this.stopAllAudio();
        this.finishBroadcast();
    }

    // 完成播报
    finishBroadcast() {
        this.isPlaying = false;
        // 播报完成后直接进入游戏
        setTimeout(() => {
            this.enterGame();
        }, 1000);
    }

    // 进入游戏
    enterGame() {
        // 停止所有音效和语音
        this.stopAllAudio();

        // 设置默认关卡（关卡1）
        localStorage.setItem('selectedLevel', '1');

        // 跳转到游戏页面
        window.location.href = 'game.html';
    }

    // 停止所有音效
    stopAllAudio() {
        // 停止语音播报
        if (this.speechSynthesis) {
            this.speechSynthesis.cancel();
        }

        // 停止Web Audio音效
        if (this.audioContext) {
            // 停止所有正在播放的音频
            try {
                this.audioContext.close();
            } catch (e) {
                console.log('Audio context already closed');
            }
        }

        // 停止自动播放
        this.isPlaying = false;

        console.log('所有音效已停止');
    }

    // 显示初始状态
    showInitialState() {
        console.log('=== 页面初始化 ===');

        // 检查sessionStorage中的normalNavigation标志
        const normalNavigation = sessionStorage.getItem('normalNavigation');
        console.log('normalNavigation标志:', normalNavigation);

        // 检查是否从游戏返回到关卡选择界面
        const returnToLevelSelection = localStorage.getItem('returnToLevelSelection');
        console.log('检查returnToLevelSelection标志:', returnToLevelSelection);
        if (returnToLevelSelection) {
            localStorage.removeItem('returnToLevelSelection');

            // 检查是否所有任务都已完成
            const level1Task1Completed = localStorage.getItem('level1Task1Completed') === 'true';
            const level1Task2Completed = localStorage.getItem('level1Task2Completed') === 'true';
            const level2Task1Completed = localStorage.getItem('level2Task1Completed') === 'true';
            const level2Task2Completed = localStorage.getItem('level2Task2Completed') === 'true';
            const level3Task1Completed = localStorage.getItem('level3Task1Completed') === 'true';

            console.log('检查任务完成状态:', {
                level1Task1: level1Task1Completed,
                level1Task2: level1Task2Completed,
                level2Task1: level2Task1Completed,
                level2Task2: level2Task2Completed,
                level3Task1: level3Task1Completed
            });

            if (level1Task1Completed && level1Task2Completed && level2Task1Completed && level2Task2Completed && level3Task1Completed) {
                // 所有任务都完成，直接显示庆祝
                console.log('所有任务都完成，显示庆祝');
                this.showCompletionCelebration();
                return;
            }

            // 计算已完成的任务数量用于进度显示
            let completedTasks = 0;
            if (level1Task1Completed) completedTasks++;
            if (level1Task2Completed) completedTasks++;
            if (level2Task1Completed) completedTasks++;
            if (level2Task2Completed) completedTasks++;
            if (level3Task1Completed) completedTasks++;

            console.log('从游戏返回，显示进度:', completedTasks + '/5');
            console.log('进度计算详情:');
            console.log('- level1Task1:', level1Task1Completed, localStorage.getItem('level1Task1Completed'));
            console.log('- level1Task2:', level1Task2Completed, localStorage.getItem('level1Task2Completed'));
            console.log('- level2Task1:', level2Task1Completed, localStorage.getItem('level2Task1Completed'));
            console.log('- level2Task2:', level2Task2Completed, localStorage.getItem('level2Task2Completed'));
            console.log('- level3Task1:', level3Task1Completed, localStorage.getItem('level3Task1Completed'));
            console.log('总进度:', completedTasks + '/5');

            const currentStepElement = document.getElementById('currentStep');
            const progressFill = document.getElementById('progressFill');

            console.log('设置currentStep元素:', currentStepElement);
            console.log('设置progressFill元素:', progressFill);

            if (currentStepElement) {
                currentStepElement.textContent = completedTasks;
                console.log('已设置currentStep为:', completedTasks);
            } else {
                console.error('找不到currentStep元素');
            }

            // 更新任务进度条宽度
            const progressPercentage = (completedTasks / 5) * 100;
            console.log('进度条宽度设置为:', progressPercentage + '%');

            if (progressFill) {
                progressFill.style.width = progressPercentage + '%';
                console.log('已设置progressFill宽度');
            } else {
                console.error('找不到progressFill元素');
            }

            // 显示关卡选择界面
            setTimeout(() => {
                this.showLevelSelection();
            }, 500);
            return;
        }

        // 检查是否游戏已完成（优先检查）
        const gameCompleted = localStorage.getItem('gameCompleted');
        console.log('检查gameCompleted标志:', gameCompleted);
        if (gameCompleted) {
            console.log('检测到游戏完成，显示庆祝界面');
            localStorage.removeItem('gameCompleted');
            this.showCompletionCelebration();
            return;
        }

        // 检查是否有任务已经完成
        const hasCompletedAnyTask =
            localStorage.getItem('level1Task1Completed') === 'true' ||
            localStorage.getItem('level1Task2Completed') === 'true' ||
            localStorage.getItem('level2Task1Completed') === 'true' ||
            localStorage.getItem('level2Task2Completed') === 'true' ||
            localStorage.getItem('level3Task1Completed') === 'true';

        if (hasCompletedAnyTask) {
            // 如果已经完成过任务，直接显示关卡选择界面
            console.log('检测到已完成任务，直接显示关卡选择界面');

            // 计算当前进度
            let completedTasks = 0;
            if (localStorage.getItem('level1Task1Completed') === 'true') completedTasks++;
            if (localStorage.getItem('level1Task2Completed') === 'true') completedTasks++;
            if (localStorage.getItem('level2Task1Completed') === 'true') completedTasks++;
            if (localStorage.getItem('level2Task2Completed') === 'true') completedTasks++;
            if (localStorage.getItem('level3Task1Completed') === 'true') completedTasks++;

            console.log('hasCompletedAnyTask分支进度计算:', completedTasks);
            console.log('hasCompletedAnyTask分支进度详情:', {
                level1Task1: localStorage.getItem('level1Task1Completed'),
                level1Task2: localStorage.getItem('level1Task2Completed'),
                level2Task1: localStorage.getItem('level2Task1Completed'),
                level2Task2: localStorage.getItem('level2Task2Completed'),
                level3Task1: localStorage.getItem('level3Task1Completed'),
                total: completedTasks
            });

            document.getElementById('currentStep').textContent = completedTasks;
            document.getElementById('progressFill').style.width = (completedTasks / 5) * 100 + '%';

            // 直接显示关卡选择界面
            setTimeout(() => {
                this.showLevelSelection();
            }, 500);
        } else {
            // 如果是首次访问，显示0/5并显示开始按钮
            console.log('首次访问，设置进度为0/5');
            document.getElementById('currentStep').textContent = '0';
            document.getElementById('progressFill').style.width = '0%';

            // 显示开始按钮，等待用户交互
            this.showStartButton();
        }
    }

    // 显示完成庆祝
    showCompletionCelebration() {
        // 先显示关卡选择界面（包含完成标记）
        this.showLevelSelection();

        // 显示所有元素
        document.getElementById('tasksPreview').style.opacity = '1';
        document.getElementById('rewardPreview').style.opacity = '1';

        // 设置进度为5/5，进度条为100%
        document.getElementById('currentStep').textContent = '5';
        document.getElementById('progressFill').style.width = '100%';

        // 放大显示勋章
        const rewardIcon = document.querySelector('.reward-icon');
        const rewardText = document.querySelector('.reward-text h4');

        rewardIcon.style.transform = 'scale(1.5)';
        rewardIcon.style.animation = 'celebrationGlow 2s ease-in-out infinite';
        rewardText.textContent = '🎉 恭喜获得首席信号工程师勋章！';

        // 更新界面文字
        const speechText = document.getElementById('speechText');
        speechText.innerHTML = '🎊 恭喜你完成了所有挑战！<br><br>你已经成为真正的"首席信号工程师"！<br>这个勋章将永远铭记你的技术成就！';

        // 播放庆祝音效
        this.playCelebrationSound();

        // 添加庆祝粒子效果
        this.createCelebrationParticles();

        // 显示播报勋章按钮
        const speakMedalBtn = document.getElementById('speakMedalBtn');
        if (speakMedalBtn) {
            speakMedalBtn.style.display = 'block';
        }

        // 语音播报获得勋章
        this.speakCongratulations();
    }

    // 播放庆祝音效
    playCelebrationSound() {
        if (this.audioContext) {
            // 播放悠扬的国风旋律
            const melody = [523.25, 587.33, 659.25, 698.46, 783.99, 880.00, 987.77, 1046.50];
            melody.forEach((note, index) => {
                setTimeout(() => {
                    this.playSimpleTone(note, 0.6);
                }, index * 250);
            });
        }
    }

    // 创建庆祝粒子
    createCelebrationParticles() {
        const container = document.body;
        for (let i = 0; i < 50; i++) {
            setTimeout(() => {
                const particle = document.createElement('div');
                particle.className = 'celebration-particle';
                particle.style.cssText = `
                    position: fixed;
                    top: 50%;
                    left: 50%;
                    width: 8px;
                    height: 8px;
                    background: ${['#ff6b6b', '#4ecdc4', '#45b7d1', '#f9ca24', '#f0932b'][Math.floor(Math.random() * 5)]};
                    border-radius: 50%;
                    pointer-events: none;
                    z-index: 1000;
                    animation: celebrationParticle 3s ease-out forwards;
                `;

                // 随机方向
                const angle = (Math.random() * 360) * Math.PI / 180;
                const distance = 200 + Math.random() * 300;
                particle.style.setProperty('--tx', Math.cos(angle) * distance + 'px');
                particle.style.setProperty('--ty', Math.sin(angle) * distance + 'px');

                container.appendChild(particle);

                setTimeout(() => particle.remove(), 3000);
            }, i * 50);
        }
    }

    // 显示开始按钮
    showStartButton() {
        const speechBubble = document.getElementById('speechBubble');
        const speechText = document.getElementById('speechText');

        // 修改文本为欢迎信息和开始按钮
        speechText.innerHTML = `
            欢迎来到波形编程师·数字信号闯关营！<br><br>
            <button id="startBtn" class="start-button">🎵 点击开始体验</button>
        `;

        // 添加开始按钮事件
        setTimeout(() => {
            const startBtn = document.getElementById('startBtn');
            if (startBtn) {
                startBtn.addEventListener('click', () => {
                    this.startExperience();
                });
            }
        }, 100);
    }

    // 开始体验（用户点击后）
    startExperience() {
        // 激活音频上下文（解决浏览器自动播放限制）
        if (this.audioContext && this.audioContext.state === 'suspended') {
            this.audioContext.resume().then(() => {
                console.log('Audio context resumed');
            }).catch((err) => {
                console.log('Failed to resume audio context:', err);
            });
        }

        // 播放开场音效
        this.playOpeningSound();

        // 隐藏开始按钮，显示正常播报
        const speechText = document.getElementById('speechText');
        speechText.textContent = '欢迎来到波形编程师·数字信号闯关营！';

        // 延迟开始播报
        setTimeout(() => {
            this.startBroadcast();
        }, 1000);
    }

    // 显示勋章特效
    showBadgeEffect() {
        const rewardIcon = document.querySelector('.reward-icon');
        rewardIcon.style.animation = 'rewardGlow 2s ease-in-out infinite alternate';
    }

    // 播报获得勋章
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
            console.log('开始播报获得勋章');
        };

        utterance.onend = () => {
            console.log('勋章播报完成');
        };

        utterance.onerror = (event) => {
            console.error('勋章语音播报出错:', event);
        };

        // 延迟1秒播报，让视觉效果先展示
        setTimeout(() => {
            this.speechSynthesis.speak(utterance);
        }, 1000);
    }
}

// 初始化播报系统
document.addEventListener('DOMContentLoaded', () => {
    new BroadcastSystem();
});

// 页面卸载时清除sessionStorage标记，确保下次重新打开时会被认为是首次加载
window.addEventListener('beforeunload', () => {
    sessionStorage.removeItem('pageLoaded');
    sessionStorage.removeItem('normalNavigation');
    localStorage.removeItem('normalNavigationBackup');
});