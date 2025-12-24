export class Terminal {
  constructor(typewriterId, logsId, onComplete) {
    this.typewriterEl = document.getElementById(typewriterId);
    this.logsEl = document.getElementById(logsId);
    this.onComplete = onComplete;
    this.command = "npm install untitled_26"; // 쳐질 명령어
    this.typingSpeed = 40; 
    
    // 로딩 멘트들
    this.packages = [
      "extracting emotions... [OK]",
      "loading memories... [OK]",
      "connecting to Azure_Server... [OK]",
      "[WARN] logic-system overload...", 
      "bypassing firewall... [SUCCESS]",
      "initializing sound-driver... [READY]"
    ];
  }

  start() {
    // 1. 처음엔 아무것도 안 하고 엔터 대기
    this.typewriterEl.textContent = ""; 
    // this.logsEl.innerHTML = "<div class='log-info'>Press [ENTER] to install...</div>";
    
    // 엔터 키 리스너 등록
    const enterHandler = (e) => {
      if (e.key === "Enter") {
        document.removeEventListener("keydown", enterHandler);
        this.logsEl.innerHTML = ""; // 안내 문구 지우고 시작
        this.runSequence();
      }
    };
    document.addEventListener("keydown", enterHandler);
  }

  async runSequence() {
    // 2. 명령어 타자 치기
    await this.typeCommand();
    
    // 3. 로딩 로그 출력
    await this.runLoadingLogs();
    
    // 4. 아무 키나 누르면 시작 대기
    this.waitForAnyKey();
  }

  typeCommand() {
    return new Promise((resolve) => {
      let i = 0;
      const interval = setInterval(() => {
        this.typewriterEl.textContent += this.command[i];
        i++;
        if (i >= this.command.length) {
          clearInterval(interval);
          setTimeout(resolve, 300); // 다 치고 잠깐 대기
        }
      }, this.typingSpeed);
    });
  }

  runLoadingLogs() {
    return new Promise((resolve) => {
      let i = 0;
      this.logsEl.innerHTML = '<br>'; // 줄바꿈

      const addLog = () => {
        if (i >= this.packages.length) {
          setTimeout(resolve, 500); // 로딩 끝
          return;
        }

        const div = document.createElement("div");
        div.className = "log-line";
        div.textContent = `> ${this.packages[i]}`;
        
        // 색상 포인트
        if (this.packages[i].includes("WARN")) div.className += " log-warn";
        else div.className += " log-success";
        
        this.logsEl.appendChild(div);
        i++;
        setTimeout(addLog, Math.random() * 200 + 50); // 랜덤 속도
      };
      addLog();
    });
  }

  waitForAnyKey() {
    // 마지막 안내 문구
    const msg = document.createElement("div");
    msg.className = "log-info";
    msg.style.marginTop = "20px";
    msg.style.animation = "blink 1s infinite"; // 깜빡이게
    msg.textContent = "[ PRESS ANY KEY TO START ]";
    this.logsEl.appendChild(msg);

    // 아무 키 리스너
    const anyKeyHandler = () => {
      document.removeEventListener("keydown", anyKeyHandler);
      document.removeEventListener("click", anyKeyHandler); // 클릭해도 됨
      
      if (this.onComplete) this.onComplete(); // 음악 시작!
    };

    document.addEventListener("keydown", anyKeyHandler);
    document.addEventListener("click", anyKeyHandler);
  }
}