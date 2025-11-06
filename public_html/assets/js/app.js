// ============================= HELPERS GERAIS ==========================================
function formatCep(cep) {
    if (!cep) return '';
    const s = String(cep).replace(/\D/g, '').padStart(8, '0');
    return s.replace(/(\d{5})(\d{3})/, '$1-$2');
}

function formatHora(h) {
    const m = String(h).match(/^(\d{2}):(\d{2})/);
    return m ? `${m[1]}:${m[2]}` : (h || '');
}

function formatDataBR(d) {
    const m = String(d).match(/^(\d{4})-(\d{2})-(\d{2})$/);
    return m ? `${m[3]}/${m[2]}/${m[1]}` : (d || '');
}

// ============================= LISTENERS ==========================================


document.addEventListener("DOMContentLoaded", function () {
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
    fetch('/tool_bar.html')  // Caminho para o arquivo tool_bar.html
        .then(response => response.text())
        .then(data => {
            const toolBarElement = document.getElementById('toolBar-container');
            if (toolBarElement) {
                toolBarElement.innerHTML = data;
                carregarDadosUsuario();  // Chama a função para carregar os dados do usuário após injetar o conteúdo

                // Chamar a função que configura o dropdown específico para Home Paciente
                dropdown_home_paciente();  // Chama a função modularizada para o dropdown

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

    // Função para carregar os dados do usuário
    function carregarDadosUsuario() {
        fetch('/src/api/get_dados_usuario.php')
            .then(response => response.json())
            .then(data => {
                if (data.ok) {
                    const nomeUsuario = data.paciente.nome;  // Nome do usuário recuperado da sessão
                    const usuarioNomeElement = document.getElementById('nomeUsuario');  // ID onde o nome será exibido
                    if (usuarioNomeElement) {
                        // Substituir o texto no elemento HTML com o nome do usuário
                        usuarioNomeElement.textContent = `${nomeUsuario}`;  // Exibe o nome do usuário
                    }
                } else {
                    console.error('Erro ao buscar os dados do usuário:', data.mensagem);
                    alert('Erro ao buscar os dados do usuário.'); // Mensagem de erro
                }
            })
            .catch(err => {
                console.error('Erro ao buscar os dados do usuário:', err);
                alert('Erro ao buscar os dados do usuário.'); // Mensagem de erro
            });
    }

    // === 2. Saudação e data/hora ===
    function updateGreeting() {
        const greetingElement = document.getElementById('greeting');
        const dateTimeElement = document.getElementById('date-time');

        if (!greetingElement || !dateTimeElement) return;

        const now = new Date();
        const hours = now.getHours();
        const dayOfWeek = now.toLocaleString('pt-BR', { weekday: 'long' });
        const date = now.toLocaleDateString('pt-BR');
        const time = now.toLocaleTimeString('pt-BR');

        let greeting = '';
        if (hours >= 5 && hours < 12) {
            greeting = 'Bom dia';
        } else if (hours >= 12 && hours < 18) {
            greeting = 'Boa tarde';
        } else {
            greeting = 'Boa noite';
        }

        greetingElement.textContent = `${greeting},`;
        dateTimeElement.textContent = `${dayOfWeek}, ${date} - ${time}`;
    }

    updateGreeting();
    setInterval(updateGreeting, 1000); // Atualiza a cada segundo
});


// Função para carregar os sintomas
async function carregarSintomas() {
    const selectSintomas = document.getElementById('selectSintomas');
    const url = '/src/api/get_sintomas.php?all=1&limit=500';
    try {
        const res = await fetch(url);
        const data = await res.json();
        const lista = Array.isArray(data) ? data : [];

        if (window.$?.fn?.select2) {
            const $sel = $(selectSintomas);
            // Remover a instância atual do Select2 (se existir)
            $sel.select2('destroy');

            // Limpar opções e adicionar nova lista
            $sel.empty();
            $sel.append(new Option('', '', false, false)); // Placeholder

            lista.forEach(item => {
                const opt = new Option(item.sintoma, String(item.id), false, false);
                $sel.append(opt);
            });

            // Reinicializa o Select2
            $sel.select2();
            $sel.val(null).trigger('change'); // Garantir que o valor esteja resetado

        } else {
            // Se Select2 não estiver disponível, fallback para seleção padrão
            selectSintomas.innerHTML = '';
            lista.forEach(item => {
                const opt = document.createElement('option');
                opt.value = item.id;
                opt.textContent = item.sintoma;
                selectSintomas.appendChild(opt);
            });
        }
    } catch (e) {
        console.error('Erro ao carregar sintomas:', e);
    }
}

// Função para carregar os especialistas no select
function carregarEspecialidades() {
    const selectEspecialista = document.getElementById('selectEspecialista');

    // Limpar o select antes de carregar os novos valores
    selectEspecialista.innerHTML = '<option value="">Selecione...</option>';

    // Fazer a chamada para a API para obter os especialistas
    fetch('/src/api/get_especialistas.php')
        .then(response => response.json())
        .then(data => {
            if (data.ok) {
                // Preencher o select com as opções dos especialistas
                data.especialistas.forEach(especialista => {
                    const option = document.createElement('option');
                    option.value = especialista.id;  // Usar o id como value
                    option.textContent = especialista.especialista;  // Nome do especialista
                    selectEspecialista.appendChild(option);
                });
            } else {
                console.error('Erro ao carregar especialistas:', data.mensagem);
            }
        })
        .catch(error => {
            console.error('Erro na requisição:', error);
        });
}

// Chamar a função quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', carregarEspecialidades);


// ==============  Função para configurar o dropdown para a página Home Paciente   ==================================== //

function dropdown_home_paciente() {
    const toolBarElement = document.getElementById('toolBar-container');

    if (!toolBarElement) return; // Se não encontrar o elemento, sai da função.

    // Selecionando o ícone de hambúrguer e o dropdown
    const hamburgerIcon = toolBarElement.querySelector('#hamburger-icon');
    const dropdownContainer = toolBarElement.querySelector('#dropdown-container');

    if (!hamburgerIcon || !dropdownContainer) {
        console.error("Erro: Ícone do hambúrguer ou dropdown-container não encontrado.");
        return; // Garantir que o código só continue se os elementos forem encontrados
    }

    // Conteúdo do dropdown específico para Home Paciente
    const dropdownContent = `
        <div class="dropdown-content">
            <a href="#" id="agendarConsultas"><span class="icon">&#x1F4C5;</span> Agende-se Consultas</a>
            <div id="consultasSubMenu" class="dropdown-submenu" style="display: none;">
                <a href="#" id="informarSintomas"><span class="icon">&#x1F321;</span> Informar Sintomas</a> <!-- Medidor de temperatura -->
                <a href="#" id="informarEspecialidade"><span class="icon">&#x1F468;&#x200D;&#x2695;&#xFE0F;</span> Informar Especialidade</a> <!-- Médico -->
            </div>
            <a href="#"><span class="icon">&#x1F5D2;</span> Agende-se Exames</a>
            <a href="#"><span class="icon">&#x1F48A;</span> Meus Medicamentos</a> <!-- Pílula de remédio -->
            <a href="#"><span class="icon">&#x1F91D;</span> Meus Compromissos</a> <!-- Aperto de mão -->
            <a href="#"><span class="icon">&#x1F4C8;</span> Meus Resultados de Exame</a> <!-- Gráfico ou lista -->
            <a href="#" id="meuCadastro"><span class="icon">&#x1F4D6;</span> Meu Cadastro</a> <!-- Ícone de livro ou similar -->
        </div>
    `;

    dropdownContainer.innerHTML = dropdownContent; // Injetar conteúdo no dropdown

    // Exibir/ocultar o dropdown quando o hambúrguer for clicado
    hamburgerIcon.addEventListener('click', (e) => {
        e.stopPropagation(); // Impede o evento de propagar
        dropdownContainer.classList.toggle('show');  // Alterna a visibilidade do dropdown
    });

    // Fechar o dropdown ao clicar fora
    document.addEventListener('click', (e) => {
        if (!dropdownContainer.contains(e.target) && !hamburgerIcon.contains(e.target)) {
            dropdownContainer.classList.remove('show');
        }
    });

    // Manipulação do clique na opção "Agende-se Consultas"
    document.getElementById('agendarConsultas').addEventListener('click', (e) => {
        e.preventDefault(); // Evita o comportamento padrão do link

        // Exibir/ocultar o submenu de consultas
        const consultasSubMenu = document.getElementById('consultasSubMenu');
        consultasSubMenu.style.display = consultasSubMenu.style.display === 'none' || consultasSubMenu.style.display === '' ? 'block' : 'none';
    });

    // Manipulação do clique na opção "Informar Sintomas"
    document.getElementById('informarSintomas').addEventListener('click', (e) => {
        e.preventDefault(); // Evita o comportamento padrão do link

        // Fechar o dropdown antes de mostrar o card
        dropdownContainer.classList.remove('show');
        mostrarCardInformarSintomas(); // Chama a função para mostrar o card de sintomas
    });

    // Manipulação do clique na opção "Informar Especialidade"
    document.getElementById('informarEspecialidade').addEventListener('click', (e) => {
        e.preventDefault(); // Evita o comportamento padrão do link

        // Fechar o dropdown antes de mostrar o card
        dropdownContainer.classList.remove('show');
        mostrarCardInformarEspecialidade(); // Chama a função para mostrar o card de especialidade
    });

    // Manipulação do clique na opção "Meu Cadastro"
    document.getElementById('meuCadastro').addEventListener('click', () => {
        window.location.href = '/cadastro_paciente.html'; // Redireciona para a página de cadastro do paciente
    });

}

// Função para mostrar o card de "Informar Sintomas"
function mostrarCardInformarSintomas() {
    const cardInformarSintomas = document.getElementById('card_informar_sintomas');
    if (cardInformarSintomas) {
        cardInformarSintomas.style.display = 'block';  // Torna o card visível
        carregarSintomas(); // Carrega os sintomas novamente
        alternarClassesEPosicionar(null, 'card_informar_sintomas', ['card_informar_especialidade', 'card_agendar_consulta']);
    }
}

// Função para carregar o card de Informar Especialidade (nova)
function mostrarCardInformarEspecialidade() {
    const cardInformarEspecialidade = document.getElementById('card_informar_especialidade');
    if (cardInformarEspecialidade) {
        cardInformarEspecialidade.style.display = 'block';  // Torna o card visível
        carregarEspecialidades(); // Carrega os sintomas novamente
        alternarClassesEPosicionar(null, 'card_informar_especialidade', ['card_informar_sintomas', 'card_agendar_consulta']);
    }
}

// Adicionar o evento de clique no span de fechar de todos os cards
document.addEventListener('DOMContentLoaded', () => {
    // Seleciona todos os spans de fechar na página
    const closeButtons = document.querySelectorAll('.close-card');

    closeButtons.forEach(button => {
        // Adiciona um evento de clique para esconder o card
        button.addEventListener('click', (e) => {
            const cardId = e.target.getAttribute('data-card-id'); // Obtém o ID do card que está sendo fechado
            fecharCard(cardId); // Chama a função para esconder o card
        });
    });
});


// Função para fechar o card
function fecharCard(cardId) {
    const card = document.getElementById(cardId);
    if (card) {
        limparCamposDoCard(cardId)
        card.style.display = 'none'; // Oculta o card

        // Garante que o botão de fechar fique visível
        const fecharCardSpan = card.querySelector('.close-card');
        if (fecharCardSpan) {
            fecharCardSpan.style.display = 'inline-block'; // Garante que o span de fechar permaneça visível
        }
    }
}

// Função genérica para limpar os campos de qualquer card
function limparCamposDoCard(cardId) {
    const card = document.getElementById(cardId);

    if (!card) return;

    // Não afetar o span de fechamento
    const fecharCardSpan = card.querySelector('.close-card');
    if (fecharCardSpan) {
        fecharCardSpan.style.display = 'inline-block'; // Garante que o span de fechar permaneça visível
    }

    // Limpar todos os inputs dentro do card, exceto o botão de fechar
    const inputs = card.querySelectorAll('input, select, textarea');
    inputs.forEach(input => {
        if (input.type === 'checkbox' || input.type === 'radio') {
            input.checked = false;
        } else if (input.type === 'select-multiple') {
            $(input).val([]).trigger('change');  // Se for Select2
        } else {
            input.value = '';  // Limpar o valor do input
        }
    });

    // Limpar listas dentro do card
    const listas = card.querySelectorAll('ul, ol');
    listas.forEach(lista => {
        lista.innerHTML = '';  // Limpar itens da lista
    });

    // Esconder detalhes, caso existam
    const detalhes = card.querySelectorAll('.detalhes');
    detalhes.forEach(detalhe => {
        detalhe.style.display = 'none';
    });

    // Se houver algum campo específico a ser limpo, pode ser adicionado aqui, conforme necessário
}


function limparLocaisEFecharCard() {

    const cardAgendar = document.getElementById('card_agendar_consulta');

    // Se o card não existe ou não está visível, não faz nada
    if (!cardAgendar || cardAgendar.style.display === 'none') {
        return;
    }

    // Limpar opções de locais disponíveis
    const listaLocais = document.getElementById('locaisList');
    if (listaLocais) {
        listaLocais.innerHTML = ''; // Limpar a lista de locais
    }

    // Limpar detalhes do local selecionado
    const detalhesLocal = document.getElementById('detalhesLocal');
    if (detalhesLocal) {
        detalhesLocal.style.display = 'none'; // Ocultar detalhes do local
    }

    const localSelecionado = document.getElementById('localSelecionado');
    if (localSelecionado) {
        localSelecionado.innerHTML = ''; // Limpar detalhes do local selecionado
    }

    // Ocultar botão Confirmar Agendamento
    const confirmarAgendamentoBtn = document.getElementById('confirmarAgendamentoBtn');
    if (confirmarAgendamentoBtn) {
        confirmarAgendamentoBtn.style.display = 'none'; // Ocultar o botão
    }

    // Fechar o card Agendar Consulta
    cardAgendar.style.display = 'none'; // Ocultar o card
}

// Função para exibir o card e rolar até ele, destacando-o
function alternarClassesEPosicionar(cardChamadorId = null, cardChamadoId, cardsOcultar = null) {
    // Obter o card chamador e o card chamado
    const cardChamador = cardChamadorId ? document.getElementById(cardChamadorId) : null; // Se cardChamadorId for fornecido, busca o card chamador
    const cardChamado = document.getElementById(cardChamadoId);

    if (cardChamado) {

        // 1) O card chamador será ocultado
        if (cardChamador) {
            cardChamador.style.display = 'none'; // Oculta o card chamador
        }

        // garantir que apareça
        cardChamado.style.display = 'block';

        // Limpar qualquer lista dentro do card de agendamento
        limparListaLi(cardChamado);

        // Se cardChamadorId for fornecido, remove o destaque do card chamador
        if (cardChamador) {
            cardChamador.classList.remove('card-destaque'); // Remove o destaque do card chamador
            cardChamador.classList.add('card'); // Restaurar o estilo normal do card chamador        // Limpar qualquer lista dentro do card de agendamento
        limparListaLi(cardChamado);
        }

        // Remover a classe "card" do card chamado
        cardChamado.classList.remove('card');

        // Adicionar a classe "card-destaque" no card chamado
        cardChamado.classList.add('card-destaque');

        // Se houver cards para ocultar, ocultá-los
        if (cardsOcultar && Array.isArray(cardsOcultar)) {
            cardsOcultar.forEach(cardId => {
                const card = document.getElementById(cardId);
                if (card) {
                    card.style.display = 'none'; // Oculta o card
                }
            });
        } else {
            // ajuda no debug se o id vier errado
            console.warn('alternarClassesEPosicionar: card não encontrado ->', cardChamadoId);
        }
    }
}

// Função para limpar as listas dentro do card
function limparListaLi(card) {
    const listas = card.querySelectorAll('ul, ol'); // Seleciona todas as listas (ul ou ol) dentro do card
    listas.forEach(lista => {
        lista.innerHTML = ''; // Limpa todos os itens da lista
    });
}

