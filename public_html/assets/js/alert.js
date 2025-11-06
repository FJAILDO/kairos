// Função para lidar com a resposta do servidor
function handleServerResponse(response) {
    return response.text().then(text => {
        console.log('Resposta do servidor (texto bruto):', text); // Log da resposta como texto bruto

        // Remover caracteres indesejados, incluindo BOM
        const cleanedText = text.replace(/^\uFEFF/, '');

        try {
            const data = JSON.parse(cleanedText);
            console.log('Resposta do servidor (JSON):', data); // Log da resposta como JSON
            if (data.erro) {
                showAlert(data.erro, false);
            } else if (data.sucesso) {
                // Só mostra alertas de sucesso se não for a página de login (index.html)
                if (!window.location.pathname.endsWith("index.html")) {
                    showAlert(data.sucesso, true);
                }
            }

        } catch (error) {
            console.error('Erro ao analisar JSON:', error.message); // Exibe o erro no console do navegador
            showAlert('Erro ao conectar com o servidor: ' + error.message, false);
        }
    }).catch(error => {
        console.error('Erro ao conectar com o servidor:', error.message); // Exibe o erro no console do navegador
        showAlert('Erro ao conectar com o servidor: ' + error.message, false);
    });
}

// Função para enviar o formulário
function submitForm(event) {
    event.preventDefault();
    const form = event.target;

    // Exibir os valores no console do navegador
    const formData = new FormData(form);
    formData.forEach((value, key) => {
        console.log(key + ': ' + value);
    });

    fetch(form.action, {
        method: form.method,
        body: formData
    }).then(handleServerResponse)
        .catch(error => {
            console.error('Erro ao enviar o formulário:', error.message); // Exibe o erro no console do navegador
            showAlert('Erro ao enviar o formulário: ' + error.message, false);
        });
}


document.addEventListener('DOMContentLoaded', function () {

    const redefinirSenhaForm = document.getElementById('cadastroSenhaForm');
    if (redefinirSenhaForm) redefinirSenhaForm.addEventListener('submit', submitForm);
});

// 🔧 `showAlert` robusto: fallback se SweetAlert2 não estiver disponível
function showAlert(mensagem, sucesso = true, logUrl = null) {
    // Se SweetAlert2 não carregou, usa alert() e retorna
    if (typeof Swal === 'undefined') {
        console.warn('SweetAlert2 não carregado; usando alert() de fallback.');
        alert(mensagem);
        if (logUrl) window.open(logUrl, '_blank');
        return;
    }

    const options = {
        icon: sucesso ? 'success' : 'error',
        title: sucesso ? '✅ Sucesso' : '❌ Erro',
        html: mensagem,
        confirmButtonText: 'OK',
        confirmButtonColor: '#3085d6',
    };

    if (logUrl) {
        options.showCancelButton = true;
        options.cancelButtonText = '📄 Ver log';
        options.cancelButtonColor = '#6c757d';
    }

    Swal.fire(options).then((result) => {
        const dismissedByCancel = result.dismiss === (Swal.DismissReason && Swal.DismissReason.cancel);
        if (dismissedByCancel && logUrl) {
            // Fecha modal de importação se existir e se for erro
            if (!sucesso) {
                // 🔧 Protege caso Bootstrap não esteja disponível nesta página
                if (typeof bootstrap !== 'undefined') {
                    const el = document.getElementById("modalImportarXlsx");
                    if (el) {
                        const modal = bootstrap.Modal.getInstance(el) || new bootstrap.Modal(el);
                        modal.hide();
                    }
                }
            }
            window.open(logUrl, '_blank');
        }
    });
}