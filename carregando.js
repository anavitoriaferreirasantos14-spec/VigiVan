// Mantém a tela escura até o layout estar montado
(() => {
    const raiz = document.documentElement;
    raiz.classList.add('carregando');

    const estilo = document.createElement('style');
    estilo.textContent = `
        html.carregando { background: #09090b; }
        html.carregando body { visibility: hidden; }
    `;
    document.head.appendChild(estilo);

    const mostrar = () => raiz.classList.remove('carregando');

    // espera os outros scripts montarem a tela
    document.addEventListener('DOMContentLoaded', () => setTimeout(mostrar));

    // segurança: nunca deixa a tela escura por mais de 4 segundos
    setTimeout(mostrar, 4000);
})();