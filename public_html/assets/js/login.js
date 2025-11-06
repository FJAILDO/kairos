// login.js

function exibirFormularioCadastroSenha() {
    const loginForm = document.getElementById("loginForm");
    const cadastroForm = document.getElementById("cadastroSenhaContainer");
    const username = document.getElementById("username");

    if (loginForm && cadastroForm && username) {
        loginForm.style.display = "none";
        cadastroForm.style.display = "block";
        document.getElementById("usuarioCadastro").value = username.value;
    }
}


function voltarParaLogin() {
    document.getElementById("loginForm").style.display = "block";
    document.getElementById("cadastroSenhaContainer").style.display = "none";
}

// Eventos ao carregar a página
document.addEventListener("DOMContentLoaded", () => {
    const loginForm = document.getElementById("loginForm");
    const linkVoltarLogin = document.getElementById("linkVoltarLogin");
    const senhaForm = document.getElementById("cadastroSenhaForm");
    const linkNovaSenha = document.getElementById("linkNovaSenha");
    const senhaContainer = document.getElementById("cadastroSenhaContainer");
    const mensagemLogin = document.getElementById("mensagemLogin");

    // 👉 Mostrar formulário de cadastro de nova senha
    if (linkNovaSenha) {
        linkNovaSenha.addEventListener("click", async (e) => {
            e.preventDefault();

            const formData = new FormData(loginForm);
            const username = formData.get("username")?.trim();
            const password = formData.get("password")?.trim();

            if (!username || !password) {
                showAlert("Informe login e senha antes de cadastrar nova senha.", false);
                return;
            }

            try {
                const response = await fetch(loginForm.action, {
                    method: loginForm.method,
                    body: formData
                });

                const json = await response.json();

                if (json.sucesso) {
                    // Login bem-sucedido → redireciona para formulário de nova senha
                    window.location.href = "redefinirSenhas.php";
                } else {
                    showAlert(json.erro || "Erro ao autenticar.", false);
                }

            } catch (err) {
                showAlert("Erro de comunicação com o servidor: " + err.message, false);
            }
        });
    }


    // 👉 Voltar para tela de login
    if (linkVoltarLogin && senhaContainer && loginForm) {
        linkVoltarLogin.addEventListener("click", (e) => {
            e.preventDefault();
            senhaContainer.style.display = "none";
            loginForm.style.display = "block";
            if (mensagemLogin) mensagemLogin.textContent = "";
        });
    }

    // 👉 Submissão do formulário de login
    if (loginForm) {
        loginForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            const formData = new FormData(loginForm);

            if (mensagemLogin) {
                mensagemLogin.textContent = "";
                mensagemLogin.className = "mt-3 text-center";
            }

            try {
                const response = await fetch(loginForm.action, {
                    method: loginForm.method,
                    body: formData
                });

                const json = await response.json();
                console.log("Resposta do servidor:", json); 

                if (json.success) {
                    // 👉 Verifica se a senha é temporária
                    const tipoUsuario = json.tipo;
                    const agora = new Date();
                    const dia = String(agora.getDate()).padStart(2, '0');
                    const hora = String(agora.getHours()).padStart(2, '0');
                    const username = String(formData.get("username"));
                    const password = String(formData.get("password")); // ✅ Correção aqui
                    const senhaTemporaria = `G-@${username.substring(0, 5)}${dia}${hora}`;

                    if (password === senhaTemporaria) {
                        window.location.href = "redefinirSenhas.php";
                        return;
                    }

                    // Dependendo do tipo, redireciona para diferentes páginas
                    if (tipoUsuario === 1) {
                        // Usuário do tipo 1, redireciona para a página A
                        window.location.href = "/home_paciente.html"; // Exemplo para paciente
                    } else if (tipoUsuario === 2) {
                        // Usuário do tipo 2, redireciona para a página B (ex: médico)
                        window.location.href = "/home_medico.html"; // Exemplo para médico
                    } else {
                        // permanece na página de login.
                        window.location.href = "/login.php"; // Exemplo de página padrão
                    }

                } else if (mensagemLogin) {
                    mensagemLogin.textContent = json.erro || "Erro ao fazer login.";
                    mensagemLogin.classList.add("text-danger");
                    showAlert(json.erro || "Erro ao fazer login.", false);
                }

            } catch (err) {
                if (mensagemLogin) {
                    mensagemLogin.textContent = "Erro de comunicação com o servidor: " + err.message;
                    mensagemLogin.classList.add("text-danger");
                }
            }
        });
    }

});

