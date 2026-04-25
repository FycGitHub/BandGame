// 数字人播报系统
class DigitalHumanBroadcast {
    constructor() {
        this.currentStep = 0;
        this.isPlaying = false;
        this.voiceEnabled = true;
        this.speechSynthesis = window.speechSynthesis;
        this.script = this.getBroadcastScript();

        this.init();
    }

    init() {
        this.setupEventListeners();
        this.createParticles();
        this.showInitialState();
    }

    // 播报脚本
    getBroadcastScript() {
        return [
            {
                id: 1,
                text: "欢迎玩家来到波形编程师·数字信号闯关营！",
                action: "wave",
                effect: "welcome",
                duration: 3000
            },
            {
                id: 2,
                text: "你已成功入职中国智能科技实验室，解锁身份——计算机数字信号工程师！",
                action: "point",
                effect: "identity",
                duration: 4000
            },
            {
                id: 3,
                text: "接下来，请你攻克三大核心任务：调试音频信号波形、优化游戏物理引擎振动波形、修复北斗卫星通信波形！",
                action: "enumerate",
                effect: "tasks",
                duration: 5000
            },
            {
                id: 4,
                text: "完成全部挑战，即可解锁\"首席信号工程师\"专属勋章，成为守护国产科技的技术先锋！准备好，闯关开始！",
                action: "cheer",
                effect: "badge",
                duration: 4000
            },
            {
                id: 5,
                text: "关卡1：音频编程部·音量与降噪调试！手机音乐APP音频故障，音量微弱、杂音泛滥，快调整参数优化信号！",
                action: "audio",
                effect: "level1",
                duration: 4500
            },
            {
                id: 6,
                text: "敲黑板！振幅A对应音频采样振幅值，决定音量大小；垂直平移b是噪声阈值，过滤杂音全靠它！这就是你们未来写音频代码的核心原理！",
                action: "explain",
                effect: "knowledge",
                duration: 5000
            },
            {
                id: 7,
                text: "关卡2：游戏引擎部·物理振动模拟！国产手游《机甲先锋》机甲落地失真，快调整ω和A，让机甲动作丝滑真实！",
                action: "game",
                effect: "level2",
                duration: 4500
            },
            {
                id: 8,
                text: "关卡3：卫星通信部·信号传输优化！北斗卫星信号畸变，定位精度下降，你的任务是修复波形！",
                action: "satellite",
                effect: "level3",
                duration: 4000
            },
            {
                id: 9,
                text: "记住！北斗信号是无数正弦波叠加而成！你们今天调的每一个参数，都是国产科技的核心密码！学好数学，筑牢科技强国根基！",
                action: "inspire",
                effect: "final",
                duration: 5000
            }
        ];
    }

    // 设置事件监听器
    setupEventListeners() {
        document.getElementById('voiceToggle').addEventListener('click', () => {
            this.toggleVoice();
        });

        document.getElementById('nextStepBtn').addEventListener('click', () => {
            this.nextStep();
        });

        document.getElementById('enterButton').addEventListener('click', () => {
            this.enterGame();
        });
    }

    // 切换语音
    toggleVoice() {
        this.voiceEnabled = !this.voiceEnabled;
        const voiceToggle = document.getElementById('voiceToggle');
        const voiceIcon = voiceToggle.querySelector('.voice-icon');
        const voiceText = voiceToggle.querySelector('.voice-text');

        if (this.voiceEnabled) {
            voiceIcon.textContent = '🔊';
            voiceText.textContent = '开启语音';
        } else {
            voiceIcon.textContent = '🔇';
            voiceText.textContent = '关闭语音';
        }
    }

    // 下一句
    nextStep() {
        if (this.currentStep < this.script.length - 1) {
            this.currentStep++;
            this.playCurrentStep();
        } else {
            this.finishBroadcast();
        }
    }

    // 开始播报
    startBroadcast() {
        this.isPlaying = true;
        this.currentStep = 0;
        this.playCurrentStep();
    }

    // 播放当前步骤
    playCurrentStep() {
        const step = this.script[this.currentStep];
        this.updateProgressDots();
        this.performAction(step.action);
        this.applyEffect(step.effect);

        if (this.voiceEnabled) {
            this.speakText(step.text);
        }

        // 自动播放下一句（如果不是最后几句）
        if (this.currentStep < this.script.length - 1) {
            setTimeout(() => {
                if (this.isPlaying) {
                    this.nextStep();
                }
            }, step.duration);
        }
    }

    // 执行动作
    performAction(action) {
        this.resetArms();

        switch(action) {
            case 'wave':
                this.waveAction();
                break;
            case 'point':
                this.pointAction();
                break;
            case 'enumerate':
                this.enumerateAction();
                break;
            case 'cheer':
                this.cheerAction();
                break;
            case 'audio':
                this.audioAction();
                break;
            case 'explain':
                this.explainAction();
                break;
            case 'game':
                this.gameAction();
                break;
            case 'satellite':
                this.satelliteAction();
                break;
            case 'inspire':
                this.inspireAction();
                break;
        }
    }

