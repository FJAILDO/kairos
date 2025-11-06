// Caminho: /public_html/assets/js/cards/card_informar_sintomas.js

export function initCardInformarSintomas() {

    try {

        async function mostrarEspecialistasRecomendados() {
            const especialistasList = document.getElementById('especialistasList');
            if (!especialistasList) return;

            const selecionados = $(selectSintomas).val();
            if (!selecionados || selecionados.length === 0) {
                especialistasList.innerHTML = '<li>Selecione sintomas para ver os especialistas recomendados.</li>';
                return;
            }

            try {
                const res = await fetch(`/src/api/get_especialistas_recomendados.php?sintomas=${selecionados.join(',')}`);
                const data = await res.json();
                especialistasList.innerHTML = ''; // Limpa a lista

                const arr = Array.isArray(data) ? data : [];
                if (arr.length === 0) {
                    especialistasList.innerHTML = '<li>Não há especialistas recomendados para os sintomas selecionados.</li>';
                    return;
                }

                arr.forEach(especialista => {
                    const li = document.createElement('li');
                    li.textContent = `${especialista.especialista} - ${especialista.quantidadeSintomas} sintomas`;
                    li.dataset.especialistaId = especialista.especialista_id;  // Adicionando o especialistaId ao atributo data

                    li.style.cursor = 'pointer';

                    li.addEventListener('click', async () => {
                        const especialistaId = li.dataset.especialistaId; // Obtém o especialistaId ao clicar
                        document.getElementById('especialistaId').value = especialistaId;

                        const especialidadeTexto = document.getElementById('especialidadeTexto');
                        especialidadeTexto.textContent = especialista.especialista;

                        // Exibe o card de agendamento
                        const cardAgendar = document.getElementById('card_agendar_consulta');
                        if (cardAgendar) {
                            cardAgendar.style.display = 'block'; // Torna o card visível
                            alternarClassesEPosicionar('card_informar_sintomas', 'card_agendar_consulta', null);
                        }
                    });

                    especialistasList.appendChild(li);
                });
            } catch (err) {
                console.error('Erro ao buscar especialistas:', err);
                especialistasList.innerHTML = '<li>Erro ao carregar especialistas recomendados.</li>';
            }
        }


        // ============================= SELECT2 INICIALIZAÇÃO ==========================
        function initializeSelect2(selectElement) {
            if (window.$?.fn?.select2) {
                $(selectElement).select2({
                    placeholder: 'Selecione sintomas',
                    allowClear: true,
                    width: '100%'
                }).on('change', function () {
                    mostrarEspecialistasRecomendados();
                });
            } else {
                console.warn('Select2 não está disponível!');
            }
        }

        // Inicializando o Select2 para o selectSintomas
        const selectSintomas = document.getElementById('selectSintomas');
        if (selectSintomas) {
            initializeSelect2(selectSintomas);
        }

        // Função para destruir o Select2 apenas se ele foi inicializado
        function destruirSelect2(selectElement) {
            if ($(selectElement).data('select2')) {
                $(selectElement).select2('destroy');
            }
        }

        // ============================= CARDS (sintomas/especialistas) ==========================

        document.addEventListener('DOMContentLoaded', () => {
            const especialistasList = document.getElementById('especialistasList');
            const selectSintomas = document.getElementById('selectSintomas');

            // Verificar se o selectSintomas existe no DOM
            if (!selectSintomas) {
                console.error('Erro: selectSintomas não encontrado!');
                return; // Para de executar caso o selectSintomas não exista
            }

            // Inicialização do Select2
            if (window.$?.fn?.select2) {
                const $sel = $(selectSintomas).select2({
                    placeholder: 'Selecione sintomas',
                    allowClear: true,
                    width: '100%'
                });

                // Modifique para chamar apenas quando o valor for alterado de fato
                $sel.on('change', async function () {
                    const sintomasSelecionados = $(selectSintomas).val();
                    if (sintomasSelecionados && sintomasSelecionados.length > 0) {
                        await mostrarEspecialistasRecomendados();
                    } else {
                        alert('Por favor, selecione ao menos um sintoma!');
                    }
                });


                // Dispara um trigger para garantir que a mudança inicial também dispare
                $sel.val(null).trigger('change');
            }

            carregarSintomas();

            if (!window.$?.fn?.select2) {
                selectSintomas.addEventListener('change', function () {
                    limparLocaisEFecharCard();
                    mostrarEspecialistasRecomendados();
                });
            }
        });

    } catch (error) {
        console.error('Erro ao inicializar o card Informar Sintomas:', error);
    }
}
