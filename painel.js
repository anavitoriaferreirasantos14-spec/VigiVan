const CORES_FROTA_EMERGENCIA = [
    { nome: 'Ciano', hex: '#00fdfd', bg: 'rgba(0, 253, 253, 0.15)', border: 'rgba(0, 253, 253, 0.5)' },
    { nome: 'Azul', hex: '#38bdf8', bg: 'rgba(56, 189, 248, 0.15)', border: 'rgba(56, 189, 248, 0.5)' },
    { nome: 'Branco', hex: '#f4f4f5', bg: 'rgba(244, 244, 245, 0.15)', border: 'rgba(244, 244, 245, 0.5)' },
    { nome: 'Roxo', hex: '#a78bfa', bg: 'rgba(167, 139, 250, 0.15)', border: 'rgba(167, 139, 250, 0.5)' },
    { nome: 'Laranja', hex: '#fb923c', bg: 'rgba(251, 146, 60, 0.15)', border: 'rgba(251, 146, 60, 0.5)' },
    { nome: 'Rosa', hex: '#f472b6', bg: 'rgba(244, 114, 182, 0.15)', border: 'rgba(244, 114, 182, 0.5)' },
    { nome: 'Marrom', hex: '#b45309', bg: 'rgba(180, 83, 9, 0.15)', border: 'rgba(180, 83, 9, 0.5)' }
];

let alarmeLoopTimer = null;
let sequenciaEmergenciaTimer = null;
let placaEmergenciaAtiva = null;
let limpadoresCamerasEmergencia = [];

function garantirEstiloEmergencia() {
    if (document.getElementById('vigivanEstiloEmergencia')) return;
    const style = document.createElement('style');
    style.id = 'vigivanEstiloEmergencia';
    style.textContent = `
        @keyframes viko-correndo {
            0%, 100% { transform: translateX(-14px) translateY(0px) rotate(-3deg); }
            50% { transform: translateX(14px) translateY(-8px) rotate(3deg); }
        }
        .anim-viko-correndo {
            animation: viko-correndo 0.45s ease-in-out infinite;
        }
        @keyframes fundo-emergencia-pulso {
            0%, 100% {
                background-color: rgba(153, 27, 27, 0.96);
                box-shadow: inset 0 0 90px rgba(239, 68, 68, 0.85);
            }
            50% {
                background-color: rgba(220, 38, 38, 0.98);
                box-shadow: inset 0 0 140px rgba(254, 202, 202, 0.65);
            }
        }
        .overlay-vermelho-pulsante {
            animation: fundo-emergencia-pulso 1.1s ease-in-out infinite;
        }
    `;
    document.head.appendChild(style);
}

function iniciarFeedCameraCanvas(canvas, placa, corHex) {
    if (!canvas) return () => {};
    const ctx = canvas.getContext('2d');
    if (!ctx) return () => {};

    let frame = 0;
    let animId = null;

    function desenhar() {
        frame += 1;
        const w = canvas.width = canvas.clientWidth || 480;
        const h = canvas.height = canvas.clientHeight || 240;

        ctx.fillStyle = '#070709';
        ctx.fillRect(0, 0, w, h);

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
        ctx.lineWidth = 1;
        for (let x = 0; x < w; x += 28) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, h);
            ctx.stroke();
        }
        for (let y = 0; y < h; y += 28) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(w, y);
            ctx.stroke();
        }

        const scanY = (frame * 3) % h;
        ctx.fillStyle = 'rgba(239, 68, 68, 0.14)';
        ctx.fillRect(0, scanY, w, 14);

        const boxW = Math.min(150, w * 0.36);
        const boxH = Math.min(95, h * 0.45);
        const offsetX = Math.sin(frame * 0.08) * (w * 0.12);
        const boxX = (w - boxW) / 2 + offsetX;
        const boxY = (h - boxH) / 2;

        ctx.strokeStyle = corHex || '#ef4444';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(boxX, boxY, boxW, boxH);

        ctx.fillStyle = corHex || '#ef4444';
        ctx.font = 'bold 11px monospace';
        ctx.fillText(`MOVIMENTO • ${placa}`, boxX + 6, Math.max(16, boxY - 6));

        animId = requestAnimationFrame(desenhar);
    }

    desenhar();
    return () => {
        if (animId) cancelAnimationFrame(animId);
    };
}

function tocarPulsoAlarme() {
    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(920, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(540, ctx.currentTime + 0.35);
        gain.gain.setValueAtTime(0.14, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.42);
    } catch (e) {
        // Bloqueado pelo navegador até haver interação
    }
}

