// =============================================
        // GLSL HILLS — background WebGL hero (Three.js via CDN)
        // =============================================
        (function initGLSLHills() {
            // Carrega Three.js dinamicamente
            const script = document.createElement('script');
            script.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
            script.crossOrigin = 'anonymous';
            script.onload = function() { startGLSL(); };
            document.head.appendChild(script);

            function startGLSL() {
                const canvas = document.getElementById('heroGlslCanvas');
                if (!canvas) return;

                const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: false, alpha: true });
                const scene    = new THREE.Scene();
                const camera   = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 1, 10000);
                const clock    = new THREE.Clock();

                // ── Shaders ──
                const vertexShader = `
                    #define GLSLIFY 1
                    attribute vec3 position;
                    uniform mat4 projectionMatrix;
                    uniform mat4 modelViewMatrix;
                    uniform float time;
                    varying vec3 vPosition;

                    mat4 rotateMatrixX(float radian) {
                        return mat4(
                            1.0, 0.0, 0.0, 0.0,
                            0.0, cos(radian), -sin(radian), 0.0,
                            0.0, sin(radian),  cos(radian), 0.0,
                            0.0, 0.0, 0.0, 1.0
                        );
                    }

                    vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
                    vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
                    vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
                    vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
                    vec3 fade(vec3 t) { return t*t*t*(t*(t*6.0-15.0)+10.0); }

                    float cnoise(vec3 P) {
                        vec3 Pi0 = floor(P); vec3 Pi1 = Pi0 + vec3(1.0);
                        Pi0 = mod289(Pi0); Pi1 = mod289(Pi1);
                        vec3 Pf0 = fract(P); vec3 Pf1 = Pf0 - vec3(1.0);
                        vec4 ix = vec4(Pi0.x, Pi1.x, Pi0.x, Pi1.x);
                        vec4 iy = vec4(Pi0.yy, Pi1.yy);
                        vec4 iz0 = Pi0.zzzz; vec4 iz1 = Pi1.zzzz;
                        vec4 ixy = permute(permute(ix) + iy);
                        vec4 ixy0 = permute(ixy + iz0);
                        vec4 ixy1 = permute(ixy + iz1);
                        vec4 gx0 = ixy0 * (1.0 / 7.0);
                        vec4 gy0 = fract(floor(gx0) * (1.0 / 7.0)) - 0.5;
                        gx0 = fract(gx0);
                        vec4 gz0 = vec4(0.5) - abs(gx0) - abs(gy0);
                        vec4 sz0 = step(gz0, vec4(0.0));
                        gx0 -= sz0 * (step(0.0, gx0) - 0.5);
                        gy0 -= sz0 * (step(0.0, gy0) - 0.5);
                        vec4 gx1 = ixy1 * (1.0 / 7.0);
                        vec4 gy1 = fract(floor(gx1) * (1.0 / 7.0)) - 0.5;
                        gx1 = fract(gx1);
                        vec4 gz1 = vec4(0.5) - abs(gx1) - abs(gy1);
                        vec4 sz1 = step(gz1, vec4(0.0));
                        gx1 -= sz1 * (step(0.0, gx1) - 0.5);
                        gy1 -= sz1 * (step(0.0, gy1) - 0.5);
                        vec3 g000 = vec3(gx0.x,gy0.x,gz0.x); vec3 g100 = vec3(gx0.y,gy0.y,gz0.y);
                        vec3 g010 = vec3(gx0.z,gy0.z,gz0.z); vec3 g110 = vec3(gx0.w,gy0.w,gz0.w);
                        vec3 g001 = vec3(gx1.x,gy1.x,gz1.x); vec3 g101 = vec3(gx1.y,gy1.y,gz1.y);
                        vec3 g011 = vec3(gx1.z,gy1.z,gz1.z); vec3 g111 = vec3(gx1.w,gy1.w,gz1.w);
                        vec4 norm0 = taylorInvSqrt(vec4(dot(g000,g000),dot(g010,g010),dot(g100,g100),dot(g110,g110)));
                        g000 *= norm0.x; g010 *= norm0.y; g100 *= norm0.z; g110 *= norm0.w;
                        vec4 norm1 = taylorInvSqrt(vec4(dot(g001,g001),dot(g011,g011),dot(g101,g101),dot(g111,g111)));
                        g001 *= norm1.x; g011 *= norm1.y; g101 *= norm1.z; g111 *= norm1.w;
                        float n000 = dot(g000, Pf0);
                        float n100 = dot(g100, vec3(Pf1.x, Pf0.yz));
                        float n010 = dot(g010, vec3(Pf0.x, Pf1.y, Pf0.z));
                        float n110 = dot(g110, vec3(Pf1.xy, Pf0.z));
                        float n001 = dot(g001, vec3(Pf0.xy, Pf1.z));
                        float n101 = dot(g101, vec3(Pf1.x, Pf0.y, Pf1.z));
                        float n011 = dot(g011, vec3(Pf0.x, Pf1.yz));
                        float n111 = dot(g111, Pf1);
                        vec3 fade_xyz = fade(Pf0);
                        vec4 n_z = mix(vec4(n000,n100,n010,n110), vec4(n001,n101,n011,n111), fade_xyz.z);
                        vec2 n_yz = mix(n_z.xy, n_z.zw, fade_xyz.y);
                        float n_xyz = mix(n_yz.x, n_yz.y, fade_xyz.x);
                        return 2.2 * n_xyz;
                    }

                    void main(void) {
                        vec3 updatePosition = (rotateMatrixX(radians(90.0)) * vec4(position, 1.0)).xyz;
                        float sin1 = sin(radians(updatePosition.x / 128.0 * 90.0));
                        vec3 noisePosition = updatePosition + vec3(0.0, 0.0, time * -30.0);
                        float noise1 = cnoise(noisePosition * 0.08);
                        float noise2 = cnoise(noisePosition * 0.06);
                        float noise3 = cnoise(noisePosition * 0.4);
                        vec3 lastPosition = updatePosition + vec3(0.0,
                            noise1 * sin1 * 8.0
                            + noise2 * sin1 * 8.0
                            + noise3 * (abs(sin1) * 2.0 + 0.5)
                            + pow(sin1, 2.0) * 40.0, 0.0);
                        vPosition = lastPosition;
                        gl_Position = projectionMatrix * modelViewMatrix * vec4(lastPosition, 1.0);
                    }
                `;

                const fragmentShader = `
                    precision highp float;
                    #define GLSLIFY 1
                    varying vec3 vPosition;
                    void main(void) {
                        float opacity = (96.0 - length(vPosition)) / 256.0 * 0.6;
                        vec3 color = vec3(0.6);
                        gl_FragColor = vec4(color, opacity);
                    }
                `;

                // ── Plano com noise ──
                const planeSize = 256;
                const uniforms  = { time: { type: 'f', value: 0 } };
                const mesh = new THREE.Mesh(
                    new THREE.PlaneGeometry(planeSize, planeSize, planeSize, planeSize),
                    new THREE.RawShaderMaterial({
                        uniforms,
                        vertexShader,
                        fragmentShader,
                        transparent: true
                    })
                );

                // ── Cena ──
                renderer.setSize(window.innerWidth, window.innerHeight);
                renderer.setClearColor(0x000000, 0);
                camera.position.set(0, 16, 125);
                camera.lookAt(new THREE.Vector3(0, 28, 0));
                scene.add(mesh);

                // ── Resize ──
                function onResize() {
                    camera.aspect = window.innerWidth / window.innerHeight;
                    camera.updateProjectionMatrix();
                    renderer.setSize(window.innerWidth, window.innerHeight);
                }
                window.addEventListener('resize', onResize);

                // ── Loop de render com IntersectionObserver ──
                let glslRaf = null;
                let glslVisible = true;

                function renderLoop() {
                    if (!glslVisible) { glslRaf = null; return; }
                    uniforms.time.value += clock.getDelta() * 0.5;
                    renderer.render(scene, camera);
                    glslRaf = requestAnimationFrame(renderLoop);
                }

                const glslObserver = new IntersectionObserver((entries) => {
                    glslVisible = entries[0].isIntersecting;
                    if (glslVisible && !glslRaf) {
                        clock.getDelta(); // descarta delta acumulado
                        renderLoop();
                    }
                }, { threshold: 0 });
                glslObserver.observe(canvas);

                // Pausa quando aba fica oculta
                document.addEventListener('visibilitychange', () => {
                    if (document.hidden) {
                        glslVisible = false;
                    } else if (glslObserver) {
                        glslVisible = true;
                        if (!glslRaf) renderLoop();
                    }
                });

                renderLoop();
            }
        })();

        // =============================================
        // SILK CANVAS — background animado da seção experiência
        // =============================================
        (function initSilkBackground() {
            const canvas = document.getElementById('silkCanvas');
            if (!canvas) return;

            const ctx = canvas.getContext('2d');
            if (!ctx) return;

            let animFrame;
            let time = 0;
            const SPEED           = 0.018;
            const SCALE           = 2.2;
            const NOISE_INTENSITY = 0.75;
            // Em mobile usa STEP maior para economizar CPU
            const STEP = window.innerWidth <= 768 ? 4 : 2;

            // Dimensiona o canvas ao tamanho da seção pai
            function resizeCanvas() {
                const section = canvas.parentElement;
                canvas.width  = section.offsetWidth;
                canvas.height = section.offsetHeight;
            }

            resizeCanvas();
            window.addEventListener('resize', resizeCanvas);

            // Função de ruído determinístico simples (mesmo algoritmo do componente React)
            function noise(x, y) {
                const G  = 2.71828;
                const rx = G * Math.sin(G * x);
                const ry = G * Math.sin(G * y);
                return (rx * ry * (1 + x)) % 1;
            }

            function animate() {
                const W = canvas.width;
                const H = canvas.height;
                if (W === 0 || H === 0) { animFrame = requestAnimationFrame(animate); return; }

                // Fundo base escuro
                const bg = ctx.createLinearGradient(0, 0, W, H);
                bg.addColorStop(0,   '#0d0d0d');
                bg.addColorStop(0.5, '#141414');
                bg.addColorStop(1,   '#0d0d0d');
                ctx.fillStyle = bg;
                ctx.fillRect(0, 0, W, H);

                // Padrão de seda em imageData (skip de STEP pixels para performance)
                const imageData = ctx.createImageData(W, H);
                const data = imageData.data;
                const tOffset = SPEED * time;

                for (let x = 0; x < W; x += STEP) {
                    for (let y = 0; y < H; y += STEP) {
                        const u = (x / W) * SCALE;
                        const v = (y / H) * SCALE;

                        // Deformação ondulante no eixo Y
                        const tex_x = u;
                        const tex_y = v + 0.03 * Math.sin(8.0 * tex_x - tOffset);

                        // Padrão de seda sobreposto com onda de alta frequência
                        const pattern = 0.6 + 0.4 * Math.sin(
                            5.0 * (tex_x + tex_y +
                                Math.cos(3.0 * tex_x + 5.0 * tex_y) +
                                0.02 * tOffset) +
                            Math.sin(20.0 * (tex_x + tex_y - 0.1 * tOffset))
                        );

                        const rnd = Math.abs(noise(x * 0.01, y * 0.01));
                        const intensity = Math.max(0, pattern - rnd / 15.0 * NOISE_INTENSITY);

                        // Paleta: cinza-escuro com leve toque de verde (--green: #D3F203)
                        // base cinza  + acento verde sutil
                        const r = Math.floor((90 + 30 * intensity) * intensity);
                        const g = Math.floor((88 + 35 * intensity) * intensity);
                        const b = Math.floor((80 + 20 * intensity) * intensity);
                        const a = 255;

                        // Preenche bloco STEP×STEP para economizar CPU
                        for (let dx = 0; dx < STEP && x + dx < W; dx++) {
                            for (let dy = 0; dy < STEP && y + dy < H; dy++) {
                                const idx = ((y + dy) * W + (x + dx)) * 4;
                                data[idx]     = r;
                                data[idx + 1] = g;
                                data[idx + 2] = b;
                                data[idx + 3] = a;
                            }
                        }
                    }
                }

                ctx.putImageData(imageData, 0, 0);

                // Vinheta radial suave por cima
                const vignette = ctx.createRadialGradient(W/2, H/2, 0, W/2, H/2, Math.max(W, H) * 0.65);
                vignette.addColorStop(0, 'rgba(0,0,0,0.05)');
                vignette.addColorStop(1, 'rgba(0,0,0,0.55)');
                ctx.fillStyle = vignette;
                ctx.fillRect(0, 0, W, H);

                time++;
                animFrame = requestAnimationFrame(animate);
            }

            // Pausa animação quando a seção sai da viewport (economia de CPU)
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        if (!animFrame) animate();
                    } else {
                        if (animFrame) { cancelAnimationFrame(animFrame); animFrame = null; }
                    }
                });
            }, { threshold: 0 });

            observer.observe(canvas.parentElement);

            // Inicia imediatamente se já visível
            animate();

            // Pausa quando aba fica oculta
            document.addEventListener('visibilitychange', () => {
                if (document.hidden) {
                    if (animFrame) { cancelAnimationFrame(animFrame); animFrame = null; }
                } else {
                    if (!animFrame) animate();
                }
            });
        })();

        // =============================================
        // BOTÕES — Ripple ao clicar + Mouse glow
        // =============================================
        (function initButtonEffects() {
            // Ripple
            document.querySelectorAll('.interactive-hover-button').forEach(btn => {
                btn.addEventListener('click', function(e) {
                    const rect = btn.getBoundingClientRect();
                    const size = Math.max(rect.width, rect.height);
                    const x    = e.clientX - rect.left - size / 2;
                    const y    = e.clientY - rect.top  - size / 2;
                    const ripple = document.createElement('span');
                    ripple.classList.add('ripple');
                    ripple.style.cssText = `width:${size}px;height:${size}px;left:${x}px;top:${y}px`;
                    btn.appendChild(ripple);
                    setTimeout(() => ripple.remove(), 600);
                });

                // Mouse glow — atualiza variáveis CSS com posição do cursor
                btn.addEventListener('mousemove', function(e) {
                    const rect = btn.getBoundingClientRect();
                    btn.style.setProperty('--mouse-x', (e.clientX - rect.left) + 'px');
                    btn.style.setProperty('--mouse-y', (e.clientY - rect.top)  + 'px');
                });
            });
        })();

        // =============================================
        // AOS — carrega dinamicamente e inicializa
        // =============================================
        function loadAOS() {
            return new Promise((resolve) => {
                if (window.AOS) { resolve(); return; }
                const script = document.createElement('script');
                script.src = 'https://unpkg.com/aos@2.3.1/dist/aos.js';
                script.onload = resolve;
                script.onerror = resolve; // continua mesmo se falhar
                document.head.appendChild(script);
            });
        }

        loadAOS().then(function() {
            if (window.AOS) {
                AOS.init({
                    duration: 800,
                    once: true,
                    offset: 100,
                    easing: 'cubic-bezier(0.2, 0.9, 0.4, 1.1)',
                    disable: false
                });
            }
        });

        // =============================================
        // NAVBAR
        // =============================================
        const tabs = document.querySelectorAll('.nav-tab');
        const indicator = document.getElementById('indicator');

        function updateIndicator(activeTab) {
            if (!activeTab) return;
            indicator.style.width  = activeTab.offsetWidth  + 'px';
            indicator.style.left   = activeTab.offsetLeft   + 'px';
            indicator.style.height = activeTab.offsetHeight + 'px';
        }

        function setActiveTab(index) {
            tabs.forEach((tab, i) => {
                if (i === index) tab.classList.add('active');
                else tab.classList.remove('active');
            });
            if (tabs[index]) updateIndicator(tabs[index]);
        }

        tabs.forEach((tab, idx) => {
            tab.addEventListener('click', (e) => {
                e.preventDefault();
                setActiveTab(idx);
                const target = document.querySelector(tab.getAttribute('href'));
                if (target) {
                    const offset = window.innerWidth <= 768 ? 80 : 100;
                    window.scrollTo({ top: target.offsetTop - offset, behavior: 'smooth' });
                }
            });
        });

        function updateOnScroll() {
            const sections = ['hero', 'sobre', 'servicos', 'processo', 'contato'];
            const pos = window.scrollY + 150;
            for (let i = sections.length - 1; i >= 0; i--) {
                const sec = document.getElementById(sections[i]);
                if (sec && pos >= sec.offsetTop) { setActiveTab(i); break; }
            }
        }

        setTimeout(() => setActiveTab(0), 100);
        window.addEventListener('scroll', updateOnScroll, { passive: true });
        window.addEventListener('resize', () => updateIndicator(document.querySelector('.nav-tab.active')), { passive: true });

        // =============================================
        // CARROSSEL INFINITO
        // =============================================
        const carouselData = [
            { icon: "./icons/gym_premium.png",        title: "Academias",    desc: "Energia e Imersão: O Som que Impulsiona o Treino" },
            { icon: "./icons/restaurant_premium.png", title: "Restaurantes", desc: "Sinfonia Gastronômica: Atmosfera Refinada e Envolvente" },
            { icon: "./icons/clinic_premium.png",     title: "Clínicas",     desc: "Harmonia e Bem-Estar: Conforto Acústico para seus Pacientes" },
            { icon: "./icons/church_premium.png",     title: "Igrejas",      desc: "Clareza Divina: Inteligibilidade Absoluta para sua Mensagem" },
            { icon: "./icons/school_premium.png",     title: "Escolas",      desc: "Foco e Performance: Arquitetura Sonora para o Aprendizado" },
            { icon: "./icons/hospital_premium.png",   title: "Hospitais",    desc: "Silêncio Estratégico: Eficiência e Tranquilidade em Ambientes Críticos" }
        ];

        const carouselContainer = document.getElementById('carouselContainer');
        if (carouselContainer) {
            function createCard(data) {
                const div = document.createElement('div');
                div.className = 'embla__slide';
                div.innerHTML = `<div class="carousel-card"><div class="carousel-icon"><img src="${data.icon}" alt="${data.title}"></div><h3>${data.title}</h3><p>${data.desc}</p></div>`;
                return div;
            }

            function rebuildCarousel() {
                carouselContainer.innerHTML = '';
                for (let copy = 0; copy < 3; copy++) {
                    carouselData.forEach(item => carouselContainer.appendChild(createCard(item)));
                }
            }
            rebuildCarousel();

            let animFrame2, lastTimestamp = null, currentPosition = 0, isAnimating = true;
            const isMobile = window.innerWidth <= 768;

            const getTotalWidth = () => {
                const slides = carouselContainer.querySelectorAll('.embla__slide');
                if (!slides.length) return 0;
                const gap = parseInt(getComputedStyle(carouselContainer).gap) || (isMobile ? 16 : 24);
                return carouselData.length * (slides[0].offsetWidth + gap);
            };

            function animateCarousel(timestamp) {
                if (!isAnimating) { animFrame2 = requestAnimationFrame(animateCarousel); return; }
                if (lastTimestamp === null) lastTimestamp = timestamp;
                const speed = isMobile ? 0.12 : 0.085;
                const delta = timestamp - lastTimestamp;
                currentPosition += speed * delta;
                const totalWidth = getTotalWidth();
                if (currentPosition >= totalWidth) currentPosition = currentPosition % totalWidth;
                carouselContainer.style.transform = `translateX(-${currentPosition}px)`;
                lastTimestamp = timestamp;
                animFrame2 = requestAnimationFrame(animateCarousel);
            }

            const carouselSection = document.querySelector('.carousel-section');
            if (carouselSection && !isMobile) {
                carouselSection.addEventListener('mouseenter', () => { isAnimating = false; });
                carouselSection.addEventListener('mouseleave', () => { isAnimating = true; lastTimestamp = null; });
            }

            animFrame2 = requestAnimationFrame(animateCarousel);

            let resizeTimer;
            window.addEventListener('resize', () => {
                clearTimeout(resizeTimer);
                resizeTimer = setTimeout(() => {
                    if (animFrame2) cancelAnimationFrame(animFrame2);
                    rebuildCarousel(); currentPosition = 0; lastTimestamp = null;
                    animFrame2 = requestAnimationFrame(animateCarousel);
                }, 150);
            });
        }

        // =============================================
        // EFEITO HOLOGRÁFICO DO CARD
        // =============================================
        const holographicCard = document.getElementById('holographicCard');
        if (holographicCard) {
            holographicCard.addEventListener('mousemove', (e) => {
                const rect = holographicCard.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                const cx = rect.width  / 2;
                const cy = rect.height / 2;
                const rotX =  (y - cy) / 15;
                const rotY = (cx - x)  / 15;
                holographicCard.style.transform = `perspective(1000px) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
                const glowDiv = holographicCard.querySelector('.holo-glow');
                const d = Math.sqrt(Math.pow(x - cx, 2) + Math.pow(y - cy, 2));
                const glow = Math.min(0.5, d / 200);
                if (glowDiv) glowDiv.style.boxShadow = `0 0 40px 15px rgba(211,242,3,${0.2 + glow * 0.3})`;
            });

            holographicCard.addEventListener('mouseleave', () => {
                holographicCard.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg)';
                const glowDiv = holographicCard.querySelector('.holo-glow');
                if (glowDiv) glowDiv.style.boxShadow = '0 0 30px 10px rgba(211,242,3,0.2)';
            });

            const glowDiv = holographicCard.querySelector('.holo-glow');
            if (glowDiv) glowDiv.style.boxShadow = '0 0 30px 10px rgba(211,242,3,0.2)';
        }

        // =============================================
        // EFEITO DE REFLEXO DINÂMICO NOS CARDS .diff-item
        // =============================================
        document.addEventListener("DOMContentLoaded", function() {
            const glowCards = document.querySelectorAll(".diff-item, .service-card");
            glowCards.forEach(item => {
                item.addEventListener("mousemove", (e) => {
                    const rect = item.getBoundingClientRect();
                    item.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
                    item.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
                });
                item.addEventListener("mouseleave", () => {
                    item.style.setProperty("--mouse-x", "50%");
                    item.style.setProperty("--mouse-y", "50%");
                });
            });
        });

        // =============================================
        // CONTADOR ANIMADO — +20 ANOS ao entrar na viewport
        // =============================================
        (function initCounterAnimation() {
            const counterEl = document.getElementById('expCounter');
            if (!counterEl) return;

            let triggered = false;

            function easeOutQuart(t) {
                return 1 - Math.pow(1 - t, 4);
            }

            function animateCounter() {
                if (triggered) return;
                triggered = true;

                const target   = 20;      // número final
                const duration = 2000;    // ms
                const start    = performance.now();

                function tick(now) {
                    const elapsed  = now - start;
                    const progress = Math.min(elapsed / duration, 1);
                    const eased    = easeOutQuart(progress);
                    const current  = Math.floor(eased * target);

                    counterEl.textContent = '+' + current + ' ANOS';

                    if (progress < 1) {
                        requestAnimationFrame(tick);
                    } else {
                        // Garante valor final exato + efeito de brilho final
                        counterEl.textContent = '+20 ANOS';
                        counterEl.style.transition = 'text-shadow 0.4s ease';
                        counterEl.style.textShadow = '0 0 40px rgba(211,242,3,0.9), 0 0 80px rgba(211,242,3,0.5)';
                        setTimeout(() => {
                            counterEl.style.textShadow = '0 0 40px rgba(211,242,3,0.4)';
                        }, 500);
                    }
                }

                // Começa do zero
                counterEl.textContent = '+0 ANOS';
                requestAnimationFrame(tick);
            }

            // Dispara quando o card entra na viewport
            const observer = new IntersectionObserver((entries) => {
                if (entries[0].isIntersecting) {
                    // Pequeno delay para o card aparecer primeiro
                    setTimeout(animateCounter, 300);
                    observer.disconnect();
                }
            }, { threshold: 0.5 });

            observer.observe(document.getElementById('holographicCard'));
        })();

        // =============================================
        // FORMULÁRIO — integração WhatsApp
        // =============================================
        (function initContactForm() {
            const btn      = document.getElementById('formSubmitBtn');
            const feedback = document.getElementById('formFeedback');
            if (!btn) return;

            btn.addEventListener('click', function() {
                const name    = document.getElementById('contactName').value.trim();
                const phone   = document.getElementById('contactPhone').value.trim();
                const place   = document.getElementById('contactPlace').value.trim();
                const message = document.getElementById('contactMessage').value.trim();

                // Validação básica
                if (!name) {
                    showFeedback('Por favor, informe seu nome.', 'error'); return;
                }
                if (!phone) {
                    showFeedback('Por favor, informe seu telefone.', 'error'); return;
                }

                // Monta a mensagem formatada para o WhatsApp
                const waNumber = '5583988526405';
                const text = [
                    '👋 Olá! Vim pelo site da EQ Sound Design.',
                    '',
                    '📋 *Dados do projeto:*',
                    `• Nome: ${name}`,
                    phone   ? `• Telefone: ${phone}`           : '',
                    place   ? `• Ambiente: ${place}`           : '',
                    message ? `• Mensagem: ${message}`         : '',
                ].filter(Boolean).join('\n');

                const waURL = `https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`;

                // Feedback visual antes de abrir
                showFeedback('Abrindo WhatsApp...', 'success');
                btn.style.opacity = '0.7';
                btn.style.pointerEvents = 'none';

                setTimeout(() => {
                    window.open(waURL, '_blank');
                    btn.style.opacity = '1';
                    btn.style.pointerEvents = 'auto';
                    showFeedback('WhatsApp aberto com sucesso!', 'success');
                    // Limpa o form
                    ['contactName','contactPhone','contactPlace','contactMessage']
                        .forEach(id => { document.getElementById(id).value = ''; });
                    setTimeout(() => showFeedback('', ''), 3000);
                }, 400);
            });

            function showFeedback(msg, type) {
                feedback.textContent = msg;
                feedback.className = 'form-feedback ' + type;
            }
        })();

        document.addEventListener("DOMContentLoaded", function() {
            const timeline = document.querySelector(".timeline");
            const timelineLine = document.querySelector(".timeline-line");
            const timelineItems = document.querySelectorAll(".timeline-item");
            if (!timeline || !timelineLine || timelineItems.length === 0) return;

            const updateTimeline = () => {
                const timelineRect = timeline.getBoundingClientRect();
                const viewportHeight = window.innerHeight || document.documentElement.clientHeight;

                let fillHeight = 0;
                if (timelineRect.top < viewportHeight && timelineRect.bottom > 0) {
                    const start = Math.max(0, viewportHeight - timelineRect.bottom);
                    const end = Math.min(timelineRect.height, viewportHeight - timelineRect.top);
                    fillHeight = Math.max(0, end - start);
                }

                let timelineLineFill = timelineLine.querySelector(".timeline-line-fill");
                if (!timelineLineFill) {
                    timelineLineFill = document.createElement("div");
                    timelineLineFill.classList.add("timeline-line-fill");
                    timelineLine.appendChild(timelineLineFill);
                }
                timelineLineFill.style.height = `${fillHeight}px`;

                timelineItems.forEach(item => {
                    const itemRect = item.getBoundingClientRect();
                    const itemCenter = itemRect.top + itemRect.height / 2;
                    if (itemCenter < viewportHeight * 0.75 && itemCenter > viewportHeight * 0.25) {
                        item.classList.add("active");
                    } else {
                        item.classList.remove("active");
                    }
                });
            };

            window.addEventListener("scroll", updateTimeline, { passive: true });
            window.addEventListener("resize", updateTimeline);
            updateTimeline();
        });