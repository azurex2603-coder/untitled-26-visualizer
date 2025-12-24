import { lyricsData } from './lyrics.js';

export class MatrixTree {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = this.canvas.getContext('2d');
        
        // 텍스트 픽셀 추출용 가상 캔버스 (필수)
        this.tmpCanvas = document.createElement('canvas');
        this.tmpCtx = this.tmpCanvas.getContext('2d');

        this.resize();
        window.addEventListener('resize', () => this.resize());

        // 파티클 관리 배열
        this.particles = [];
        this.bgParticles = []; 
        
        // 상태 변수
        this.currentText = "";
        this.currentEffect = "normal";
        this.frame = 0;
        this.shake = 0;
        this.zoom = 1.0;
        this.zoomTarget = 1.0;
        
        // 투사체 (trash_throw 등)
        this.projectile = { active: false, x: 0, y: 0, vx: 0, vy: 0, rot: 0, text: "" };
        
        // 셔터 위치 (화면 밖 위에서 시작)
        this.shutterY = -5000; 
        this.isShutterActive = false;
        
        // 기타 상태
        this.buttonY = 0;
        this.globalAlpha = 1.0; 

        this.animate();
    }

    setAudio(audio) {
        this.audio = audio;
    }

    resize() {
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.canvas.width = this.width;
        this.canvas.height = this.height;
        this.tmpCanvas.width = this.width;
        this.tmpCanvas.height = this.height;
        this.shutterY = -this.height; 
    }

    // ============================================================
    // 메인 업데이트 로직
    // ============================================================
    updateText(data) {
        const text = data.text;
        const effect = data.effect || 'normal';

        // [셔터 자동 해제 로직] 새로운 가사가 왔는데 셔터 연출이 아니면 즉시 문을 엽니다.
        if (!['shutter_hold', 'shutter_close_force', 'shutter_close_real'].includes(effect)) {
            this.isShutterActive = false;
            this.shutterY = -this.height * 2.5; 
        }

        if (this.currentText === text && this.currentEffect === effect) return;

        this.currentText = text;
        this.currentEffect = effect;
        this.frame = 0;
        this.zoomTarget = 1.0; 
        this.shake = 0;
        this.buttonY = 0; 
        this.globalAlpha = 1.0; 

        // 0. 초기화 및 클리어 효과
        if (effect === 'fade_out_finish') return;
        if (effect === 'clear_all') {
            this.particles = [];
            this.bgParticles = [];
            return;
        }

        // 1. 투사체/쓰레기통 효과
        if (effect === 'trash_throw') {
             this.projectile = {
                active: true, text: text,
                x: 100, y: 100, 
                vx: 20, vy: -5, rot: 0 
            };
            this.particles = [];
            return;
        } else {
            this.projectile.active = false;
        }

        // 2. 모핑/조립/변신 (기존 입자를 새 글자로 이동)
        if (['heavy_impact_slam', 'morph_violent', 'morph_fix', 'rewrite_fast', 'shatter_slam_appear', 'idea_shatter_fast', 'rewrite'].includes(effect)) {
            this.morphParticles(text, effect);
            return;
        }
        
        // 3. 겹치기 효과 (EAT IT / HIT IT) - 기존 입자를 지우지 않고 새 파티클을 '추가'
        if (['eat_it_overlay', 'eat_it_force_overlay', 'eat_it_appear'].includes(effect)) {
            this.appendParticles(text, effect);
            return;
        }
        

        // 4. 강제 시작 (Mbotyha)
        if (['shutter_close_force', 'shutter_hold', 'shutter_close_real'].includes(effect)) {
             this.isShutterActive = true;
             this.shutterY = -this.height; 
        }

        // 5. 배경 연출 (비, 칩)
        if (effect === 'matrix_rain_404') this.createRain('404');
        else if (effect === 'rain_save') this.createRain('save');
        else if (effect === 'rain_cancel') this.createRain('cancel');
        else if (!effect.includes('gamble') && !effect.includes('slot')) this.bgParticles = []; 

        // 6. 특수 텍스트 생성 (슬롯머신, 카오스 등)
        if (effect === 'slot_machine_fix' || effect === 'slot_machine_rolling' || effect === 'chaos_surround_symbols') {
            this.createParticles(text, effect);
            if (effect === 'chaos_surround_symbols') this.addChaosParticles();
            return;
        }

        // 7. 일반 텍스트 파티클 생성
        this.createParticles(text, effect);
    }

    // ============================================================
    // 파티클 생성 및 추가 로직
    // ============================================================
    
    createParticles(text, effect) {
        this.tmpCtx.clearRect(0, 0, this.width, this.height);
        
        let fontSize = 150;
        let fontName = 'Arial, sans-serif';

        if (effect === 'chaos_surround_symbols' || effect === 'chaos_messy') fontSize = 180;
        
        this.tmpCtx.font = `900 ${fontSize}px ${fontName}`;
        this.tmpCtx.textAlign = 'center'; 
        this.tmpCtx.textBaseline = 'middle';
        this.tmpCtx.fillStyle = 'white';
        
        // 텍스트는 항상 중앙에 그려서 픽셀 정보를 정확히 따냄
        const drawY = this.height / 2;
        this.tmpCtx.fillText(text, this.width / 2, drawY);
        const img = this.tmpCtx.getImageData(0, 0, this.width, this.height).data;
        
        const newParticles = [];
        const gap = 4;
        
        for (let y = 0; y < this.height; y += gap) {
            for (let x = 0; x < this.width; x += gap) {
                if (img[(y * this.width + x) * 4 + 3] > 128) {
                    
                    let startX = x;
                    let startY = y;

                    // [위치 오프셋 처리]
                    // 쓰레기통: 화면 위에서 떨어지기 시작
                    if (effect === 'trash_drop_vertical' || effect === 'trash_drop_heavy') {
                        startY = y - this.height;
                    }
                    // 바닥에 깔리는 글자들
                    else if (['trash_crash_land', 'trash_bounce_dunk', 'throwDown', 'bounce_dunk', 'bounce_appear'].includes(effect)) {
                        startY = y + (this.height / 2 - 150);
                    }

                    newParticles.push({
                        x: startX, y: startY, 
                        ox: x, oy: y, 
                        vx: 0, vy: 0,
                        col: this.getColor(effect),
                       char: effect === 'hit_it_explode'
                            ? text[0]   // 일단 H로 고정 (테스트용)
                            : (
                                effect.includes('eat_it')
                                    ? text[Math.floor(Math.random() * text.length)]
                                    : this.getChar(effect)
                            ),


                        life: 1.0,
                        tag: 'text'
                    });
                }
            }
        }
        this.particles = newParticles;

        // 충격(Shake) 세기 조절
        if (['brain_explode_real', 'wall_crash_ready', 'anger_glitch_destroy', 'heavy_impact_slam', 'trash_crash_land', 'brain_explode', 'shatter_slam_appear'].includes(effect)) {
            this.shake = 60; 
        }
    }

    /**
     * appendParticles: EAT IT 연출을 위해 기존 입자들 위에 새 입자를 추가합니다.
     */
    appendParticles(text, effect) {
        this.tmpCtx.clearRect(0, 0, this.width, this.height);
        this.tmpCtx.font = '900 180px Arial, sans-serif';
        this.tmpCtx.textAlign = 'center'; 
        this.tmpCtx.textBaseline = 'middle';
        this.tmpCtx.fillText(text, this.width / 2, this.height / 2);
        const img = this.tmpCtx.getImageData(0, 0, this.width, this.height).data;

        const gap = 4;
        for (let y = 0; y < this.height; y += gap) {
            for (let x = 0; x < this.width; x += gap) {
                if (img[(y * this.width + x) * 4 + 3] > 128) {
                    this.particles.push({
                        // 폭발 등장 연출을 위해 랜덤 지점에서 시작하여 제자리(ox, oy)로 비행
                        x: this.width/2 + (Math.random()-0.5)*700, 
                        y: this.height/2 + (Math.random()-0.5)*700,
                        ox: x, oy: y,
                        vx: (Math.random() - 0.5) * 65, 
                        vy: (Math.random() - 0.5) * 65,
                        col: '#ffff00', 
                        char: text[Math.floor(Math.random() * text.length)],
                        born: 0, life: 1.0,
                        tag: 'added'
                    });
                }
            }
        }
        this.shake = 45;
    }
    
    addChaosParticles() {
        for (let i = 0; i < 300; i++) {
             this.particles.push({
                 x: Math.random() * this.width,
                 y: Math.random() * this.height,
                 ox: 0, oy: 0, vx: 0, vy: 0,
                 col: Math.random() > 0.5 ? '#fff' : '#888', 
                 char: '#', born: 0, life: 1.0,
                 tag: 'chaos'
             });
        }
    }

    morphParticles(text, effect) {
        this.tmpCtx.clearRect(0, 0, this.width, this.height);
        this.tmpCtx.font = '900 150px Arial, sans-serif';
        this.tmpCtx.textAlign = 'center'; 
        this.tmpCtx.textBaseline = 'middle';
        this.tmpCtx.fillText(text, this.width / 2, this.height / 2);
        const img = this.tmpCtx.getImageData(0, 0, this.width, this.height).data;
        
        const targets = [];
        const gap = 4;
        for (let y = 0; y < this.height; y += gap) {
            for (let x = 0; x < this.width; x += gap) {
                if (img[(y * this.width + x) * 4 + 3] > 128) targets.push({ x, y });
            }
        }

        while (this.particles.length < targets.length) {
            this.particles.push({ 
                x: this.width / 2, y: this.height / 2, ox: 0, oy: 0, vx: 0, vy: 0, col: '#fff', char: '1', born: 0, life: 1 
            });
        }
        
        for (let i = 0; i < this.particles.length; i++) {
            const p = this.particles[i];
            if (i < targets.length) {
                p.ox = targets[i].x; 
                p.oy = targets[i].y;
                p.life = 1;
                
                if (effect === 'heavy_impact_slam' || effect === 'idea_shatter_fast') { 
                     p.x = Math.random() * this.width; 
                     p.y = Math.random() * this.height; 
                     p.col = '#ff0000';
                }
                else if (effect === 'shatter_slam_appear') { 
                    const angle = Math.random() * Math.PI * 2;
                    const r = 1500;
                    p.x = targets[i].x + Math.cos(angle) * r;
                    p.y = targets[i].y + Math.sin(angle) * r;
                    p.col = '#ff0000';
                }
                else if (effect === 'morph_violent') {
                    p.col = '#ff0000';
                    p.x += (Math.random() - 0.5) * 800; 
                    p.y += (Math.random() - 0.5) * 800;
                }
                else if (['rewrite_fast', 'morph_fix', 'rewrite'].includes(effect)) {
                    p.col = '#00ff00';
                }
            } else {
                p.life = 0; 
            }
        }
    }

    createRain(textStr) {
        for (let i = 0; i < 40; i++) {
            this.bgParticles.push({
                x: Math.random() * this.width,
                y: Math.random() * -1000,
                speed: Math.random() * 20 + 10,
                text: textStr,
                col: '#0f0'
            });
        }
    }

    // ============================================================
    // 애니메이션 루프 및 렌더링
    // ============================================================
    animate() {
        // 잔상 효과 (Again 줌, 분노 등)
        if (['again_zoom_cold', 'zoom_fast', 'zoom_trails_strong', 'anger_glitch_destroy'].includes(this.currentEffect)) {
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.15)'; 
            this.ctx.fillRect(0, 0, this.width, this.height);
        } else {
            this.ctx.clearRect(0, 0, this.width, this.height);
        }

        this.frame++;

        // 카메라 줌 로직
        if (['zoom_fast', 'again_zoom_cold', 'zoom_trails_strong'].includes(this.currentEffect)) {
            this.zoomTarget = 2.5;
        }
        this.zoom += (this.zoomTarget - this.zoom) * 0.1;

        this.ctx.save();
        const cx = this.width / 2; 
        const cy = this.height / 2;
        
        this.ctx.translate(cx, cy);
        this.ctx.scale(this.zoom, this.zoom);
        
        if (this.shake > 0) {
            this.ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
            this.shake *= 0.9;
        }
        
        this.ctx.translate(-cx, -cy);

        // 엔딩 페이드 아웃
        if (this.currentEffect === 'fade_out_finish') {
            this.globalAlpha -= 0.01;
            if (this.globalAlpha < 0) this.globalAlpha = 0;
        }
        this.ctx.globalAlpha = 1;

        // 화려한 연출을 위한 Composite 모드
        this.ctx.globalCompositeOperation = 'lighter';
        this.drawBackground();
        this.drawContent();
        this.ctx.globalCompositeOperation = 'source-over';
        
        this.drawForeground(); // 셔터

        this.ctx.restore();
        requestAnimationFrame(() => this.animate());
    }

    drawBackground() {
        if (this.currentEffect === 'emergency_alarm') {
            if (this.frame % 5 === 0) {
                this.ctx.fillStyle = 'rgba(255, 0, 0, 0.2)';
                this.ctx.fillRect(0, 0, this.width, this.height);
            }
        }
        
        // 분노 단계 배경 깜빡임 연출
        if (this.currentEffect.includes('anger_flash')) {
             if (Math.random() > 0.5) { 
                 const intensity = this.currentEffect.includes('fast') ? 0.3 : 0.1;
                 this.ctx.fillStyle = `rgba(255, 0, 0, ${intensity})`;
                 this.ctx.fillRect(0, 0, this.width, this.height);
                 
                 this.ctx.font = '900 200px Arial';
                 this.ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
                 this.ctx.textAlign = 'center';
                 this.ctx.fillText("気に入らぬ", this.width / 2 + (Math.random() - 0.5) * 50, this.height / 2 + (Math.random() - 0.5) * 50);
             }
        }

        // 갬블 연출 (칩)
        if (this.currentEffect.includes('gamble') || this.currentEffect.includes('slot_machine')) {
            for (let i = 0; i < 20; i++) {
                 this.ctx.beginPath();
                 this.ctx.arc((this.frame * 15 + i * 200) % this.width, (i * 100 + this.frame * 10) % this.height, 25, 0, Math.PI * 2);
                 this.ctx.fillStyle = 'rgba(255, 215, 0, 0.6)';
                 this.ctx.fill();
            }
        }
        
        // 버튼 누르기 연출
        if (this.currentEffect === 'gamble_press_button') {
            const bx = this.width / 2;
            const by = this.height / 2;
            this.buttonY = Math.sin(Math.min(this.frame * 0.4, 3.14)) * 30; 
            
            this.ctx.beginPath(); this.ctx.arc(bx, by + 100, 60, 0, Math.PI * 2); 
            this.ctx.fillStyle = '#333'; this.ctx.fill();
            this.ctx.beginPath(); this.ctx.arc(bx, by + 100 + this.buttonY, 50, 0, Math.PI * 2);
            this.ctx.fillStyle = 'red'; this.ctx.fill();
            
            this.ctx.fillStyle = '#fff'; this.ctx.font = 'bold 20px Arial';
            this.ctx.fillText("PUSH", bx, by + 108 + this.buttonY);
        }

        // 매트릭스/비 내리기
        if (this.bgParticles.length > 0) {
            this.bgParticles.forEach(p => {
                p.y += p.speed;
                if (p.y > this.height) p.y = -50;
                
                if (this.currentEffect === 'rain_cancel') {
                    const cols = ['#ff0000', '#ffff00'];
                    p.col = cols[Math.floor(Math.random() * cols.length)];
                    p.text = 'CANCEL';
                }
                this.ctx.fillStyle = p.col;
                this.ctx.font = '20px monospace';
                this.ctx.fillText(p.text, p.x, p.y);
            });
        }
    }

    drawContent() {
        const cx = this.width / 2;
        const cy = this.height / 2;

        if (
            this.currentEffect.includes('eat_it') ||
            this.currentEffect.includes('hit_it')
        ) {
            this.ctx.font = '900 18px Arial';
        } else {
            this.ctx.font = 'bold 12px monospace';
        }


        if (this.projectile.active) {
            const p = this.projectile;
            p.x += p.vx; p.y += p.vy; p.vy += 1.0; p.rot += 0.2; 
            if (p.x > this.width + 100) p.active = false;

            this.ctx.save();
            this.ctx.translate(p.x, p.y);
            this.ctx.rotate(p.rot);
            this.ctx.font = '900 80px Arial';
            this.ctx.fillStyle = '#fff';
            this.ctx.fillText(p.text, 0, 0);
            this.ctx.restore();
            return;
        }

        this.particles.forEach(p => {
            if (p.life <= 0) return;

            let draw = true;
            let dx = p.x; let dy = p.y;
            
            // ============================================
            // 모든 연출 및 물리 로직 통합 (누락 금지)
            // ============================================

            // 1. 쓰레기통 물리 (수직 낙하 및 튕김)
            if (this.currentEffect === 'trash_drop_vertical' || this.currentEffect === 'trash_drop_heavy') {
                p.vy += 3.0; // 중력 가속도
                p.y += p.vy;
                dy = p.y;
                if (dy > this.height - 150) { 
                     dy = this.height - 150;
                     p.y = dy;
                     p.vy *= -0.5; // 바닥 충돌 튕김
                }
            }
            else if (['trash_crash_land', 'trash_bounce_dunk', 'bounce_dunk'].includes(this.currentEffect)) {
                if (this.frame < 15) dy -= Math.abs(Math.sin(this.frame * 0.5)) * 30; 
            }

            // 2. 모핑 및 슬램 (조립 효과)
            else if (['heavy_impact_slam', 'shatter_slam_appear', 'idea_shatter_fast'].includes(this.currentEffect)) {
                p.x += (p.ox - p.x) * 0.3; 
                p.y += (p.oy - p.y) * 0.3;
                dx = p.x; dy = p.y;
            }
            else if (this.currentEffect.includes('morph') || this.currentEffect.includes('rewrite')) {
                p.x += (p.ox - p.x) * 0.2; 
                p.y += (p.oy - p.y) * 0.2;
                dx = p.x; dy = p.y;
            }

            // 3. 분노 단계별 연출 (색반전, 노이즈, 글리치)
            else if (this.currentEffect.includes('anger')) {
                if (this.currentEffect === 'anger_color_invert') {
                    dx += (Math.random() - 0.5) * 15;
                }
                else if (this.currentEffect === 'anger_glitch_destroy' || this.currentEffect === 'anger_max_destroy') {
                    dx += (Math.random() - 0.5) * 60; 
                    dy += (Math.random() - 0.5) * 60;
                }
                else if (this.currentEffect.includes('red_noise')) {
                    dx += (Math.random() - 0.5) * 30;
                }
            }

            // 4. 슬롯 머신 (왼쪽에서 오른쪽으로 순차 정지)
            else if (this.currentEffect === 'slot_machine_fix') {
                const ratio = p.ox / this.width; 
                let section = 0;
                if (ratio < 0.35) section = 0; 
                else if (ratio < 0.45) section = 1; 
                else if (ratio < 0.55) section = 2; 
                else section = 3; 

                const lockFrame = 20 + section * 20; 

                if (this.frame < lockFrame) {
                    dy = (p.oy + this.frame * 80) % this.height; 
                    p.char = "あいうえおかきくけこ"[Math.floor(Math.random() * 10)];
                    p.col = '#ffff00';
                } else {
                    dy = p.oy; 
                }
            }
            else if (this.currentEffect === 'slot_machine_rolling') {
                dy = (p.oy + this.frame * 80) % this.height; 
                p.char = "あいうえおかきくけこ"[Math.floor(Math.random() * 10)];
            }

            // 5. [중요] EAT IT 등장 (기존 글자 썰림 유지 + 새 글자 겹치기)
            else if (this.currentEffect.includes('eat_it')) {
                if (p.tag === 'added') {
                    dx = p.ox;
                    dy = p.oy + Math.sin(this.frame * 0.5) * 8;
                    p.col = '#ffff00';
                } else {
                    if (dx - cx > dy - cy) { dx += 200; dy -= 200; }
                    else { dx -= 200; dy += 200; }
                }
            }
            // 5-1. 베기(Slice) 단계 전용 로직
            else if (this.currentEffect === 'slice_diagonal_cut') {
                if (this.frame > 5) {
                    if (dx - cx > dy - cy) { dx += 40 + this.frame * 3; dy -= 40 + this.frame * 3; }
                    else { dx -= 40 + this.frame * 3; dy += 40 + this.frame * 3; }
                }
            }

            // 6. 카오스 연출 (주변 특수문자 난동)
            else if (this.currentEffect === 'chaos_surround_symbols' || this.currentEffect === 'chaos_messy') {
                if (p.tag === 'chaos') {
                    p.char = ["#", "@", "&", "*", "%", "$"][Math.floor(Math.random() * 6)];
                    if (this.frame % 5 === 0) {
                        dx = Math.random() * this.width; 
                        dy = Math.random() * this.height;
                        p.x = dx; p.y = dy;
                    }
                } else {
                    dx += (Math.random() - 0.5) * 10; 
                }
            }

            // [기존 효과 복구 - 삭제 엄금]
            else if (this.currentEffect === 'blink_cursor_fast' || this.currentEffect === 'blink') { if (dx > this.frame * 60) draw = false; }
            else if (this.currentEffect === 'smile_real' || this.currentEffect === 'smile') { const d = (dx - cx) / 300; dy -= d * d * 100 * Math.min(1, this.frame / 30); }
            else if (this.currentEffect === 'brain_explode_real' || this.currentEffect === 'brain_explode' || this.currentEffect === 'explode') { p.x += (p.x - cx) * 0.15; p.y += (p.y - cy) * 0.15; dx = p.x; dy = p.y; }
            else if (this.currentEffect === 'depletion') { if (Math.random() > 0.93) p.y += 1.5; dy = p.y; p.col = '#8b4513'; }
            else if (this.currentEffect === 'fall_gray' || this.currentEffect === 'fall') { if (this.frame > 10) { p.vy += 0.5; p.y += p.vy; dy = p.y; } }
            else if (this.currentEffect === 'trash_text') { dx += (Math.random() - 0.5) * 10; dy += (Math.random() - 0.5) * 10; p.col = '#888'; }
            else if (this.currentEffect === 'tear_despair' || this.currentEffect === 'tear_blue') { if (Math.random() > 0.98) p.y += 4; dy = p.y; }
            else if (this.currentEffect === 'drip_strong' || this.currentEffect === 'drip') { if (Math.random() > 0.98) p.y += 6; dy = p.y; }
            else if (this.currentEffect === 'wall_crash_ready') { dx += (Math.random() - 0.5) * 8; }
            else if (this.currentEffect === 'hit_it_explode') {
                if (p.tag === 'added') { p.x += (p.ox - p.x) * 0.1; p.y += (p.oy - p.y) * 0.1; dx = p.x; dy = p.y; }
                else { p.x += (p.x - cx) * 0.08 + (Math.random() - 0.5) * 20; p.y += (p.y - cy) * 0.08 + (Math.random() - 0.5) * 20; dx = p.x; dy = p.y; }
            }
            else if (this.currentEffect === 'slide_right_left' || this.currentEffect === 'slideLeft') dx += (1000 - this.frame * 70);
            else if (this.currentEffect === 'slide_left_right' || this.currentEffect === 'slideRight') dx -= (1000 - this.frame * 70);
            else if (this.currentEffect === 'waveform') dy += Math.sin((dx * 0.02) + (this.frame * 0.2)) * 60;
            else if (this.currentEffect === 'float') dy += Math.sin(this.frame * 0.1 + p.x * 0.01) * 3;
            else if (this.currentEffect === 'blur_text' || this.currentEffect === 'blur') { dx += (Math.random() - 0.5) * 10; dy += (Math.random() - 0.5) * 10; }
            else if (this.currentEffect === 'infinity_loop') { const t = this.frame * 0.05; dx = cx + Math.cos(t) * 250 + (p.ox - cx); dy = cy + Math.sin(2 * t) * 120 + (p.oy - cy); }
            else if (this.currentEffect === 'rotate_exit') { const a = this.frame * 0.07; const rx = dx - cx; const ry = dy - cy; dx = cx + rx * Math.cos(a) - ry * Math.sin(a); dy = cy + rx * Math.sin(a) + ry * Math.cos(a); }
            else if (this.currentEffect === 'brain_fill') { if (p.oy < this.height - (this.frame * 18)) draw = false; }
            else if (this.currentEffect === 'stomach_pain') { dx += (Math.random() - 0.5) * 15; dy += (Math.random() - 0.5) * 15; }
            else if (this.currentEffect === 'glitch') { if (Math.random() > 0.9) dx += (Math.random() - 0.5) * 40; }


            // --- 그리기 실행 ---
            if (draw) {
                let color = p.col;
                
                // 분노 단계 색반전 처리
                if (this.currentEffect === 'anger_color_invert') {
                    color = this.frame % 4 < 2 ? '#ff0000' : '#000000'; 
                }
                
                // Sick Fade (병든 색상 변환)
                if (this.currentEffect === 'sick_fade') {
                    const progress = Math.min(1, this.frame / 100);
                    const r = 0 + progress * 128; const g = 255 - progress * 127; const b = 0 + progress * 128;
                    color = `rgb(${r},${g},${b})`;
                }

                // 페이드 아웃 처리
                if (this.currentEffect === 'fade_out' || this.currentEffect === 'fade_out_mist') {
                     const alpha = Math.max(0, 1 - this.frame / 60);
                     this.ctx.globalAlpha = alpha * this.globalAlpha;
                }

                this.ctx.fillStyle = color;
                
                // 커피 드립 연출 보정
                if (this.currentEffect === 'drip_strong' || this.currentEffect === 'drip') {
                    this.ctx.globalAlpha = 0.6 * this.globalAlpha; 
                    this.ctx.fillRect(dx - 2, dy - 2, 8, 8); 
                    this.ctx.globalAlpha = this.globalAlpha;
                }

                // 데이터 노이즈 (가끔 문자 바뀜)
                if (
                    Math.random() > 0.96 &&
                    !this.currentEffect.includes('slot') &&
                    !this.currentEffect.includes('eat_it') &&
                    !this.currentEffect.includes('hit_it')
                ) {
                    p.char = this.getChar(this.currentEffect);
                }

                
                this.ctx.fillText(p.char, dx, dy);
                this.ctx.globalAlpha = this.globalAlpha; 
            }
        });
    }

    /**
     * drawForeground: Mbotyha (셔터) 연출을 담당합니다.
     */
    drawForeground() {
        if (this.isShutterActive) {
            if (this.shutterY < 0) this.shutterY += 60; else this.shutterY = 0;
            this.ctx.fillStyle = '#080808'; this.ctx.fillRect(0, 0, this.width, this.height + this.shutterY);
            this.ctx.strokeStyle = '#1a1a1a'; this.ctx.lineWidth = 2;
            for (let i = 0; i < this.height + this.shutterY; i += 34) { this.ctx.beginPath(); this.ctx.moveTo(0, i); this.ctx.lineTo(this.width, i); this.ctx.stroke(); }
            this.ctx.fillStyle = '#333'; this.ctx.fillRect(0, this.height + this.shutterY - 24, this.width, 24);
        }
    }

    getColor(effect) {
        if (['hit_it_explode', 'smile_happy', 'smile'].includes(effect)) return '#ffff00'; 
        if (['brain_explode_real', 'brain_explode', 'shatter_slam_appear', 'emergency_alarm', 'heavy_impact_slam', 'morph_violent', 'anger_glitch_destroy', 'anger_red_noise', 'idea_shatter_fast'].includes(effect)) return '#ff0000';
        if (['tear_despair', 'tear_blue'].includes(effect)) return '#0088ff';
        if (['fall_gray', 'trash_text', 'fall'].includes(effect)) return '#aaaaaa';
        if (['drip_strong', 'depletion', 'drip'].includes(effect)) return '#8b4513';
        if (['again_zoom_cold'].includes(effect)) return '#ffffff';
        if (effect.includes('overlay')) return '#ffff00'; // EAT IT 강조색

        return '#00ff00'; 
    }

    getChar(effect) {
        if (effect === 'matrix' || effect === 'matrix_rain_404') return "01"[Math.floor(Math.random() * 2)];
        return "01"[Math.floor(Math.random() * 2)];
    }
}