function pararAlarmeEmergencia() {
    if (alarmeLoopTimer) {
        clearInterval(alarmeLoopTimer);
        alarmeLoopTimer = null;
    }
    if (sequenciaEmergenciaTimer) {
        clearTimeout(sequenciaEmergenciaTimer);
        sequenciaEmergenciaTimer = null;
    }
    limpadoresCamerasEmergencia.forEach((limpar) => {
        if (typeof limpar === 'function') limpar();
    });
    limpadoresCamerasEmergencia = [];
    placaEmergenciaAtiva = null;

    const overlay = document.getElementById('vigivanOverlayEmergencia');
    if (overlay) {
        overlay.classList.add('hidden');
        overlay.classList.remove('flex');
    }
}

function garantirOverlayEmergencia() {
    garantirEstiloEmergencia();

    let overlay = document.getElementById('vigivanOverlayEmergencia');
    if (overlay) return overlay;

    overlay = document.createElement('div');
    overlay.id = 'vigivanOverlayEmergencia';
    overlay.className = 'fixed inset-0 z-[9999] hidden flex-col justify-between p-4 md:p-6 text-white overlay-vermelho-pulsante select-none overflow-y-auto';

    overlay.innerHTML = `
        <div class="flex items-center justify-between gap-3 pb-3 border-b border-white/25">
            <div class="flex items-center gap-2">
                <span class="w-3 h-3 rounded-full bg-white animate-ping"></span>
                <span id="emergenciaContadorVans" class="text-xs md:text-sm font-black uppercase tracking-wider">
                    EMERGÊNCIA ATIVA
                </span>
            </div>
            <button type="button" onclick="pararAlarmeEmergencia()" class="px-4 py-2 rounded-xl bg-black/75 hover:bg-black/90 border border-white/30 text-xs font-extrabold cursor-pointer">
                Silenciar / Fechar
            </button>
        </div>

        <div class="flex-1 flex flex-col lg:flex-row items-center justify-center gap-6 my-4 max-w-6xl w-full mx-auto">
            <!-- Vídeo do mascote ao lado, sem quadrado nem título acima -->
            <div class="lg:w-80 shrink-0 flex flex-col items-center justify-center text-center space-y-3">
                <video id="emergenciaVideoMascote" src="viko-correndo.mp4" autoplay loop muted playsinline class="w-56 h-56 md:w-64 md:h-64 object-contain drop-shadow-2xl"></video>
                <img id="emergenciaImgMascoteFallback" src="viko1.png" alt="Viko correndo" class="hidden w-56 h-56 md:w-64 md:h-64 object-contain anim-viko-correndo drop-shadow-2xl" onerror="this.src='viko.png'">
                <p id="emergenciaTextoMascote" class="text-base md:text-lg font-black text-white drop-shadow">
                    Movimento detectado!
                </p>
            </div>

            <!-- Grade dividida automaticamente quando há mais de 1 van em emergência -->
            <div id="emergenciaGridVans" class="flex-1 w-full grid grid-cols-1 gap-4"></div>
        </div>

        <div class="flex gap-2.5 pt-2">
            <a href="cameras.html" class="flex-1 py-3 rounded-2xl bg-white text-red-950 font-black text-xs text-center shadow-lg">
                Abrir Câmera ao Vivo
            </a>
            <a href="alertas.html" class="px-4 py-3 rounded-2xl bg-black/60 border border-white/25 text-white font-bold text-xs text-center">
                Ver Alertas
            </a>
        </div>
    `;

    document.body.appendChild(overlay);

    const videoEl = overlay.querySelector('#emergenciaVideoMascote');
    const imgFallback = overlay.querySelector('#emergenciaImgMascoteFallback');
    if (videoEl && imgFallback) {
        videoEl.addEventListener('error', () => {
            videoEl.classList.add('hidden');
            imgFallback.classList.remove('hidden');
        });
    }

    return overlay;
}

