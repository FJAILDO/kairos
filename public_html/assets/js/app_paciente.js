// Caminho: /assets/js/app_paciente.js

// Importar funções específicas de cada card
import { initCardAgendar } from './cards/card_agendar.js';
import { initCardCancelar } from './cards/card_cancelar_compromisso.js';
import { initCardInformarSintomas } from './cards/card_informar_sintomas.js';
import { initCardInformarEspecialidade } from './cards/card_informar_especialidade.js';


// Funções globais ou relacionadas a todos os cards podem ficar aqui, por exemplo:
function initApp() {
    initCardAgendar();  // Inicializa o card de agendamento
    initCardCancelar(); // Inicializa o card de cancelamento
    initCardInformarSintomas(); // Inicializa o card de informar sintomas
    initCardInformarEspecialidade(); // Inicializa o card de informar especialidade
    verificarCardsAoCarregar(); // Verifica os cards ao carregar a página
}

// Função genérica para verificar e exibir os cards com base na lista
function verificarListaEExibirCard(listaId, cardId) {
    const lista = document.getElementById(listaId); // Obtém a lista pelo id
    const card = document.getElementById(cardId);   // Obtém o card pelo id

    if (!lista || !card) return; // Verifica se a lista e o card existem

    // Verifica se a lista tem itens (se a quantidade de li's dentro da lista for maior que 0)
    if (lista.children.length === 0) {
        card.style.display = 'none'; // Oculta o card se não houver itens na lista
    } else {
        card.style.display = 'block'; // Exibe o card se houver itens na lista
    }
}

// Array com os cards e listas a serem verificados
const cardsElistas = [
    { cardId: 'card_informar_compromissos', listaId: 'compromissosList' },
    { cardId: 'card_informar_exercicios', listaId: 'exerciciosList' }
];

// Função para verificar todos os cards ao carregar a página
function verificarCardsAoCarregar() {
    cardsElistas.forEach(item => {
        verificarListaEExibirCard(item.listaId, item.cardId); // Verifica cada card e lista
    });
}


// Executa a inicialização da aplicação
document.addEventListener('DOMContentLoaded', initApp);

