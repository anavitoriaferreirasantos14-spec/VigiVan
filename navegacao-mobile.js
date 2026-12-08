document.addEventListener('DOMContentLoaded', () => {
    document.body.classList.add('app-mobile-mode');

    let shell = document.querySelector('.app-mobile-shell');

    if (!shell) {
        shell = document.createElement('div');
        shell.className = 'app-mobile-shell';

        const scriptAtual = document.currentScript || document.querySelector('script[src*="navegacao-mobile.js"]');
        const nosParaMover = Array.from(document.body.childNodes).filter(node => node !== scriptAtual);

        nosParaMover.forEach(node => {
            shell.appendChild(node);
        });

        document.body.insertBefore(shell, document.body.firstChild);
    }

    shell.querySelectorAll('aside').forEach(a => {
        if (a.id !== 'appDrawer') a.style.display = 'none';
    });

    shell.querySelectorAll('.grid-cols-2, .grid-cols-3, .sm\\:grid-cols-2, .md\\:grid-cols-2, .md\\:grid-cols-3, .lg\\:grid-cols-3').forEach(el => {
        el.classList.remove('grid-cols-2', 'grid-cols-3', 'sm:grid-cols-2', 'md:grid-cols-2', 'md:grid-cols-3', 'lg:grid-cols-3');
        el.classList.add('grid-cols-1');
    });

    const paginaAtual = window.location.pathname.split('/').pop() || 'index.html';

    const itensMenu = [
        { href: 'painel.html', icone: 'home', label: 'Início' },
        { href: 'sensores.html', icone: 'radar', label: 'Sensores' },
        { href: 'cameras.html', icone: 'video', label: 'Câmeras IP' },
        { href: 'perfil.html', icone: 'user', label: 'Meu Perfil' },
        { href: 'alertas.html', icone: 'bell', label: 'Alertas' },
        { href: 'config.html', icone: 'settings', label: 'Configurações' },
        { href: 'ajuda.html', icone: 'help-circle', label: 'Ajuda' }
    ];

    const nomeBruto = (localStorage.getItem('nomeMotorista') || 'Ana').trim();
    const primeiroNome = nomeBruto.split(/\s+/)[0] || 'Ana';
    const fotoSalva = localStorage.getItem('fotoPerfilReal');

    const fecharMenuImediato = () => {
        const drawerAtual = document.getElementById('appDrawer');
        const backdropAtual = document.getElementById('appDrawerBackdrop');
        const popAtual = document.getElementById('vv-account-popover');
        if (popAtual) popAtual.classList.add('hidden');
        if (drawerAtual) {
            drawerAtual.classList.remove('aberto');
            drawerAtual.style.opacity = '0';
            drawerAtual.style.pointerEvents = 'none';
            drawerAtual.style.transform = 'translateX(-110%)';
        }
        if (backdropAtual) {
            backdropAtual.classList.remove('aberto');
            backdropAtual.style.display = 'none';
        }
    };

    const executarLogout = () => {
        fecharMenuImediato();
        if (typeof window.sairDaConta === 'function') {
            window.sairDaConta();
            return;
        }
        localStorage.removeItem('usuarioLogadoVigiVan');
        window.location.replace('login.html');
    };

    if (document.body.dataset.semBarra !== 'true' && !document.querySelector('.app-topbar')) {
        const topbar = document.createElement('div');
        topbar.className = 'app-topbar';
        topbar.innerHTML = `
            <div class="flex items-center gap-2.5 min-w-0">
                <button type="button" id="btnAbrirDrawer" aria-label="Abrir menu" class="w-9 h-9 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 flex items-center justify-center text-amber-400 transition-colors cursor-pointer shrink-0">
                    <i data-lucide="menu" class="w-5 h-5"></i>
                </button>
                <a href="perfil.html" title="Abrir Meu Perfil" class="flex items-center gap-2 bg-zinc-900/90 hover:bg-zinc-800 border border-zinc-800 px-2.5 py-1.5 rounded-xl transition-colors min-w-0">
                    <span class="w-6 h-6 rounded-lg bg-amber-400/20 text-amber-400 border border-amber-400/30 flex items-center justify-center overflow-hidden shrink-0">
                        ${fotoSalva
                            ? `<img src="${fotoSalva}" alt="Foto" class="w-full h-full object-cover">`
                            : `<i data-lucide="user" class="w-3.5 h-3.5"></i>`
                        }
                    </span>
                    <span class="text-xs font-bold text-white truncate">Olá! ${primeiroNome}</span>
                </a>
            </div>

            <div class="flex items-center gap-1.5 shrink-0">
                <a href="alertas.html" aria-label="Alertas" class="w-9 h-9 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 flex items-center justify-center text-zinc-300 hover:text-amber-400 transition-colors">
                    <i data-lucide="bell" class="w-4 h-4"></i>
                </a>
                <button type="button" id="btnSairTopbar" aria-label="Sair da conta" title="Sair da Conta" class="w-9 h-9 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 flex items-center justify-center text-red-400 hover:text-red-300 transition-colors cursor-pointer">
                    <i data-lucide="log-out" class="w-4 h-4"></i>
                </button>
            </div>
        `;
        shell.insertBefore(topbar, shell.firstChild);

        const backdrop = document.createElement('div');
        backdrop.className = 'app-drawer-backdrop';
        backdrop.id = 'appDrawerBackdrop';
        backdrop.style.cssText = `
            position: fixed;
            inset: 0;
            background: rgba(0, 0, 0, 0.72);
            backdrop-filter: blur(4px);
            z-index: 9990;
            display: none;
        `;

        const drawer = document.createElement('aside');
        drawer.className = 'app-drawer';
        drawer.id = 'appDrawer';
        drawer.style.cssText = `
            position: fixed;
            top: 0;
            bottom: 0;
            height: 100dvh;
            max-height: 100dvh;
            overflow-y: auto;
            background: #09090b;
            border-right: 1px solid #27272a;
            padding: 16px;
            z-index: 9995;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            box-shadow: 0 20px 50px rgba(0, 0, 0, 0.9);
            transition: transform 0.18s ease, opacity 0.18s ease;
        `;

        const linksHtml = itensMenu.map(item => {
            const ativo = paginaAtual === item.href;
            const classeLink = ativo
                ? 'bg-amber-400 text-black font-bold shadow-lg shadow-amber-400/20'
                : 'text-zinc-300 hover:text-amber-400 hover:bg-zinc-900/70 font-medium';
            return `
                <a href="${item.href}" data-nav-link="1" class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs transition-colors ${classeLink}">
                    <i data-lucide="${item.icone}" class="w-4 h-4 shrink-0"></i>
                    <span>${item.label}</span>
                </a>
            `;
        }).join('');

        drawer.innerHTML = `
            <div class="space-y-4">
                <div class="flex items-center justify-between pb-3 border-b border-zinc-800/80">
                    <img src="logo2.png" alt="Logo VigiVan" class="h-8 w-auto max-w-[170px] object-contain">
                    <button type="button" id="btnFecharDrawer" aria-label="Fechar menu" class="w-8 h-8 rounded-lg bg-zinc-900 text-zinc-400 hover:text-white flex items-center justify-center border border-zinc-800 cursor-pointer">
                        <i data-lucide="x" class="w-4 h-4"></i>
                    </button>
                </div>
                <nav class="space-y-1">
                    ${linksHtml}
                </nav>
            </div>

            <div class="pt-3 border-t border-zinc-800/70 space-y-2 relative" id="vv-drawer-footer">
                <button type="button" id="btnSairDrawer" class="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 font-bold text-xs transition-colors cursor-pointer">
                    <i data-lucide="log-out" class="w-4 h-4"></i>
                    <span>Sair da Conta</span>
                </button>

                <!-- Lista de contas (abre dentro da barra lateral) -->
                <div id="vv-account-popover"
                     class="hidden w-full bg-[#1f1f21] border border-zinc-700/80 rounded-2xl shadow-2xl p-1.5">
                    <div id="vv-saved-accounts-list" class="max-h-52 overflow-y-auto space-y-0.5"></div>

                    <div class="my-1 border-t border-zinc-700/70"></div>

                    <button type="button" id="btnAdicionarContaMenu"
                            class="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium text-zinc-100 hover:bg-white/10 transition-colors text-left cursor-pointer">
                        <span class="w-5 flex items-center justify-center text-lg leading-none text-zinc-200">+</span>
                        <span>Adicionar conta</span>
                    </button>
                </div>

                <!-- Cartão de conta EMBAIXO de Sair da Conta -->
                <button type="button" id="vv-account-trigger"
                        class="w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-2xl bg-[#1c1c1e] hover:bg-[#262629] border border-zinc-800 transition-colors text-left cursor-pointer">
                    <div class="flex items-center gap-2.5 min-w-0">
                        <div id="vv-active-avatar"
                             class="w-8 h-8 rounded-full bg-[#389888] text-white font-semibold text-xs flex items-center justify-center shrink-0 overflow-hidden">
                            AV
                        </div>
                        <div class="min-w-0">
                            <p id="vv-active-name" class="text-xs font-medium text-white truncate leading-tight">Ana Vitória</p>
                            <p id="vv-active-email" class="text-[10px] text-zinc-400 truncate leading-tight mt-0.5">motorista@vigivan.com</p>
                        </div>
                    </div>
                    <i data-lucide="chevron-right" class="w-4 h-4 text-zinc-400 shrink-0"></i>
                </button>

                <div class="text-[10px] text-zinc-500 text-center">
                    VigiVan • Detecta • Avisa • Protege
                </div>
            </div>
        `;

        document.body.appendChild(backdrop);
        document.body.appendChild(drawer);

        const aplicarGeometria = () => {
            const noPc = window.innerWidth > 430;
            drawer.style.left = noPc ? 'calc(50% - 215px)' : '0px';
            drawer.style.width = noPc ? '260px' : '78vw';
            drawer.style.maxWidth = '260px';
        };

        const atualizarEstadoDrawer = (aberto) => {
            aplicarGeometria();
            backdrop.style.display = aberto ? 'block' : 'none';
            drawer.style.opacity = aberto ? '1' : '0';
            drawer.style.pointerEvents = aberto ? 'auto' : 'none';
            drawer.style.transform = aberto ? 'translateX(0)' : 'translateX(-110%)';
            if (!aberto) {
                const pop = document.getElementById('vv-account-popover');
                if (pop) pop.classList.add('hidden');
            }
        };

        atualizarEstadoDrawer(false);

        const abrirMenu = () => {
            drawer.classList.add('aberto');
            backdrop.classList.add('aberto');
            atualizarEstadoDrawer(true);
            if (typeof window.vvRenderizarTrocaConta === 'function') {
                window.vvRenderizarTrocaConta();
            }
            if (typeof lucide !== 'undefined') {
                lucide.createIcons();
            }
        };

        const fecharMenu = () => {
            drawer.classList.remove('aberto');
            backdrop.classList.remove('aberto');
            atualizarEstadoDrawer(false);
        };

        drawer.querySelectorAll('a[data-nav-link="1"]').forEach(link => {
            link.addEventListener('click', (e) => {
                const destino = link.getAttribute('href');
                if (!destino) return;
                e.preventDefault();
                e.stopPropagation();
                fecharMenu();
                setTimeout(() => {
                    window.location.href = destino;
                }, 80);
            });
        });

        window.addEventListener('resize', () => {
            atualizarEstadoDrawer(drawer.classList.contains('aberto'));
        });

        topbar.querySelector('#btnAbrirDrawer').addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            abrirMenu();
        });
        topbar.querySelector('#btnSairTopbar').addEventListener('click', executarLogout);
        drawer.querySelector('#btnFecharDrawer').addEventListener('click', fecharMenu);
        drawer.querySelector('#btnSairDrawer').addEventListener('click', executarLogout);
        backdrop.addEventListener('click', fecharMenu);

        drawer.querySelector('#vv-account-trigger').addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const pop = document.getElementById('vv-account-popover');
            if (pop) {
                if (typeof window.vvRenderizarTrocaConta === 'function') {
                    window.vvRenderizarTrocaConta();
                }
                pop.classList.toggle('hidden');
            }
        });

        drawer.querySelector('#btnAdicionarContaMenu').addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            window.location.href = 'login.html?novaConta=1';
        });
    }

    if (typeof window.vvRenderizarTrocaConta === 'function') {
        window.vvRenderizarTrocaConta();
    }

    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
});