function mostrarSequenciaEmergencia(placa) {
    limpadoresCamerasEmergencia.forEach((limpar) => {
        if (typeof limpar === 'function') limpar();
    });
    limpadoresCamerasEmergencia = [];

    const listaPlacas = (typeof placasCadastradas !== 'undefined' && Array.isArray(placasCadastradas) && placasCadastradas.length > 0)
        ? placasCadastradas
        : (JSON.parse(localStorage.getItem('frotaPlacasVigiVan')) || ['AEIOUAO', 'ABC1D23']);
    const cores = (typeof CORES_FROTA !== 'undefined' && Array.isArray(CORES_FROTA) && CORES_FROTA.length > 0)
        ? CORES_FROTA
        : CORES_FROTA_EMERGENCIA;
    const detalhes = (typeof frotaDetalhada !== 'undefined' && Array.isArray(frotaDetalhada))
        ? frotaDetalhada
        : (JSON.parse(localStorage.getItem('frotaDetalhadaVigiVan')) || []);

    const estadoAtual = (typeof estadoFrota !== 'undefined' && estadoFrota)
        ? estadoFrota
        : (JSON.parse(localStorage.getItem('estadoFrotaVigiVan')) || {});

    const placasAlerta = Object.keys(estadoAtual).filter((p) => estadoAtual[p] && estadoAtual[p].emergencia);
    if (placa && !placasAlerta.includes(placa)) {
        placasAlerta.push(placa);
    }
    if (placasAlerta.length === 0 && placa) {
        placasAlerta.push(placa);
    }

    const overlay = garantirOverlayEmergencia();
    const grid = overlay.querySelector('#emergenciaGridVans');
    const contador = overlay.querySelector('#emergenciaContadorVans');
    const textoMascote = overlay.querySelector('#emergenciaTextoMascote');
    const videoEl = overlay.querySelector('#emergenciaVideoMascote');

    if (videoEl) {
        videoEl.play().catch(() => {});
    }

    if (contador) {
        contador.textContent = placasAlerta.length > 1
            ? `ALERTA SIMULTÂNEO • ${placasAlerta.length} VEÍCULOS`
            : `EMERGÊNCIA • ${placasAlerta[0] || ''}`;
    }

    if (textoMascote) {
        textoMascote.textContent = placasAlerta.length > 1
            ? `Movimento em ${placasAlerta.length} vans (${placasAlerta.join(' e ')})!`
            : `Movimento na van ${placasAlerta[0] || placa}!`;
    }

    const streamsCameras = JSON.parse(localStorage.getItem('streamsCamerasVigiVan') || '{}');

    if (grid) {
        grid.className = placasAlerta.length > 1
            ? 'flex-1 w-full grid grid-cols-1 md:grid-cols-2 gap-4'
            : 'flex-1 w-full grid grid-cols-1 gap-4';

        grid.innerHTML = placasAlerta.map((p, i) => {
            const idx = listaPlacas.indexOf(p);
            const cor = cores[(idx >= 0 ? idx : 0) % cores.length];
            const numeroVan = `Van 0${(idx >= 0 ? idx : 0) + 1}`;
            const infoVan = detalhes.find((v) => v.placa === p);
            const motoristaLabel = infoVan && infoVan.motorista ? ` • ${infoVan.motorista}` : '';
            const streamUrl = streamsCameras[p] || '';

            return `
                <div class="rounded-3xl p-4 bg-zinc-950/90 border-2 flex flex-col justify-between gap-3 shadow-2xl" style="border-color: ${cor.hex};">
                    <div class="rounded-2xl p-3 border flex items-center justify-between gap-2" style="border-color: ${cor.border}; background-color: ${cor.bg};">
                        <div>
                            <p class="text-[11px] font-black uppercase tracking-wider" style="color: ${cor.hex};">${numeroVan} • ${cor.nome}${motoristaLabel}</p>
                            <p class="text-sm font-black text-white">Sensor de Movimento: DISPARADO</p>
                        </div>
                        <span class="px-2.5 py-1 rounded-lg text-xs font-mono font-black bg-black/60 border" style="color: ${cor.hex}; border-color: ${cor.hex};">${p}</span>
                    </div>

                    <div class="rounded-2xl overflow-hidden border bg-black flex-1 flex flex-col" style="border-color: ${cor.hex};">
                        <div class="px-3 py-2 bg-zinc-900/95 flex items-center justify-between text-[11px] font-bold">
                            <span style="color: ${cor.hex};">● CÂMERA AO VIVO • ${numeroVan}</span>
                            <span class="font-mono text-zinc-300">${p}</span>
                        </div>
                        <div class="relative flex-1 min-h-[180px] bg-black flex items-center justify-center overflow-hidden">
                            ${streamUrl
                                ? `<video src="${streamUrl}" autoplay loop muted playsinline class="w-full h-full max-h-64 object-cover"></video>`
                                : `<canvas id="emergenciaCanvasCam_${i}" class="w-full h-full min-h-[180px] max-h-64 block"></canvas>`
                            }
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        placasAlerta.forEach((p, i) => {
            if (!streamsCameras[p]) {
                const idx = listaPlacas.indexOf(p);
                const cor = cores[(idx >= 0 ? idx : 0) % cores.length];
                const canvasEl = grid.querySelector(`#emergenciaCanvasCam_${i}`);
                const limpar = iniciarFeedCameraCanvas(canvasEl, p, cor.hex);
                limpadoresCamerasEmergencia.push(limpar);
            }
        });
    }

    overlay.classList.remove('hidden');
    overlay.classList.add('flex');
}