    // 挥手动作
    waveAction() {
        const rightArm = document.getElementById('rightArm');
        rightArm.style.transform = 'rotate(-20deg)';

        // 眼镜特效
        document.getElementById('codeStream').style.opacity = '1';
        setTimeout(() => {
            document.getElementById('codeStream').style.opacity = '0';
        }, 2000);
    }

    // 指向动作
    pointAction() {
        const rightArm = document.getElementById('rightArm');
        rightArm.style.transform = 'rotate(-45deg) translateX(20px)';

        // 高亮任务面板
        document.querySelector('.info-area').classList.add('highlight');
        setTimeout(() => {
            document.querySelector('.info-area').classList.remove('highlight');
        }, 2000);
    }

    // 列举动作
    enumerateAction() {
        const rightArm = document.getElementById('rightArm');
        rightArm.style.transform = 'rotate(-30deg)';

        // 依次高亮任务项
        const tasks = document.querySelectorAll('.task-item');
        tasks.forEach((task, index) => {
            setTimeout(() => {
                task.classList.add('highlight');
                setTimeout(() => {
                    task.classList.remove('highlight');
                }, 800);
            }, index * 1000);
        });
    }

    // 加油动作
    cheerAction() {
        const leftArm = document.getElementById('leftArm');
        const rightArm = document.getElementById('rightArm');
        leftArm.style.transform = 'rotate(45deg)';
        rightArm.style.transform = 'rotate(-45deg)';

        // 激活进入按钮
        setTimeout(() => {
            this.enableEnterButton();
        }, 1500);
    }

    // 音频动作
    audioAction() {
        const rightArm = document.getElementById('rightArm');
        rightArm.style.transform = 'rotate(-30deg)';

        // 高亮第一个任务
        document.getElementById('task1').classList.add('highlight');
        setTimeout(() => {
            document.getElementById('task1').classList.remove('highlight');
        }, 2000);
    }

    // 解释动作
    explainAction() {
        const leftArm = document.getElementById('leftArm');
        const rightArm = document.getElementById('rightArm');
        leftArm.style.transform = 'rotate(20deg)';
        rightArm.style.transform = 'rotate(-20deg)';
    }

    // 游戏动作
    gameAction() {
        const rightArm = document.getElementById('rightArm');
        rightArm.style.transform = 'rotate(-40deg)';

        // 身后浮现机甲虚影
        this.showMechShadow();
    }

    // 卫星动作
    satelliteAction() {
        const leftArm = document.getElementById('leftArm');
        const rightArm = document.getElementById('rightArm');
        leftArm.style.transform = 'rotate(60deg)';
        rightArm.style.transform = 'rotate(-60deg)';

        // 身后浮现卫星虚影
        this.showSatelliteShadow();
    }

    // 激励动作
    inspireAction() {
        const leftArm = document.getElementById('leftArm');
        const rightArm = document.getElementById('rightArm');
        leftArm.style.transform = 'rotate(30deg)';
        rightArm.style.transform = 'rotate(-30deg)';
    }

    // 重置手臂位置
    resetArms() {
        const leftArm = document.getElementById('leftArm');
        const rightArm = document.getElementById('rightArm');
        leftArm.style.transform = 'rotate(0deg)';
        rightArm.style.transform = 'rotate(0deg)';
    }

    // 应用特效
    applyEffect(effect) {
        switch(effect) {
            case 'welcome':
                this.showWelcomeEffect();
                break;
            case 'identity':
                this.showIdentityEffect();
                break;
            case 'tasks':
                this.showTasksEffect();
                break;
            case 'badge':
                this.showBadgeEffect();
                break;
            case 'level1':
                this.showLevel1Effect();
                break;
            case 'level2':
                this.showLevel2Effect();
                break;
            case 'level3':
                this.showLevel3Effect();
                break;
            case 'knowledge':
                this.showKnowledgeEffect();
                break;
            case 'final':
                this.showFinalEffect();
                break;
        }
    }

    // 欢迎特效
    showWelcomeEffect() {
        const soundWaves = document.getElementById('soundWaves');
        soundWaves.style.opacity = '1';
        setTimeout(() => {
            soundWaves.style.opacity = '0';
        }, 2000);
    }

    // 身份特效
    showIdentityEffect() {
        const badgeIcon = document.getElementById('badgeIcon');
        badgeIcon.classList.add('glow-effect');
        setTimeout(() => {
            badgeIcon.classList.remove('glow-effect');
        }, 2000);
    }

