// Caminho: /public_html/assets/js/cards/card_agendar.js

// =========================================== AGENDA DO PACIENTE ===================================================== //

export function initCardAgendar() {

    let idAgendaSelecionada = null; // Mova esta linha aqui para o escopo global da função

    // Função para abrir os detalhes ou o card de cancelamento de compromisso
    async function abrirDetalhesOuCancelar(e, local, compromissoExistente) {
        if (compromissoExistente) {
            e.preventDefault();

            // Exibe o card de cancelamento de agendamento
            const cardcancelarAgenda = document.getElementById('card_cancelarCompromisso');
            if (cardcancelarAgenda) {
                cardcancelarAgenda.style.display = 'block'; // Torna o card visível

                // Chama a função que preenche o card de cancelamento com os detalhes do compromisso
                await abrirDetalhesdeCancelar(e, local, compromissoExistente); // Preenche o card com os detalhes

                // Alterna as classes para mostrar o card de cancelamento
                alternarClassesEPosicionar('card_agendar_consulta', 'card_cancelarCompromisso', null);
            }
        } else {
            const listaLocais = document.getElementById('locaisList');
            const detalhesLocal = document.getElementById('detalhesLocal');
            const localSelecionado = document.getElementById('localSelecionado');
            const btnConfirmar = document.getElementById('confirmarAgendamentoBtn');

            listaLocais.querySelectorAll('li').forEach(el => {
                el.setAttribute('aria-pressed', 'false');
            });

            e.target.classList.add('selecionado');
            e.target.setAttribute('aria-pressed', 'true');
            idAgendaSelecionada = parseInt(e.target.dataset.idAgenda, 10) || null;

            if (!detalhesLocal || !localSelecionado) return;
            localSelecionado.innerHTML = `
                <strong>Data:</strong> ${formatDataBR(local.data)}<br>
                <strong>Hora:</strong> ${formatHora(local.horaInicio)}<br>
                <strong>Local:</strong> ${local.nome}<br>
                <strong>Endereço:</strong> ${local.cep || ''}<br>
                <strong>Profissional:</strong> ${local.nomeMedico}
            `;
            detalhesLocal.style.display = 'block';

            if (btnConfirmar) btnConfirmar.disabled = !idAgendaSelecionada;
        }
    }


    try {
        // Função para carregar a agenda do paciente
        //function carregarAgendaPaciente() {
        //    fetch('/src/api/get_agenda_paciente.php')
        //        .then(response => response.json())
        //        .then(data => {
        //            const listaCompromissos = document.getElementById('compromissosList');
        //            const cardCompromissos = document.getElementById('card_informar_compromissos');

        //            listaCompromissos.innerHTML = '';

        //            if (data.ok && data.agenda && data.agenda.length > 0) {
        //                data.agenda.forEach(compromisso => {
        //                    const li = document.createElement('li');
        //                    li.classList.add('compromisso');
        //                    li.innerHTML = `
        //                        <strong>Data:</strong> ${formatDataBR(compromisso.data)} <br>
        //                        <strong>Hora:</strong> ${formatHora(compromisso.horaOcupado)} - ${formatHora(compromisso.horaLivre)} <br>
        //                        <strong>Local:</strong> ${compromisso.LocalAtendimento} <br>
        //                        <strong>Especialidade:</strong> ${compromisso.ComQuem} <br>
        //                        <strong>Nome:</strong> ${compromisso.Nome} <br>
        //                        <hr>
        //                    `;
        //                    listaCompromissos.appendChild(li);
        //                });
        //            } else if (data.mensagem) {
        //                listaCompromissos.innerHTML = `<li><strong>${data.mensagem}</strong></li>`;
        //            } else {
        //                listaCompromissos.innerHTML = `<li><strong>Erro ao carregar a agenda.</strong></li>`;
        //            }

        //            if (cardCompromissos && listaCompromissos.children.length > 0) {
        //                cardCompromissos.style.display = 'block';
        //            } else {
        //                cardCompromissos.style.display = 'none';
        //            }
        //        })
        //        .catch(error => {
        //            console.error('Erro ao carregar a agenda:', error);
        //            alert('Erro ao carregar a agenda');
        //        });
        //}

        //window.onload = carregarAgendaPaciente;

        // Função para carregar a agenda do paciente com base na opção escolhida (Hoje ou Todos)
        function carregarAgendaPaciente(opcao = "hoje") {  // opcao pode ser "hoje" ou "todos"
            fetch(`/src/api/get_agenda_paciente.php?opcao=${opcao}`)
                .then(response => response.json())
                .then(data => {
                    const listaCompromissos = document.getElementById('compromissosList');
                    const cardCompromissos = document.getElementById('card_informar_compromissos');

                    listaCompromissos.innerHTML = '';

                    if (data.ok && data.agenda && data.agenda.length > 0) {
                        data.agenda.forEach(compromisso => {
                            const li = document.createElement('li');
                            li.classList.add('compromisso');
                            li.innerHTML = `
                        <strong>Data:</strong> ${formatDataBR(compromisso.data)} <br>
                        <strong>Hora:</strong> ${formatHora(compromisso.horaOcupado)} - ${formatHora(compromisso.horaLivre)} <br>
                        <strong>Local:</strong> ${compromisso.LocalAtendimento} <br>
                        <strong>Especialidade:</strong> ${compromisso.ComQuem} <br>
                        <strong>Nome:</strong> ${compromisso.Nome} <br>
                        <hr>
                    `;
                            listaCompromissos.appendChild(li);
                        });
                    } else if (data.mensagem) {
                        listaCompromissos.innerHTML = `<li><strong>${data.mensagem}</strong></li>`;
                    } else {
                        listaCompromissos.innerHTML = `<li><strong>Erro ao carregar a agenda.</strong></li>`;
                    }

                    if (cardCompromissos && listaCompromissos.children.length > 0) {
                        cardCompromissos.style.display = 'block';
                    } else {
                        cardCompromissos.style.display = 'none';
                    }
                })
                .catch(error => {
                    console.error('Erro ao carregar a agenda:', error);
                    alert('Erro ao carregar a agenda');
                });
        }

        // Adicionando a lógica para alternar entre os textos e mover o círculo
        const toggleButton = document.getElementById('toggleButton');

        toggleButton.addEventListener('click', () => {
            // Alternar a classe 'active' para mover o círculo e mudar o texto
            toggleButton.classList.toggle('active');

            // Alterar o texto dentro do círculo com base na posição
            const circleText = toggleButton.querySelector('.circle-text'); // Obtém o texto do círculo

            // Se a classe 'active' estiver presente, o texto será "Todos" e o círculo à direita
            if (toggleButton.classList.contains('active')) {
                circleText.textContent = 'Todos'; // Texto dentro do círculo quando à direita
            } else {
                circleText.textContent = 'Hoje'; // Texto dentro do círculo quando à esquerda
            }

            // Chama a função para carregar a agenda com base na opção selecionada (Hoje ou Todos)
            const opcao = toggleButton.classList.contains('active') ? 'todos' : 'hoje';
            carregarAgendaPaciente(opcao); // Passa o parâmetro para a função de carregar a agenda
        });

        // Inicializar com a opção "Hoje"
        carregarAgendaPaciente('hoje');


        // Função para buscar locais mais próximos por especialista
        async function buscarMaisProximoPorEspecialista(especialistaId, limit = 20) {
            const url = new URL('/src/api/get_mais_proximo.php', window.location.origin);
            url.searchParams.set('especialistaId', especialistaId);
            url.searchParams.set('limit', limit);

            try {
                const res = await fetch(url.toString(), { method: 'GET', credentials: 'same-origin' });

                if (res.status === 401) {
                    console.warn('401 em get_mais_proximo (sessão não reconhecida).');
                    return [];
                }

                if (!res.ok) {
                    const txt = await res.text().catch(() => '');
                    console.error('Falha HTTP em get_mais_proximo:', res.status, txt);
                    return [];
                }

                const data = await res.json();

                if (!data?.ok) {
                    console.warn('get_mais_proximo ok=false:', data);
                    return [];  // Caso não haja locais disponíveis
                }

                return data.locaisComDistancia || [];

            } catch (e) {
                console.error('Erro ao buscar mais próximos por especialista:', e);
                return [];  // Em caso de erro
            }
        }

        // Função para buscar locais mais próximos por tempo
        async function filtroProximoTempo(especialistaId, limit = 20) {
            const url = new URL('/src/api/get_mais_proximoTempo.php', window.location.origin);
            url.searchParams.set('especialistaId', especialistaId);
            url.searchParams.set('limit', limit);

            try {
                const res = await fetch(url.toString(), { method: 'GET', credentials: 'same-origin' });

                if (res.status === 401) {
                    console.warn('401 em get_mais_proximoTempo (sessão não reconhecida).');
                    return [];
                }

                if (!res.ok) {
                    const txt = await res.text().catch(() => '');
                    console.error('Falha HTTP em get_mais_proximoTempo:', res.status, txt);
                    return [];
                }

                const data = await res.json();

                if (!data?.ok) {
                    console.warn('get_mais_proximoTempo ok=false:', data);
                    return [];  // Caso não haja locais disponíveis
                }

                return data.locaisComDistancia || [];

            } catch (e) {
                console.error('Erro ao buscar mais próximos por tempo:', e);
                return [];  // Em caso de erro
            }
        }

        // Função para mostrar locais na lista
        async function mostrarLocais(locais) {
            const listaLocais = document.getElementById('locaisList');
            const listaLocaisContainer = document.getElementById('listaLocais');
            const detalhesLocal = document.getElementById('detalhesLocal');
            const localSelecionado = document.getElementById('localSelecionado');

            if (!listaLocais) return;

            // --- (1) Preparação de UI
            listaLocais.innerHTML = '';
            if (detalhesLocal) detalhesLocal.style.display = 'none';

            let btnConfirmar = document.getElementById('confirmarAgendamentoBtn');
            if (btnConfirmar) {
                const novo = btnConfirmar.cloneNode(true);
                btnConfirmar.parentNode.replaceChild(novo, btnConfirmar);
                btnConfirmar = novo;
                btnConfirmar.disabled = true;
                btnConfirmar.textContent = 'Confirmar agendamento';
            }

            // --- (2) Render da lista
            if (!Array.isArray(locais) || locais.length === 0) {
                const li = document.createElement('li');
                li.textContent = 'Nenhum horário disponível.';
                listaLocais.appendChild(li);
            } else {
                for (const local of locais) {
                    const li = document.createElement('li');
                    li.dataset.idAgenda = local.idAgenda;

                    const dataFormatada = formatDataBR(local.data);  // Certifique-se de que formatDataBR está disponível
                    const partes = [
                        `${dataFormatada} - ${formatHora(local.horaInicio)}`,
                        local.nome,
                        local.profissional,
                    ].filter(Boolean);
                    li.textContent = partes.join(' | ');

                    const compromissoExistente = await verificarCompromissoPaciente(local.data, local.horaInicio, local.tempoAtend).catch(error => {
                        console.error('Erro ao verificar compromisso:', error);
                        return false; // Em caso de erro, consideramos que o compromisso não existe
                    });

                    if (compromissoExistente) {
                        const alerta = document.createElement('span');
                        alerta.textContent = 'Há compromisso para este horário';
                        alerta.style.cssText = `
                            color: #ff0000 !important;
                            font-weight: bold;
                            display: block;
                            margin-bottom: 6px;
                            font-size: 16px;
                            cursor: pointer;
                        `;
                        li.prepend(alerta);
                    }


                    listaLocais.appendChild(li);

                    if (listaLocaisContainer) {
                        listaLocaisContainer.style.display = 'block';
                    }

                    li.tabIndex = 0;
                    li.setAttribute('role', 'button');
                    li.setAttribute('aria-pressed', 'false');

                    li.addEventListener('click', (e) => {
                        abrirDetalhesOuCancelar(e, local, compromissoExistente);
                    });

                    li.addEventListener('keydown', (e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            abrirDetalhesOuCancelar(e, local, compromissoExistente);
                        }
                    });
                }
            }

            // --- (3) Clique em Confirmar
            btnConfirmar?.addEventListener('click', async () => {
                if (idAgendaSelecionada === null || isNaN(idAgendaSelecionada)) {
                    showAlert('Selecione um horário antes de confirmar.', false);
                    return;
                }

                const original = btnConfirmar.textContent;
                btnConfirmar.disabled = true;
                btnConfirmar.textContent = 'Agendando...';

                try {
                    const res = await fetch('/src/api/salvar_agendar_paciente.php', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ idAgenda: idAgendaSelecionada })
                    });

                    const data = await res.json().catch(() => ({}));

                    if (!res.ok) {
                        console.error('Erro HTTP:', res.status, data?.mensagem);
                        showAlert(`Erro HTTP: ${res.status}, Mensagem: ${data?.mensagem}`);
                        throw new Error(data?.mensagem || `Erro HTTP ${res.status}`);
                    }

                    if (data.ok) {
                        if (data.mensagem && data.mensagem.includes('Erro')) {
                            showAlert(data.mensagem, false);
                        } else {
                            showAlert('Agendamento realizado com sucesso!', true);
                        }
                        btnConfirmar.textContent = 'Agendado ✔';

                        const liSel = listaLocais.querySelector('li.selecionado');
                        liSel?.remove();
                        idAgendaSelecionada = null;

                        fecharCard('card_agendar_consulta');
                        fecharCard('card_informar_sintomas');
                        carregarAgendaPaciente();
                    } else {
                        console.error('Erro no agendamento:', data.mensagem);
                        showAlert(`Erro: ${data.mensagem || 'Não foi possível agendar este horário.'}`);
                        btnConfirmar.textContent = original;
                        btnConfirmar.disabled = false;
                    }
                } catch (err) {
                    console.error('Erro ao agendar:', err);
                    showAlert('Erro ao agendar. Tente novamente. ' + err.message, false);
                    btnConfirmar.textContent = original;
                    btnConfirmar.disabled = false;
                }
            });

            if (listaLocaisContainer) listaLocaisContainer.style.display = 'block';
        }

        function destacarBotao(botaoId) {
            document.querySelectorAll('.filtro-btn').forEach(b => b.classList.remove('ativo'));
            const el = document.getElementById(botaoId);
            if (el) el.classList.add('ativo');
        }

        function mostrarEstadoDeCarregamento(estado) {
            const estadoCarregando = document.getElementById('estadoCarregando');
            if (estadoCarregando) {
                estadoCarregando.style.display = estado ? 'block' : 'none';  // Exibe ou oculta o carregamento
            }
        }

        async function verificarCompromissoPaciente(data, horaInicio, tempoAtend) {
            try {
                if (typeof tempoAtend === 'string' && tempoAtend.includes(':')) {
                    const [h, m, s] = tempoAtend.split(':').map(Number);
                    tempoAtend = h * 60 + m;
                }

                const res = await fetch('/src/api/verificar_compromisso_paciente.php', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        data,
                        horaInicio,
                        tempoAtend
                    }),
                });

                const text = await res.text();
                let dataResponse;

                try {
                    dataResponse = JSON.parse(text);
                } catch (e) {
                    console.error('❌ Resposta da API não é JSON válido:', text);
                    return false;
                }

                return dataResponse && dataResponse.ok === true;
            } catch (error) {
                console.error('Erro ao verificar compromisso:', error);
                return false;
            }
        }

        // ============================= LISTENERS ================================
        document.getElementById('buscarMaisProximoPorEspecialista')?.addEventListener('click', async () => {
            destacarBotao('buscarMaisProximoPorEspecialista');
            const especialistaId = document.getElementById('especialistaId').value;
            const botao = document.getElementById('buscarMaisProximoPorEspecialista');
            botao.disabled = true;
            mostrarEstadoDeCarregamento(true);

            try {
                const locais = await buscarMaisProximoPorEspecialista(especialistaId, 20);
                mostrarLocais(locais);
            } catch (error) {
                console.error('Erro ao buscar os locais:', error);
            } finally {
                botao.disabled = false;
                mostrarEstadoDeCarregamento(false);
            }
        });


        document.getElementById('filtroProximoPlanoSaude')?.addEventListener('click', () => {
            destacarBotao('filtroProximoPlanoSaude');
        });

        document.getElementById('filtroFavoritos')?.addEventListener('click', () => {
            destacarBotao('filtroFavoritos');
        });

        document.getElementById('filtroProximoTempo')?.addEventListener('click', async () => {
            destacarBotao('filtroProximoTempo');
            const especialistaId = document.getElementById('especialistaId').value;
            const botao = document.getElementById('filtroProximoTempo');
            botao.disabled = true;
            mostrarEstadoDeCarregamento(true);

            try {
                const locais = await filtroProximoTempo(especialistaId, 20);
                mostrarLocais(locais);
            } catch (error) {
                console.error('Erro ao buscar os locais:', error);
            } finally {
                botao.disabled = false;
                mostrarEstadoDeCarregamento(false);
            }
        });


    } catch (error) {
        console.error('Erro ao inicializar o card Informar Sintomas:', error);
    }
}

