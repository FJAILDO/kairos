// Caminho: /public_html/assets/js/cards/card_informar_sintomas.js

export function initCardInformarEspecialidade() {

    try {

        // select de especialidade tenha o id "selectEspecialista"
        document.getElementById('selectEspecialista').addEventListener('change', async (event) => {
            const especialistaId = event.target.value; // Obtém o value da especialidade selecionada
            document.getElementById('especialistaId').value = especialistaId;

            const especialidadeTexto = document.getElementById('especialidadeTexto');
            const selectedOption = event.target.options[event.target.selectedIndex];
            especialidadeTexto.textContent = selectedOption.textContent;  // Exibe o nome da especialidade selecionada

            // Exibe o card de agendamento
            const cardAgendar = document.getElementById('card_agendar_consulta');
            if (cardAgendar) {
                cardAgendar.style.display = 'block'; // Torna o card visível
                alternarClassesEPosicionar('card_informar_especialidade', 'card_agendar_consulta', null);
            }
        });

    } catch (error) {
        console.error('Erro ao inicializar o card Informar Sintomas:', error);
    }
}
