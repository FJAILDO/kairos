document.addEventListener("DOMContentLoaded", () => {
    const senhaForm = document.getElementById("cadastroSenhaForm");

    if (senhaForm) {
        senhaForm.addEventListener("submit", async (e) => {
            e.preventDefault();

            const formData = new FormData(senhaForm);
            const novaSenha = formData.get("novaSenha");
            const confirmarSenha = formData.get("confirmarSenha");

            // ✅ Validação: senhas iguais
            if (novaSenha !== confirmarSenha) {
                showAlert("As senhas não coincidem.", false);
                return;
            }

            // ✅ Validação: senha forte
            const senhaForteRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;
            const mensagemErro = "❌ A senha deve ter no mínimo 8 caracteres, incluindo letra minúscula, maiúscula, número e caractere especial.";

            if (!senhaForteRegex.test(novaSenha)) {
                showAlert(mensagemErro, false);
                return;
            }


            try {
                const response = await fetch(senhaForm.action, {
                    method: senhaForm.method,
                    body: formData
                });

                const text = await response.text();
                const cleaned = text.replace(/^\uFEFF/, '');

                const json = JSON.parse(cleaned);

                if (json.sucesso) {
                    showAlert("Senha atualizada com sucesso. Redirecionando...", true);
                    setTimeout(() => window.location.href = "login.php", 2000);
                } else {
                    showAlert(json.erro || "Erro ao redefinir senha.", false);
                }
            } catch (err) {
                showAlert("Erro de comunicação com o servidor: " + err.message, false);
            }
        });
    }

});

console.log('redevinir Senha v.48')