async function abrirDetalhesdeCancelar(e, local, compromissoExistente) {
    // Lógica para preencher o card de cancelamento
    if (compromissoExistente) {
        try {
            // Logando os dados antes de enviar para a API
            console.log('Dados enviados para a API:', {
                data: local.data, // Passa a data
                horaOcupado: local.horaInicio, // Passa a hora ocupada
                tempoAtend: local.tempoAtend
            });

            const res = await fetch('/src/api/get_cancelamento_agenda.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    data: local.data, // Passa a data
                    horaOcupado: local.horaInicio // Passa a hora ocupada
                })
            });

            const data = await res.json();

            if (!data.ok) {
                console.error('Erro ao buscar detalhes de cancelamento:', data.mensagem);
                return;
            }

            // Preenchendo o card de cancelamento com os detalhes retornados
            const detalhesCancelar = document.getElementById('detalhesCancelar');
            const cancelamentoSelecionado = document.getElementById('cancelamentoSelecionado');

            cancelamentoSelecionado.innerHTML = `
                        <strong>Data:</strong> ${formatDataBR(data.agenda.data)} <br>
                        <strong>Hora:</strong> ${formatHora(data.agenda.horaOcupado)} - ${formatHora(data.agenda.horaLivre)} <br>
                        <strong>Local:</strong> ${data.agenda.LocalAtendimento} <br>
                        <strong>Especialidade:</strong> ${data.agenda.ComQuem} <br>
                        <strong>Nome:</strong> ${data.agenda.Nome} <br>
                        <hr>
                    `;

            // Exibe o botão de confirmação de cancelamento
            detalhesCancelar.style.display = 'block';

            // Habilita o botão de confirmação de cancelamento
            const btnConfirmarCancelamento = document.getElementById('confirmarCancelamentoBtn');
            btnConfirmarCancelamento.disabled = false;
        } catch (error) {
            console.error('Erro ao consultar detalhes para cancelamento:', error);
        }
    }
}