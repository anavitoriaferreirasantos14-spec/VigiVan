const MAX_VANS = 6;

        document.addEventListener('DOMContentLoaded', () => {
            if (typeof lucide !== 'undefined') lucide.createIcons();
            carregarInputsVans();
            carregarOutrasConfiguracoes();
        });

        function mascaraPlaca(input) {
            input.value = input.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 7);
        }

        function carregarInputsVans() {
            const container = document.getElementById('containerInputsVans');
            container.innerHTML = '';

            let vansDetalhadas = JSON.parse(localStorage.getItem('frotaDetalhadaVigiVan')) || [
                { placa: 'ABC1D23', motorista: 'Tio Carlos' },
                { placa: 'XYZ9K87', motorista: 'Tia Ana' }
            ];

            vansDetalhadas.forEach((item, index) => {
                let html = `
                    <div class="grid grid-cols-1 sm:grid-cols-12 gap-2 p-3 bg-black/40 border border-zinc-800 rounded-xl items-center" id="vanRow_${index}">
                        <div class="sm:col-span-4">
                            <label class="block text-[10px] text-zinc-400 mb-1">Van 0${index + 1} - Placa</label>
                            <input type="text" id="vanPlaca_${index}" maxlength="7" oninput="mascaraPlaca(this)" value="${item.placa}" placeholder="ABC1D23" class="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs font-mono text-amber-400 uppercase focus:outline-none focus:ring-2 focus:ring-amber-500">
                        </div>
                        <div class="sm:col-span-6">
                            <label class="block text-[10px] text-zinc-400 mb-1">Motorista Responsável</label>
                            <input type="text" id="vanMot_${index}" value="${item.motorista || ''}" placeholder="Nome do motorista" class="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-amber-500">
                        </div>
                        <div class="sm:col-span-2 flex items-end h-full pt-4 sm:pt-0">
                            <button onclick="removerVan(${index})" title="Remover Veículo" class="w-full bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 p-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1 transition-all cursor-pointer">
                                <i data-lucide="trash-2" class="w-4 h-4"></i> <span class="sm:hidden">Remover</span>
                            </button>
                        </div>
                    </div>
                `;
                container.innerHTML += html;
            });

            if (typeof lucide !== 'undefined') lucide.createIcons();
        }

        function adicionarNovoCarro() {
            let vansDetalhadas = obterVansDaTela();
            if (vansDetalhadas.length >= MAX_VANS) {
                alert("⚠️ O limite máximo é de 6 veículos na frota.");
                return;
            }
            vansDetalhadas.push({ placa: '', motorista: '' });
            localStorage.setItem('frotaDetalhadaVigiVan', JSON.stringify(vansDetalhadas));
            carregarInputsVans();
        }

        function removerVan(index) {
            let vansDetalhadas = obterVansDaTela();
            if (vansDetalhadas.length <= 1) {
                alert("⚠️ Sua frota precisa ter pelo menos 1 veículo cadastrado.");
                return;
            }
            vansDetalhadas.splice(index, 1);
            localStorage.setItem('frotaDetalhadaVigiVan', JSON.stringify(vansDetalhadas));
            carregarInputsVans();
        }

        function obterVansDaTela() {
            const container = document.getElementById('containerInputsVans');
            const totalRows = container.children.length;
            let lista = [];

            for (let i = 0; i < totalRows; i++) {
                const placaInput = document.getElementById(`vanPlaca_${i}`);
                const motInput = document.getElementById(`vanMot_${i}`);
                if (placaInput && motInput) {
                    lista.push({
                        placa: placaInput.value.trim().toUpperCase(),
                        motorista: motInput.value.trim()
                    });
                }
            }
            return lista;
        }

        function salvarTodasConfiguracoes() {
            let vansDetalhadas = obterVansDaTela();
            let novasPlacas = [];
            let estadoFrota = JSON.parse(localStorage.getItem('estadoFrotaVigiVan')) || {};
            let novoEstado = {};

            for (let i = 0; i < vansDetalhadas.length; i++) {
                let placaVal = vansDetalhadas[i].placa;

                if (placaVal !== '') {
                    if (placaVal.length !== 7) {
                        alert(`⚠️ A placa da Van 0${i + 1} ("${placaVal}") deve ter exatamente 7 caracteres!`);
                        return;
                    }
                    novasPlacas.push(placaVal);
                    novoEstado[placaVal] = estadoFrota[placaVal] || { ligado: false, emergencia: false };
                }
            }

            if (novasPlacas.length === 0) {
                alert("⚠️ Cadastre pelo menos uma van com placa válida.");
                return;
            }

            localStorage.setItem('frotaPlacasVigiVan', JSON.stringify(novasPlacas));
            localStorage.setItem('frotaDetalhadaVigiVan', JSON.stringify(vansDetalhadas));
            localStorage.setItem('estadoFrotaVigiVan', JSON.stringify(novoEstado));
            localStorage.setItem('placaVan', novasPlacas[0]);

            const configHardware = {
                sensibilidade: document.getElementById('rangeSensibilidade').value,
                tempoArme: document.getElementById('selectTempoArme').value,
                sirene: document.getElementById('checkSirene').checked,
                whatsapp: document.getElementById('checkWhatsapp').checked,
                nomeEmergencia: document.getElementById('inputNomeEmergencia').value,
                telEmergencia: document.getElementById('inputTelEmergencia').value
            };
            localStorage.setItem('configVigiVanHardware', JSON.stringify(configHardware));

            alert(`✅ Frota atualizada com sucesso! Veículos ativos: ${novasPlacas.length}.`);
            window.location.href = 'painel.html';
        }