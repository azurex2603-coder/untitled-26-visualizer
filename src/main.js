import './style.css';
import { Terminal } from './terminal.js';
import { MatrixTree } from './script.js'; 
import { lyricsData } from './lyrics.js'; // lyrics.js 파일 필수

// 1. 인트로: 터미널 실행
const terminalPhase = () => {
    const onComplete = () => {
        const overlay = document.getElementById('terminal');
        if (overlay) {
            overlay.style.transition = 'opacity 0.5s';
            overlay.style.opacity = '0';
            setTimeout(() => {
                overlay.style.display = 'none'; 
                startScene(); 
            }, 500);
        }
    };

    if (document.getElementById('typewriter')) {
        const term = new Terminal('typewriter', 'logs', onComplete);
        term.start();
    } else {
        startScene();
    }
};

// 2. 본편 시작
const startScene = () => {
    const canvas = document.getElementById('tree-canvas');
    if (!canvas) {
        console.error("Canvas element not found!");
        return;
    }

    const engine = new MatrixTree(canvas);
    // index.html의 audio 태그 가져오기
    const audio = document.getElementById('bgm'); 
    
    if (audio) {
        engine.setAudio(audio);
        
        // 재생 시도 (Promise)
        audio.play().then(() => {
            console.log("Audio Started");
        }).catch(error => {
            console.warn("Autoplay blocked. Waiting for click.");
            // 클릭 유도용 텍스트 생성
            const clickMsg = document.createElement('div');
            clickMsg.innerText = ">> CLICK TO START <<";
            clickMsg.style.cssText = "position:absolute; top:50%; left:50%; transform:translate(-50%,-50%); color:#0f0; font-family:monospace; font-size:30px; z-index:9999; cursor:pointer; animation:blink 1s infinite;";
            document.body.appendChild(clickMsg);

            const clickHandler = () => {
                audio.play();
                clickMsg.remove();
                document.body.removeEventListener('click', clickHandler);
                document.body.removeEventListener('keydown', clickHandler);
            };
            document.body.addEventListener('click', clickHandler);
            document.body.addEventListener('keydown', clickHandler);
        });
    } else {
        console.error("Audio tag not found in index.html");
    }

    // [핵심] 가사 싱크 루프
    setInterval(() => {
        if (!audio || audio.paused) return;

        const t = audio.currentTime;
        const line = lyricsData.findLast(l => l.time <= t);
        
        if (line) {
            engine.updateText(line);
        }
    }, 30);
};

window.onload = terminalPhase;