    // 任务特效
    showTasksEffect() {
        const taskPanel = document.querySelector('.task-panel');
        taskPanel.classList.add('fade-in');
    }

    // 勋章特效
    showBadgeEffect() {
        const badgeIcon = document.getElementById('badgeIcon');
        badgeIcon.classList.add('unlocked');
    }

    // 关卡1特效
    showLevel1Effect() {
        // 音频波形背景
        const mainVisual = document.querySelector('.main-visual-area');
        mainVisual.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%), url("data:image/svg+xml,<svg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 100 20\'><path d=\'M0,10 Q25,5 50,10 T100,10\' stroke=\'%2300d4ff\' stroke-width=\'2\' fill=\'none\'/></svg>")';
    }

    // 关卡2特效
    showLevel2Effect() {
        this.showMechShadow();
    }

    // 关卡3特效
    showLevel3Effect() {
        this.showSatelliteShadow();
    }

    // 知识特效
    showKnowledgeEffect() {
        // 显示参数提示
        this.showParameterHints();
    }

    // 最终特效
    showFinalEffect() {
        const mainVisual = document.querySelector('.main-visual-area');
        mainVisual.style.background = 'linear-gradient(135deg, #ff6b6b 0%, #4ecdc4 100%)';
    }

    // 显示机甲虚影
    showMechShadow() {
        // 创建机甲虚影元素
        const shadow = document.createElement('div');
        shadow.className = 'mech-shadow';
        shadow.innerHTML = '🤖';
        document.querySelector('.lab-background').appendChild(shadow);

        setTimeout(() => {
            shadow.remove();
        }, 3000);
    }

    // 显示卫星虚影
    showSatelliteShadow() {
        // 创建卫星虚影元素
        const shadow = document.createElement('div');
        shadow.className = 'satellite-shadow';
        shadow.innerHTML = '🛰️';
        document.querySelector('.lab-background').appendChild(shadow);

        setTimeout(() => {
            shadow.remove();
        }, 3000);
    }

    // 显示参数提示
    showParameterHints() {
        const hints = [
            { param: 'A', desc: '音量' },
            { param: 'b', desc: '降噪阈值' }
        ];

        hints.forEach((hint, index) => {
            setTimeout(() => {
                this.showParameterHint(hint.param, hint.desc);
            }, index * 1000);
        });
    }

    // 显示单个参数提示
    showParameterHint(param, desc) {
        const hint = document.createElement('div');
        hint.className = 'param-hint';
        hint.innerHTML = `<strong>${param}</strong> = ${desc}`;
        hint.style.cssText = `
            position: absolute;
            top: 50%;
            left: 70%;
            background: rgba(0, 212, 255, 0.9);
            color: white;
            padding: 8px 12px;
            border-radius: 8px;
            font-size: 12px;
            animation: slideInLeft 0.5s ease-out;
            z-index: 100;
        `;
        document.body.appendChild(hint);

        setTimeout(() => {
            hint.remove();
        }, 2000);
    }

    // 更新进度点
    updateProgressDots() {
        const dots = document.querySelectorAll('.dot');
        dots.forEach((dot, index) => {
            if (index <= this.currentStep) {
                dot.classList.add('active');
            } else {
                dot.classList.remove('active');
            }
        });
    }

    // 激活进入按钮
    enableEnterButton() {
        const button = document.getElementById('enterButton');
        const buttonText = document.getElementById('buttonText');
        button.classList.add('enabled');
        button.disabled = false;
        buttonText.textContent = '点击进入关卡';
    }

    // 完成播报
    finishBroadcast() {
        this.isPlaying = false;
        this.enableEnterButton();
    }

    // 进入游戏
    enterGame() {
        // 跳转到主游戏页面
        window.location.href = 'game.html';
    }

    // 语音播报
    speakText(text) {
        if (this.speechSynthesis) {
            // 取消之前的语音
            this.speechSynthesis.cancel();

            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = 'zh-CN'; // 设置为中文
            utterance.rate = 0.8; // 语速
            utterance.pitch = 1; // 音调
            utterance.volume = 0.8; // 音量

            this.speechSynthesis.speak(utterance);
        }
    }

    // 创建粒子效果
    createParticles() {
        const container = document.getElementById('dataParticles');
        for (let i = 0; i < 20; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.left = Math.random() * 100 + '%';
            particle.style.top = Math.random() * 100 + '%';
            particle.style.animationDelay = Math.random() * 4 + 's';
            container.appendChild(particle);
        }
    }

    // 显示初始状态
    showInitialState() {
        // 添加一些初始动画
        setTimeout(() => {
            this.startBroadcast();
        }, 1000);
    }
}

// 初始化数字人播报系统
document.addEventListener('DOMContentLoaded', () => {
    new DigitalHumanBroadcast();
});