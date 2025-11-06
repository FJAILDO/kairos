// Função para carregar cabeçalho, barra de ferramentas e rodapé
function carregarComponentes() {
    // Carregar o cabeçalho
    fetch('/header.html')
        .then(response => response.text())
        .then(data => {
            const headerElement = document.getElementById('header');
            if (headerElement) {
                headerElement.innerHTML = data;
                const sairBtn = headerElement.querySelector('#sairBtn');
                if (sairBtn) {
                    sairBtn.addEventListener('click', function () {
                        window.location.href = '/index.html';  // Ajuste o caminho conforme necessário
                    });
                }
            }
        })
        .catch(err => {
            console.error('Erro ao carregar o cabeçalho:', err);
            alert('Erro ao carregar o cabeçalho.'); // Exibe uma mensagem para o usuário
        });

    // Carregar o conteúdo de tool_bar.html
    fetch('/tool_bar2.html')  // Caminho para o arquivo tool_bar.html
        .then(response => response.text())
        .then(data => {
            const toolBarElement = document.getElementById('toolBar-container');
            if (toolBarElement) {
                toolBarElement.innerHTML = data;
                dropdown_home_paciente(); // Chama a função que configura o dropdown específico para Home Paciente
            }
        })
        .catch(err => {
            console.error('Erro ao carregar a barra de ferramentas:', err);
            alert('Erro ao carregar a barra de ferramentas.'); // Mensagem de erro
        });

    // Carregar o rodapé
    fetch('/footer.html')
        .then(response => response.text())
        .then(data => {
            const footerElement = document.getElementById('footer');
            if (footerElement) {
                footerElement.innerHTML = data;
            }
        })
        .catch(err => {
            console.error('Erro ao carregar o rodapé:', err);
            alert('Erro ao carregar o rodapé.'); // Exibe uma mensagem para o usuário
        });
}

// Função para inicializar o formulário de cadastro
function carregarCadastroPacienteJS() {
    const formCadastro = document.getElementById('formCadastroPaciente');

    if (formCadastro) {
        // Manipula o evento de submissão do formulário
        formCadastro.addEventListener('submit', (e) => {
            e.preventDefault(); // Impede o envio padrão do formulário

            // Coletar os dados do formulário
            const pacienteData = new FormData(formCadastro);

            const pacienteInfo = {
                nome: pacienteData.get('nome'),
                data_nascimento: pacienteData.get('data_nascimento'),
                cpf: pacienteData.get('cpf'),
                email: pacienteData.get('email'),
                telefone: pacienteData.get('telefone'),
                cep: pacienteData.get('cep'),
                logradouro: pacienteData.get('logradouro'),
                bairro: pacienteData.get('bairro'),
                cidade: pacienteData.get('cidade'),
                estado: pacienteData.get('estado'),
                latitude: pacienteData.get('latitude'),
                longitude: pacienteData.get('longitude'),
                tem_whatsapp: pacienteData.get('tem_whatsapp') === 'on',
                autoriza_mensagem_ativa: pacienteData.get('autoriza_mensagem_ativa') === 'on'
            };

            // Exemplo de como você pode enviar os dados para a API (se necessário)
            console.log('Dados do paciente para envio:', pacienteInfo);
        });
    }

    // Consultar o CEP e preencher os dados do endereço
    document.getElementById('consultarCepBtn').addEventListener('click', () => {
        const cep = document.getElementById('cep').value.replace(/\D/g, ''); // Limpa caracteres não numéricos
        if (cep.length === 8) {
            fetch(`https://viacep.com.br/ws/${cep}/json/`)
                .then(response => response.json())
                .then(data => {
                    if (data.erro) {
                        alert('CEP não encontrado.');
                    } else {
                        // Preencher os campos com os dados retornados
                        document.getElementById('logradouro').value = data.logradouro;
                        document.getElementById('bairro').value = data.bairro;
                        document.getElementById('cidade').value = data.localidade;
                        document.getElementById('estado').value = data.uf;

                        // Consultar latitude e longitude com base no endereço completo
                        const enderecoCompleto = `${data.logradouro}, ${data.bairro}, ${data.localidade} - ${data.uf}`;
                        consultarGeolocalizacao(enderecoCompleto);
                    }
                })
                .catch(err => {
                    console.error('Erro ao consultar o CEP:', err);
                    alert('Erro ao consultar o CEP');
                });
        } else {
            alert('Por favor, insira um CEP válido.');
        }
    });

    // Função para consultar a latitude e longitude do endereço completo
    function consultarGeolocalizacao(endereco) {
        const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(endereco)}&key=YOUR_GOOGLE_MAPS_API_KEY`;

        fetch(url)
            .then(response => response.json())
            .then(data => {
                if (data.status === 'OK') {
                    const lat = data.results[0].geometry.location.lat;
                    const lng = data.results[0].geometry.location.lng;

                    // Preencher os campos de latitude e longitude
                    document.getElementById('latitude').value = lat;
                    document.getElementById('longitude').value = lng;
                } else {
                    alert('Não foi possível obter a geolocalização.');
                }
            })
            .catch(err => {
                console.error('Erro ao consultar a geolocalização:', err);
                alert('Erro ao consultar a geolocalização');
            });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    carregarComponentes(); // Carregar o cabeçalho, toolbar e footer
    carregarCadastroPacienteJS(); // Carregar o formulário de cadastro do paciente
});