// === SISTEMA DE TROCA DE CONTAS ===
(() => {
    const IMAGEM_TROCA = 'mascote-troca.png';
    const ler = (chave) => localStorage.getItem(chave);

    function getContas() {
        try {
            const lista = JSON.parse(ler('vigivan_contas_salvas'));
            // ignora registros incompletos deixados por versões antigas
            return Array.isArray(lista)
                ? lista.filter(c => c && typeof c.email === 'string' && c.nome)
                : [];
        } catch {
            return [];
        }
    }

    function salvarConta(conta) {
        if (!conta || !conta.email) return;
        const contas = getContas();
        const i = contas.findIndex(c => c.email.toLowerCase() === conta.email.toLowerCase());
        if (i >= 0) {
            contas[i] = { ...contas[i], ...conta };
        } else {
            contas.push(conta);
        }
        localStorage.setItem('vigivan_contas_salvas', JSON.stringify(contas));
    }

    const contaAtual = () => ({
        nome: ler('nomeMotorista') || 'Ana Vitória',
        email: ler('emailMotorista') || 'motorista@vigivan.com',
        foto: ler('fotoPerfilReal') || ''
    });

    function ativarConta(conta) {
        localStorage.setItem('nomeMotorista', conta.nome);
        localStorage.setItem('emailMotorista', conta.email);
        if (conta.foto) {
            localStorage.setItem('fotoPerfilReal', conta.foto);
        } else {
            localStorage.removeItem('fotoPerfilReal');
        }
        localStorage.setItem('usuarioLogadoVigiVan', 'true');
    }

    function iniciais(nome) {
        const p = (nome || 'AV').trim().split(/\s+/);
        return (p.length === 1 ? p[0].slice(0, 2) : p[0][0] + p[p.length - 1][0]).toUpperCase();
    }

    // Evita que um texto digitado vire código na tela
    const limpar = (texto) => String(texto)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

    const avatar = (c) => c.foto
        ? `<img src="${limpar(c.foto)}" alt="" class="w-full h-full object-cover">`
        : limpar(iniciais(c.nome));

    // Guarda a conta quando alguém faz login
    document.addEventListener('submit', (e) => {
        const campo = e.target.querySelector('#loginEmail');
        if (!campo || !campo.value.trim()) return;

        const email = campo.value.trim();
        const adicionando = new URLSearchParams(window.location.search).has('novaConta');
        const primeiraVez = !adicionando && !ler('emailMotorista');
        if (!primeiraVez) salvarConta(contaAtual());

        const existente = getContas().find(c => c.email.toLowerCase() === email.toLowerCase());
        const conta = existente || {
            nome: (primeiraVez && ler('nomeMotorista')) || email.split('@')[0],
            email,
            foto: (primeiraVez && ler('fotoPerfilReal')) || ''
        };
        ativarConta(conta);
        salvarConta(conta);
    }, true);

    // Janela "Tem certeza?" com o mascote
    function confirmarTroca(conta) {
        if (document.getElementById('modalTrocaConta')) return;

        const fundo = document.createElement('div');
        fundo.id = 'modalTrocaConta';
        fundo.style.cssText = 'position:fixed;inset:0;z-index:10010;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(0,0,0,.85);';
        fundo.innerHTML = `
            <div role="dialog" aria-modal="true" style="width:100%;max-width:330px;max-height:100%;overflow-y:auto;background:#18181b;border:1px solid rgba(251,191,36,.4);border-radius:24px;padding:22px;text-align:center;color:#fff;">
                <img src="${IMAGEM_TROCA}" alt="Mascote VigiVan" style="width:160px;max-width:60%;margin:0 auto 8px;display:block;">
                <h3 style="font-size:18px;font-weight:800;margin:0 0 6px;">Tem certeza?</h3>
                <p style="font-size:13px;color:#a1a1aa;margin:0 0 18px;">Você vai trocar para a conta de <strong id="nomeTroca" style="color:#fbbf24;"></strong>.</p>
                <div style="display:flex;gap:10px;">
                    <button type="button" id="btnCancelarTroca" style="flex:1;padding:12px;border:0;border-radius:12px;background:#27272a;color:#d4d4d8;font-weight:700;cursor:pointer;">Cancelar</button>
                    <button type="button" id="btnConfirmarTroca" style="flex:1;padding:12px;border:0;border-radius:12px;background:#fbbf24;color:#000;font-weight:800;cursor:pointer;">Sim, trocar</button>
                </div>
            </div>`;

        document.body.appendChild(fundo);
        fundo.querySelector('#nomeTroca').textContent = conta.nome;
        fundo.querySelector('#btnCancelarTroca').onclick = () => fundo.remove();
        fundo.querySelector('#btnConfirmarTroca').onclick = () => {
            ativarConta(conta);
            window.location.reload();
        };
    }

    window.vvSalvarContaNaLista = salvarConta;

    window.vvSelecionarConta = (i) => {
        const conta = getContas()[i];
        if (!conta || conta.email.toLowerCase() === contaAtual().email.toLowerCase()) return;
        confirmarTroca(conta);
    };

    window.vvRenderizarTrocaConta = () => {
        const lista = document.getElementById('vv-saved-accounts-list');
        if (!lista) return;

        const atual = contaAtual();
        salvarConta(atual);

        document.getElementById('vv-active-avatar').innerHTML = avatar(atual);
        document.getElementById('vv-active-name').textContent = atual.nome;
        document.getElementById('vv-active-email').textContent = atual.email;

        lista.innerHTML = getContas().map((c, i) => `
            <button type="button" onclick="window.vvSelecionarConta(${i})" class="w-full flex items-center gap-2.5 px-2 py-2 rounded-xl hover:bg-white/10 transition-colors text-left cursor-pointer">
                <span class="w-8 h-8 rounded-full bg-[#389888] text-white font-semibold text-xs flex items-center justify-center shrink-0 overflow-hidden">${avatar(c)}</span>
                <span class="min-w-0 flex-1">
                    <span class="block text-xs font-medium text-white truncate">${limpar(c.nome)}</span>
                    <span class="block text-[10px] text-zinc-400 truncate">${limpar(c.email)}</span>
                </span>
                ${c.email.toLowerCase() === atual.email.toLowerCase() ? '<span class="text-white text-sm font-bold shrink-0">✓</span>' : ''}
            </button>
        `).join('');
    };

    document.addEventListener('click', (e) => {
        const footer = document.getElementById('vv-drawer-footer');
        const pop = document.getElementById('vv-account-popover');
        if (footer && pop && !footer.contains(e.target)) {
            pop.classList.add('hidden');
        }
    });
})();

