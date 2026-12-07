function validarEEnviar(e) {
            e.preventDefault();
            const senha = document.getElementById('senha').value;
            const confirma = document.getElementById('confirmaSenha').value;

            if (senha !== confirma) {
                alert("As senhas não coincidem! Por favor, verifique.");
                return;
            }

            const nome = document.getElementById('nome').value;
            localStorage.setItem('nomeMotorista', nome);

            // Força a navegação direta para o painel
            window.location.replace("painel.html");
        }