function dispararAlarmeEmergencia(placa) {
    placaEmergenciaAtiva = placa;

    tocarPulsoAlarme();
    if (!alarmeLoopTimer) {
        alarmeLoopTimer = setInterval(tocarPulsoAlarme, 1200);
    }

    mostrarSequenciaEmergencia(placa);

    enviarNotificacaoSistema(`🚨 ALERTA: Movimento na Van ${placa}!`, {
        body: 'Movimento detectado! Toque para abrir o app, ver o alerta e conferir a câmera.',
        icon: 'logo2.png',
        tag: 'vigivan-alerta'
    });
}

document.addEventListener('DOMContentLoaded', () => {
    if (typeof lucide !== 'undefined') lucide.createIcons();

    const placasCadastradas = JSON.parse(localStorage.getItem('frotaPlacasVigiVan')) || ['ABC1D23', 'XYZ9K87'];
    const select = document.getElementById('selectVanFrota');
    if (select) {
        select.innerHTML = '';

        placasCadastradas.forEach((placa, idx) => {
            let opt = document.createElement('option');
            opt.value = placa;
            opt.innerText = `Van 0${idx + 1} (${placa})`;
            select.appendChild(opt);
        });

        if (placasCadastradas.length > 0 && typeof vanAtiva !== 'undefined') {
            vanAtiva = placasCadastradas[0];
        }
    }

    const salvo = JSON.parse(localStorage.getItem('estadoFrotaVigiVan'));
    if (salvo && typeof estadoFrota !== 'undefined') {
        estadoFrota = salvo;
    }

    if (typeof atualizarPainelUI === 'function') {
        atualizarPainelUI();
    }

    const estadoAtual = salvo || JSON.parse(localStorage.getItem('estadoFrotaVigiVan')) || {};
    const placaEmAlerta = Object.keys(estadoAtual).find((p) => estadoAtual[p] && estadoAtual[p].emergencia);
    if (placaEmAlerta) {
        dispararAlarmeEmergencia(placaEmAlerta);
    }

    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('sw.js').catch((err) => {
            console.error('Erro ao registrar Service Worker:', err);
        });
    }
});

// ============================================================
// NOTIFICAÇÕES (versão corrigida)
// Requer o arquivo sw.js na mesma pasta e o site em HTTPS ou localhost
// ============================================================

function pedirPermissaoNotificacao() {
    return new Promise((resolve) => {
        try {
            const retorno = Notification.requestPermission(resolve);
            if (retorno && typeof retorno.then === 'function') {
                retorno.then(resolve).catch(() => resolve(Notification.permission));
            }
        } catch (e) {
            resolve(Notification.permission);
        }
    });
}

async function enviarNotificacaoSistema(titulo, opcoes) {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;

    try {
        if ('serviceWorker' in navigator) {
            const registro = await navigator.serviceWorker.getRegistration();
            if (registro) {
                const timeout = new Promise((resolve) => setTimeout(() => resolve(null), 3000));
                const ativo = await Promise.race([navigator.serviceWorker.ready, timeout]);
                if (ativo) {
                    await ativo.showNotification(titulo, opcoes);
                    return;
                }
            }
        }
        new Notification(titulo, opcoes);
    } catch (e) {
        console.error('Erro ao exibir notificação:', e);
    }
}

async function permitirNotificacoes() {
    const modalEl = document.getElementById('modalNotificacao');
    if (modalEl) modalEl.classList.add('hidden');

    if (!('Notification' in window)) {
        window.alert('Este navegador não suporta notificações. No celular, abra o site por HTTPS (ou instale o app na tela inicial no iPhone).');
        return;
    }

    if (Notification.permission === 'denied') {
        localStorage.setItem('tutorialVigiVanVisto', 'true');
        localStorage.setItem('notificacoesVigiVanRespondido', 'true');
        localStorage.setItem('notificacoesVigiVanAtivas', 'false');
        window.alert('As notificações estão bloqueadas neste navegador. Toque no cadeado da barra de endereço, abra Notificações e escolha Permitir.');
        return;
    }

    let permissao = Notification.permission;
    if (permissao !== 'granted') {
        permissao = await pedirPermissaoNotificacao();
    }
    console.log('Permissão de notificação:', permissao);

    localStorage.setItem('tutorialVigiVanVisto', 'true');

    if (permissao === 'granted') {
        localStorage.setItem('notificacoesVigiVanRespondido', 'true');
        localStorage.setItem('notificacoesVigiVanAtivas', 'true');
        enviarNotificacaoSistema('VigiVan Proteção Ativa', {
            body: 'Notificações ativadas com sucesso! Sua frota está protegida.',
            icon: 'logo2.png',
            tag: 'vigivan-permissao'
        });
    } else if (permissao === 'denied') {
        localStorage.setItem('notificacoesVigiVanRespondido', 'true');
        localStorage.setItem('notificacoesVigiVanAtivas', 'false');
    }
}