// Substitui o alert nativo do navegador por um aviso estilizado no formato do app (430px)
(() => {
    const alertNativo = window.alert.bind(window);

    function exibirModalApp(mensagem, titulo = 'Aviso do Sistema') {
        const shell = document.querySelector('.app-mobile-shell') || document.body;
        let modal = document.getElementById('vigivanModalAvisoApp');

        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'vigivanModalAvisoApp';
            modal.style.cssText = `
                position: fixed;
                top: 0;
                bottom: 0;
                left: 50%;
                transform: translateX(-50%);
                width: 100%;
                max-width: 430px;
                background: rgba(0, 0, 0, 0.78);
                backdrop-filter: blur(6px);
                z-index: 9998;
                display: none;
                align-items: center;
                justify-content: center;
                padding: 20px;
                box-sizing: border-box;
            `;
            if (window.innerWidth <= 430) {
                modal.style.left = '0';
                modal.style.transform = 'none';
                modal.style.maxWidth = '100%';
            }

            modal.innerHTML = `
                <div style="width: 100%; background: #18181b; border: 1px solid rgba(251, 191, 36, 0.35); border-radius: 24px; padding: 20px; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.9); color: #f4f4f5;">
                    <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px;">
                        <span style="width: 34px; height: 34px; border-radius: 12px; background: rgba(251, 191, 36, 0.15); border: 1px solid rgba(251, 191, 36, 0.4); color: #fbbf24; display: inline-flex; align-items: center; justify-content: center; font-weight: 800; font-size: 15px;">!</span>
                        <div>
                            <div style="font-size: 10px; font-weight: 700; letter-spacing: 0.18em; text-transform: uppercase; color: #fbbf24;">VigiVan Frota</div>
                            <h4 id="vigivanAvisoTitulo" style="margin: 0; font-size: 15px; font-weight: 800; color: #ffffff;"></h4>
                        </div>
                    </div>
                    <p id="vigivanAvisoTexto" style="margin: 0 0 18px 0; font-size: 13px; line-height: 1.45; color: #d4d4d8;"></p>
                    <button type="button" id="vigivanAvisoOk" style="width: 100%; background: #fbbf24; color: #09090b; font-weight: 800; font-size: 13px; padding: 11px 16px; border: none; border-radius: 14px; cursor: pointer;">
                        Entendi
                    </button>
                </div>
            `;

            shell.appendChild(modal);

            modal.querySelector('#vigivanAvisoOk').addEventListener('click', () => {
                modal.style.display = 'none';
            });

            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.style.display = 'none';
                }
            });
        }

        modal.querySelector('#vigivanAvisoTitulo').textContent = titulo;
        modal.querySelector('#vigivanAvisoTexto').textContent = mensagem;
        modal.style.display = 'flex';
    }

    window.alert = function (mensagem) {
        const texto = String(mensagem ?? '');
        if (!document.body) {
            return alertNativo(texto);
        }
        const ehLimite = texto.toLowerCase().includes('limite') || texto.toLowerCase().includes('7 veículos');
        exibirModalApp(texto, ehLimite ? 'Limite da Frota Atingido' : 'Aviso do Sistema');
    };
})();

