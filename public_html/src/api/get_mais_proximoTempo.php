<?php
// Caminho: /src/api/get_mais_proximo.php

include_once __DIR__ . '/../../config/db_connect.php';

// Iniciar a sessão
session_start();

// Verificar se a sessão está ativa e se o usuário está autenticado
if (!isset($_SESSION['usuario'])) {
    echo json_encode(['ok' => false, 'mensagem' => 'Usuário não autenticado.']);
    exit();
}

// Obter o ID do usuário da sessão
$usuarioId = $_SESSION['usuario'];

// Verificar se a conexão com o banco de dados foi bem-sucedida
if ($conn->connect_errno) {
    echo json_encode(['ok' => false, 'mensagem' => 'Erro na conexão com o banco de dados.']);
    exit();
}

// Verificar se o parametro especialistaId foi passado na URL
$especialistaId = $_GET['especialistaId'] ?? null;

if (!$especialistaId) {
    echo json_encode(['ok' => false, 'mensagem' => 'Especialista ID não fornecido.']);
    exit();
}

// 1. Consultar na tabela `medico_agenda` os locais com base no especialistaId e com ocupado=0
if ($especialistaId) {
    $sqlAgenda = "
        SELECT 
            ma.id, 
            ma.data, 
            ma.horaInicio, 
            ma.tempoAtend,
            ma.idEspecialidade, 
            ma.idMedico, 
            ma.intervaloInicio, 
            ma.intervaloFinal, 
            ma.localId, 
            em.Nome AS nomeMedico
        FROM medico_Agenda ma
        LEFT JOIN especialistas_Medico em ON em.id = ma.idMedico
        WHERE ma.idEspecialidade = ? AND ma.ocupado = 0
    ";
    $stmtAgenda = $conn->prepare($sqlAgenda);
    $stmtAgenda->bind_param("i", $especialistaId);
    $stmtAgenda->execute();
    $stmtAgenda->bind_result($idAgenda, $data, $horaInicio, $tempoAtend, $idEspecialidade, $idMedico, $intervaloInicio, $intervaloFinal, $localId, $nomeMedico);

    $agendas = []; // Array para armazenar as agendas

    while ($stmtAgenda->fetch()) {
        // Adiciona os dados da agenda no array
        $agendas[] = [
            'idAgenda' => $idAgenda,
            'data' => $data,
            'horaInicio' => $horaInicio,
            'tempoAtend' => $tempoAtend,
            'idEspecialidade' => $idEspecialidade,
            'idMedico' => $idMedico,
            'intervaloInicio' => $intervaloInicio,
            'intervaloFinal' => $intervaloFinal,
            'localId' => $localId,
            'nomeMedico' => $nomeMedico // Agora inclui o nome do médico
        ];
    }

    $stmtAgenda->close();
} else {
    echo json_encode(['ok' => false, 'mensagem' => 'Especialista ID não informado.']);
    exit();
}

// Se não houver agendas
if (empty($agendas)) {
    echo json_encode(['ok' => false, 'mensagem' => 'Nenhuma agenda disponível para o especialista.']);
    exit();
}

// 2. Consultar em `locais_atendimento` para pegar o nome e o CEP dos locais
$locaisComDistancia = [];
foreach ($agendas as $agenda) {
    $sqlLocais = "SELECT nome, cep FROM locais_Atendimento WHERE id = ?";
    $stmtLocais = $conn->prepare($sqlLocais);
    $stmtLocais->bind_param("i", $agenda['localId']);
    $stmtLocais->execute();
    $stmtLocais->bind_result($nomeLocal, $cepLocal);
    $stmtLocais->fetch();
    $stmtLocais->close();

    // Se o local não for encontrado, ignora essa agenda
    if (!$nomeLocal || !$cepLocal) {
        continue;
    }

    // 1. Combine a data e hora da agenda
    $agendaDateTime = $agenda['data'] . ' ' . $agenda['horaInicio']; // "2025-10-13 08:00:00"

    // 2. Obtém o timestamp da data da agenda e do momento atual
    $agendaTimestamp = strtotime($agendaDateTime); // Converte para timestamp
    $currentTimestamp = time(); // Timestamp atual

    // 3. Calcula a diferença entre os dois tempos em segundos
    $distanciaTempoSegundos = abs($agendaTimestamp - $currentTimestamp);

    // 4. Converte a diferença de segundos para horas
    $distanciaTempoHoras = $distanciaTempoSegundos / 3600; // 3600 segundos por hora

    // Definição do array com dados do local
    $dadosLocal = [
        'nome'           => $nomeLocal,          // Nome do local
        'cepLocal'       => $cepLocal,           // CEP do local
        'distanciaTempo' => $distanciaTempoHoras // Distância de tempo em horas
    ];

    // Adiciona os dados da agenda, nome do médico e do local ao array combinado
    $locaisComDistancia[] = array_merge($agenda, $dadosLocal);  // Combina os dados da agenda e do local
}

// Se não houver locais encontrados
if (empty($locaisComDistancia)) {
    echo json_encode(['ok' => false, 'mensagem' => 'Nenhum local de atendimento disponível para o especialista.']);
    exit();
}

// 4. Ordenar os locais pela menor distância
usort($locaisComDistancia, function($a, $b) {
    return $a['distanciaTempo'] - $b['distanciaTempo'];
});

// Retornar os 5 locais com menor distância
$locaisMaisProximos = array_slice($locaisComDistancia, 0, 5);

// Retornar os dados combinados (agenda + local + nome do médico) em formato JSON
echo json_encode([
    'ok' => true,
    'locaisComDistancia' => $locaisMaisProximos  // Retorna o array combinado de agendas, locais e nome do médico
]);

// Fechar a conexão com o banco
$conn->close();
?>
