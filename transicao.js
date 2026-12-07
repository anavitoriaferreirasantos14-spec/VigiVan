const estiloVigiVanLoader = document.createElement('style');
estiloVigiVanLoader.innerHTML = `
    @keyframes radar-ping {
        0% { transform: scale(0.85); opacity: 0.9; }
        100% { transform: scale(1.9); opacity: 0; }
    }
    @keyframes barra-progresso {
        0% { width: 0%; }
        60% { width: 78%; }
        100% { width: 100%; }
    }
    .vigivan-radar-ring {
        animation: radar-ping 1.6s cubic-bezier(0.2, 0.8, 0.2, 1) infinite;
    }
    .vigivan-radar-ring-delay {
        animation: radar-ping 1.6s cubic-bezier(0.2, 0.8, 0.2, 1) infinite 0.8s;
    }
    .vigivan-progress-fill {
        animation: barra-progresso 1.8s ease-in-out forwards;
    }
    #vigivanTelaCarregamento {
        position: fixed;
        top: 0;
        bottom: 0;
        left: 50%;
        transform: translateX(-50%);
        width: 100%;
        max-width: 430px;
        z-index: 9999;
    }
    @media (max-width: 430px) {
        #vigivanTelaCarregamento {
            left: 0;
            transform: none;
            max-width: 100%;
        }
    }
`;
document.head.appendChild(estiloVigiVanLoader);

const telaLoader = document.createElement('div');
telaLoader.id = 'vigivanTelaCarregamento';
telaLoader.className = 'bg-black/95 backdrop-blur-xl hidden flex-col items-center justify-center p-6 transition-opacity duration-300';
telaLoader.innerHTML = `
    <div class="relative flex items-center justify-center mb-8">
        <div class="absolute w-24 h-24 rounded-full border-2 border-amber-400/60 vigivan-radar-ring"></div>
        <div class="absolute w-24 h-24 rounded-full border-2 border-amber-400/40 vigivan-radar-ring-delay"></div>
        
        <div class="relative w-20 h-20 rounded-2xl overflow-hidden border-2 border-amber-400 shadow-2xl shadow-amber-400/30 bg-zinc-950 flex items-center justify-center z-10">
            <img src="logo.png" alt="VigiVan" class="w-full h-full object-cover">
        </div>
    </div>

    <div class="text-center space-y-2 max-w-xs w-full">
        <p class="text-[10px] font-bold tracking-[0.25em] text-amber-400 uppercase">Detecta • Avisa • Protege</p>
        <h3 id="vigivanLoaderTitulo" class="text-lg font-extrabold text-white tracking-tight">Sincronizando Sistema...</h3>
        <p id="vigivanLoaderSubtitulo" class="text-xs text-zinc-400">Conectando sensores e câmeras IP da frota</p>
        
        <div class="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden mt-4">
            <div id="vigivanLoaderBarra" class="h-full bg-amber-400 rounded-full"></div>
        </div>
    </div>
`;

function anexarLoaderAoShell() {
    const shell = document.querySelector('.app-mobile-shell');
    if (shell && telaLoader.parentElement !== shell) {
        shell.appendChild(telaLoader);
    } else if (!shell && telaLoader.parentElement !== document.body && document.body) {
        document.body.appendChild(telaLoader);
    }
}

if (document.body) {
    anexarLoaderAoShell();
}
document.addEventListener('DOMContentLoaded', anexarLoaderAoShell);

function navegarComCarregamento(urlDestino, titulo = "Carregando...", subtitulo = "Sincronizando dados do VigiVan", tempoMs = 1700) {
    anexarLoaderAoShell();

    const overlay = document.getElementById('vigivanTelaCarregamento');
    const elTitulo = document.getElementById('vigivanLoaderTitulo');
    const elSubtitulo = document.getElementById('vigivanLoaderSubtitulo');
    const elBarra = document.getElementById('vigivanLoaderBarra');

    if (!overlay || !elTitulo || !elSubtitulo || !elBarra) {
        window.location.href = urlDestino;
        return;
    }

    elTitulo.innerText = titulo;
    elSubtitulo.innerText = subtitulo;

    elBarra.classList.remove('vigivan-progress-fill');
    void elBarra.offsetWidth;
    elBarra.classList.add('vigivan-progress-fill');

    overlay.classList.remove('hidden');
    overlay.classList.add('flex');

    setTimeout(() => {
        window.location.href = urlDestino;
    }, tempoMs);
}