// Tour interativo de boas-vindas com o Viko, quadros de exemplo e robô centralizado no primeiro e último quadro (430px)
(() => {
    const CHAVE_TOUR = 'tutorialVigiVanVisto';
    const IMAGEM_MASCOTE = 'viko.png';

    const etapasTour = [
        {
            badge: 'Boas-vindas • Mascote Viko',
            titulo: 'Seja bem-vindo ao VigiVan!',
            imagemMascote: 'viko1.png',
            falaMascote: 'Oi! Eu sou o Viko, mascote do VigiVan, vou te mostrar rapidinho como cuidar da sua frota sem dor de cabeça.',
            descricao: 'Aqui você centraliza o controle das vans, sensores de movimento, câmeras IP e alertas importantes em um só lugar.',
            roboCentralizado: true
        },
        {
            badge: 'Passo 1 de 4 • Frota & Cores',
            titulo: 'Cada van tem sua cor exclusiva',
            imagemMascote: 'viko2.png',
            falaMascote: 'Repare que cada veículo ganha uma cor e placa próprias para você bater o olho e saber qual van está selecionada.',
            descricao: 'Use o seletor no topo do painel para alternar entre as vans e cadastre até 7 veículos com motorista em Configurações.',
            imagemExemplo: 'frota.png',
            legendaQuadro: 'Quadro • Identificação visual por cor e placa',
            iconeQuadro: '🎨',
            tituloQuadro: 'Van 01 • Ciano • ABC1D23',
            detalheQuadro: 'Cor exclusiva + placa + motorista atribuído'
        },
        {
            badge: 'Passo 2 de 4 • Sensores IoT',
            titulo: 'Vigília quando parado, Modo Rota andando',
            imagemMascote: 'viko3.png',
            falaMascote: 'Se a van ficou estacionada, ligue a Vigília. Se o motorista saiu para trabalhar, ative o Modo Rota!',
            descricao: 'Na tela de Sensores, você controla cada veículo separadamente ou usa os botões no topo para aplicar em toda a frota.',
            imagemExemplo: 'rota.png',
            legendaQuadro: 'Quadro • Estados dos sensores da frota',
            iconeQuadro: '🛡️',
            tituloQuadro: 'Vigília Ativa  |  Modo Rota',
            detalheQuadro: 'Controle individual ou geral para todos os veículos'
        },
        {
            badge: 'Passo 3 de 4 • Câmeras IP & Alertas',
            titulo: 'Fotos instantâneas e histórico de eventos',
            imagemMascote: 'viko4.png',
            falaMascote: 'Quer dar uma olhada rápida ou conferir o que aconteceu? As câmeras e os alertas ficam sempre à mão.',
            descricao: 'Em Câmeras IP você captura fotos instantâneas, e em Alertas acompanha tudo o que foi ativado ou disparado. No topo, acesse seu Perfil ou saia da conta.',
            imagemExemplo: 'segurança.png',
            legendaQuadro: 'Quadro • Captura de câmera e registro de alertas',
            iconeQuadro: '📸',
            tituloQuadro: 'CAM-INTERNA-HD • Foto Instantânea',
            detalheQuadro: 'Histórico automático em Alertas + Perfil no topo'
        },
        {
            badge: 'Passo 4 de 4 • Alarme e Como Desativar',
            titulo: 'O que acontece ao detectar movimento e como desligar',
            imagemMascote: 'viko8.png',
            falaMascote: 'Se o sensor pegar movimento na vigília, o alarme toca, a tela fica vermelha e eu entro em ação na hora!',
            descricao: 'Quando o sensor detecta movimento, o alarme sonoro dispara em pulso, o overlay vermelho aparece com o mascote e as câmeras das vans em alerta (dividindo a tela se houver mais de uma). Para desativar, toque em "Silenciar / Fechar" no topo do alerta ou desligue a emergência no painel/sensores.',
            imagemExemplo: 'emergência.png',
            legendaQuadro: 'Quadro • Alerta sonoro e tela de emergência',
            iconeQuadro: '🚨',
            tituloQuadro: 'Alerta Ativo → "Silenciar / Fechar" Desativa',
            detalheQuadro: 'Para o som, encerra os loops e volta ao monitoramento'
        },
        {
            badge: 'Pronto • Vamos nessa!',
            titulo: 'Tudo pronto para começar!',
            imagemMascote: 'viko5.png',
            falaMascote: 'Vamos lá começar a usar o app! Tô aqui na central para ajudar você a deixar sua frota sempre protegida.',
            descricao: 'Agora você já sabe o essencial. Toque no botão abaixo para começar a usar o aplicativo e configurar seus alertas.',
            roboCentralizado: true
        }
    ];

    function criarModalTour() {
        if (document.getElementById('modalBoasVindas')) return;

        const shell = document.querySelector('.app-mobile-shell') || document.body;
        const modal = document.createElement('div');
        modal.id = 'modalBoasVindas';
        modal.className = 'fixed inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center p-4';
        modal.style.zIndex = '60';
        modal.style.display = 'none';

        modal.innerHTML = `
            <div class="w-full max-h-[90vh] overflow-y-auto bg-zinc-900 border border-amber-400/35 rounded-3xl p-4 shadow-2xl space-y-3.5 text-slate-100">
                <div class="flex items-center justify-between gap-2">
                    <span id="tourEtapaBadge" class="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-xl bg-amber-400/15 text-amber-400 border border-amber-400/30"></span>
                    <button type="button" id="btnPularTour" class="text-xs text-zinc-400 hover:text-white font-semibold cursor-pointer">
                        Pular
                    </button>
                </div>

                <div id="tourFalaTopoBox" class="hidden text-center px-1 pt-0.5">
                    <p id="tourFalaTopo" class="text-xs text-amber-100/95 italic leading-relaxed"></p>
                </div>

                <div id="tourCabecalhoMascote" class="flex items-center gap-3.5 py-1">
                    <div id="tourMascoteBox" class="w-28 h-28 shrink-0 flex items-center justify-center text-4xl transition-all">
                        <img id="tourMascoteImg" src="${IMAGEM_MASCOTE}" alt="Mascote VigiVan" class="w-full h-full object-contain drop-shadow-lg">
                        <span id="tourMascoteFallback" class="hidden">🚐</span>
                    </div>
                    <p id="tourFalaMascote" class="text-xs text-amber-100/95 italic leading-relaxed"></p>
                </div>

                <div id="tourQuadroBox" class="bg-zinc-950 border border-zinc-800 rounded-2xl overflow-hidden">
                    <div id="tourImagemContainer" class="w-full bg-zinc-950 flex items-center justify-center relative overflow-hidden">
                        <img id="tourExemploImg" src="" alt="Exemplo do aplicativo" class="w-full h-auto block hidden">
                        <div id="tourExemploCard" class="w-full min-h-[112px] p-3 flex flex-col justify-center items-center text-center bg-gradient-to-br from-zinc-900 via-zinc-950 to-amber-950/20">
                            <span id="tourQuadroIcone" class="text-2xl mb-1"></span>
                            <span id="tourQuadroTitulo" class="text-xs font-extrabold text-white"></span>
                            <span id="tourQuadroDetalhe" class="text-[11px] text-zinc-400 mt-0.5"></span>
                        </div>
                    </div>
                    <div class="px-3 py-1.5 bg-zinc-900/90 border-t border-zinc-800/80">
                        <p id="tourLegendaQuadro" class="text-[10px] text-zinc-400 font-medium"></p>
                    </div>
                </div>

                <div id="tourTextoFinalBox" class="space-y-1.5">
                    <h3 id="tourTitulo" class="text-base font-extrabold text-white leading-snug"></h3>
                    <p id="tourDescricao" class="text-xs text-zinc-300 leading-relaxed"></p>
                </div>

                <div id="tourIndicadores" class="flex items-center justify-center gap-1.5"></div>

                <div class="flex items-center gap-2.5 pt-0.5">
                    <button type="button" id="btnTourAnterior" class="px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-bold text-xs transition-colors cursor-pointer">
                        Voltar
                    </button>
                    <button type="button" id="btnTourProximo" class="flex-1 py-2.5 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-extrabold text-xs shadow-lg shadow-amber-400/20 transition-all cursor-pointer">
                        Próximo
                    </button>
                </div>
            </div>
        `;

        shell.appendChild(modal);

        const mascoteImg = modal.querySelector('#tourMascoteImg');
        const mascoteFallback = modal.querySelector('#tourMascoteFallback');

        let indiceAtual = 0;

        const elBadge = modal.querySelector('#tourEtapaBadge');
        const elFalaTopoBox = modal.querySelector('#tourFalaTopoBox');
        const elFalaTopo = modal.querySelector('#tourFalaTopo');
        const elCabecalhoMascote = modal.querySelector('#tourCabecalhoMascote');
        const elMascoteBox = modal.querySelector('#tourMascoteBox');
        const elFala = modal.querySelector('#tourFalaMascote');
        const elQuadroBox = modal.querySelector('#tourQuadroBox');
        const elExemploImg = modal.querySelector('#tourExemploImg');
        const elExemploCard = modal.querySelector('#tourExemploCard');
        const elQuadroIcone = modal.querySelector('#tourQuadroIcone');
        const elQuadroTitulo = modal.querySelector('#tourQuadroTitulo');
        const elQuadroDetalhe = modal.querySelector('#tourQuadroDetalhe');
        const elLegendaQuadro = modal.querySelector('#tourLegendaQuadro');
        const elTextoFinalBox = modal.querySelector('#tourTextoFinalBox');
        const elTitulo = modal.querySelector('#tourTitulo');
        const elDescricao = modal.querySelector('#tourDescricao');
        const elIndicadores = modal.querySelector('#tourIndicadores');
        const btnAnterior = modal.querySelector('#btnTourAnterior');
        const btnProximo = modal.querySelector('#btnTourProximo');
        const btnPular = modal.querySelector('#btnPularTour');

        function fecharTour() {
            localStorage.setItem(CHAVE_TOUR, 'true');
            modal.style.display = 'none';
            const modalNotif = document.getElementById('modalNotificacao');
            if (modalNotif) {
                modalNotif.classList.remove('hidden');
                if (typeof lucide !== 'undefined') lucide.createIcons();
            }
        }

        function carregarPoseMascote(etapa) {
            const poseAlvo = etapa.imagemMascote || IMAGEM_MASCOTE;
            mascoteImg.classList.remove('hidden');
            mascoteFallback.classList.add('hidden');

            mascoteImg.onload = () => {
                mascoteImg.classList.remove('hidden');
                mascoteFallback.classList.add('hidden');
            };

            mascoteImg.onerror = () => {
                if (mascoteImg.dataset.tentouPadrao !== '1' && IMAGEM_MASCOTE && mascoteImg.src.indexOf(IMAGEM_MASCOTE) === -1) {
                    mascoteImg.dataset.tentouPadrao = '1';
                    mascoteImg.src = IMAGEM_MASCOTE;
                } else {
                    mascoteImg.classList.add('hidden');
                    mascoteFallback.classList.remove('hidden');
                }
            };

            mascoteImg.dataset.tentouPadrao = '0';
            mascoteImg.src = poseAlvo;
        }

        function renderizarEtapa() {
            const etapa = etapasTour[indiceAtual];
            const ehPrimeiraOuUltima = Boolean(etapa.roboCentralizado) || indiceAtual === 0 || indiceAtual === etapasTour.length - 1;
            const ehUltimoQuadro = indiceAtual === etapasTour.length - 1;

            elBadge.textContent = etapa.badge;
            elTitulo.textContent = etapa.titulo;
            elDescricao.textContent = etapa.descricao;

            carregarPoseMascote(etapa);

            if (ehPrimeiraOuUltima) {
                elFalaTopoBox.classList.remove('hidden');
                elFalaTopo.textContent = `"${etapa.falaMascote}"`;

                elCabecalhoMascote.className = 'flex items-center justify-center py-2';
                elMascoteBox.className = 'w-44 h-44 shrink-0 flex items-center justify-center text-5xl transition-all';
                elFala.classList.add('hidden');

                elQuadroBox.classList.add('hidden');
                elTextoFinalBox.className = 'space-y-1.5 text-center';
            } else {
                elFalaTopoBox.classList.add('hidden');
                elFalaTopo.textContent = '';

                elCabecalhoMascote.className = 'flex items-center gap-3.5 py-1';
                elMascoteBox.className = 'w-28 h-28 shrink-0 flex items-center justify-center text-4xl transition-all';
                elFala.classList.remove('hidden');
                elFala.textContent = `"${etapa.falaMascote}"`;

                elQuadroBox.classList.remove('hidden');
                elTextoFinalBox.className = 'space-y-1.5';

                elLegendaQuadro.textContent = etapa.legendaQuadro || '';
                elQuadroIcone.textContent = etapa.iconeQuadro || '🚐';
                elQuadroTitulo.textContent = etapa.tituloQuadro || '';
                elQuadroDetalhe.textContent = etapa.detalheQuadro || '';

                if (etapa.imagemExemplo) {
                    elExemploImg.onload = () => {
                        elExemploImg.classList.remove('hidden');
                        elExemploCard.classList.add('hidden');
                    };
                    elExemploImg.onerror = () => {
                        elExemploImg.classList.add('hidden');
                        elExemploCard.classList.remove('hidden');
                    };
                    elExemploImg.src = etapa.imagemExemplo;
                } else {
                    elExemploImg.removeAttribute('src');
                    elExemploImg.classList.add('hidden');
                    elExemploCard.classList.remove('hidden');
                }
            }

            btnAnterior.style.display = indiceAtual === 0 ? 'none' : 'inline-flex';
            btnProximo.textContent = ehUltimoQuadro ? 'Vamos lá começar a usar o app!' : 'Próximo';

            elIndicadores.innerHTML = etapasTour.map((_, idx) => {
                const ativo = idx === indiceAtual;
                return `<span class="h-1.5 rounded-full transition-all ${ativo ? 'w-6 bg-amber-400' : 'w-1.5 bg-zinc-700'}"></span>`;
            }).join('');
        }

        btnAnterior.addEventListener('click', () => {
            if (indiceAtual > 0) {
                indiceAtual--;
                renderizarEtapa();
            }
        });

        btnProximo.addEventListener('click', () => {
            if (indiceAtual < etapasTour.length - 1) {
                indiceAtual++;
                renderizarEtapa();
            } else {
                fecharTour();
            }
        });

        btnPular.addEventListener('click', fecharTour);

        window.abrirTourVigiVan = () => {
            indiceAtual = 0;
            renderizarEtapa();
            modal.style.display = 'flex';
        };

        if (!localStorage.getItem(CHAVE_TOUR)) {
            const modalNotif = document.getElementById('modalNotificacao');
            if (modalNotif) modalNotif.classList.add('hidden');
            window.abrirTourVigiVan();
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        const pagina = window.location.pathname.split('/').pop() || 'index.html';
        if (pagina === 'painel.html' || document.getElementById('modalBoasVindas')) {
            criarModalTour();
        }
    });
})();

// Tela instantânea de "Sem Internet" com o mascote Viko e aviso quando a conexão voltar
(() => {
    const MIDIA_OFFLINE = 'viko9.gif';
    const MIDIA_ONLINE = 'viko10.gif';
    let estavaOffline = !navigator.onLine;
    let timerToastOnline = null;

    function mostrarAvisoVoltouInternet() {
        const shell = document.querySelector('.app-mobile-shell') || document.body;
        let toast = document.getElementById('vigivanToastOnline');

        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'vigivanToastOnline';
            toast.style.cssText = `
                position: fixed;
                top: 64px;
                left: 50%;
                transform: translateX(-50%);
                width: calc(100% - 32px);
                max-width: 380px;
                background: #18181b;
                border: 1.5px solid rgba(52, 211, 153, 0.55);
                border-radius: 20px;
                padding: 10px 14px;
                box-shadow: 0 18px 40px rgba(0, 0, 0, 0.85);
                z-index: 9999;
                display: none;
                align-items: center;
                gap: 10px;
                color: #f4f4f5;
            `;
            toast.innerHTML = `
                <img src="${MIDIA_ONLINE}" alt="Viko online" style="width: 42px; height: 42px; object-fit: contain; flex-shrink: 0;" onerror="this.onerror=null;this.src='viko.png'">
                <div style="text-align: left; min-width: 0; flex: 1;">
                    <div style="font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; color: #34d399;">Conexão Restaurada</div>
                    <div style="font-size: 12px; font-weight: 700; color: #ffffff;">A internet voltou! O Viko já reconectou.</div>
                </div>
            `;
            shell.appendChild(toast);
        }

        toast.style.display = 'flex';
        clearTimeout(timerToastOnline);
        timerToastOnline = setTimeout(() => {
            toast.style.display = 'none';
        }, 3500);
    }

    function garantirOverlayOffline() {
        const shell = document.querySelector('.app-mobile-shell') || document.body;
        let overlay = document.getElementById('vigivanOverlayOffline');

        if (!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'vigivanOverlayOffline';
            overlay.style.cssText = `
                position: fixed;
                top: 0;
                bottom: 0;
                left: 50%;
                transform: translateX(-50%);
                width: 100%;
                max-width: 430px;
                background: rgba(9, 9, 11, 0.96);
                backdrop-filter: blur(8px);
                z-index: 9998;
                display: none;
                align-items: center;
                justify-content: center;
                padding: 20px;
                box-sizing: border-box;
            `;
            if (window.innerWidth <= 430) {
                overlay.style.left = '0';
                overlay.style.transform = 'none';
                overlay.style.maxWidth = '100%';
            }

            overlay.innerHTML = `
                <div style="width: 100%; background: #18181b; border: 1.5px solid rgba(251, 191, 36, 0.35); border-radius: 28px; padding: 24px 20px; text-align: center; color: #f4f4f5; box-shadow: 0 25px 60px rgba(0, 0, 0, 0.9);">
                    <img src="${MIDIA_OFFLINE}" alt="Sem internet" style="width: 112px; height: 112px; object-fit: contain; margin: 0 auto 12px auto;" onerror="this.onerror=null;this.src='viko.png'">
                    <div style="font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.16em; color: #fbbf24; margin-bottom: 6px;">Modo Offline</div>
                    <h3 style="margin: 0 0 8px 0; font-size: 18px; font-weight: 800; color: #ffffff;">Sem conexão com a internet</h3>
                    <p style="margin: 0 0 18px 0; font-size: 12px; line-height: 1.5; color: #a1a1aa;">Verifique seu Wi-Fi ou dados móveis. Assim que a conexão voltar, o VigiVan reconecta automaticamente.</p>
                    <button type="button" id="btnTentarReconectar" style="width: 100%; background: #fbbf24; color: #09090b; font-weight: 800; font-size: 12px; padding: 12px 16px; border: none; border-radius: 14px; cursor: pointer;">
                        Tentar Novamente
                    </button>
                </div>
            `;
            shell.appendChild(overlay);

            overlay.querySelector('#btnTentarReconectar').addEventListener('click', () => {
                atualizarEstadoConexao();
            });
        }

        return overlay;
    }

    function atualizarEstadoConexao() {
        const offlineAtual = !navigator.onLine;
        const overlay = garantirOverlayOffline();

        if (offlineAtual) {
            overlay.style.display = 'flex';
            estavaOffline = true;
        } else {
            overlay.style.display = 'none';
            if (estavaOffline) {
                mostrarAvisoVoltouInternet();
            }
            estavaOffline = false;
        }
    }

    window.addEventListener('online', atualizarEstadoConexao);
    window.addEventListener('offline', atualizarEstadoConexao);
    document.addEventListener('DOMContentLoaded', atualizarEstadoConexao);
})();