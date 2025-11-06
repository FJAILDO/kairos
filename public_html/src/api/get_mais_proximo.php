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

// 1. Consultar o CEP do paciente com base no ID do usuário
$sqlPaciente = "SELECT cep FROM paciente WHERE id = ?";
$stmtPaciente = $conn->prepare($sqlPaciente);
$stmtPaciente->bind_param("i", $usuarioId);
$stmtPaciente->execute();
$stmtPaciente->bind_result($cepPaciente);
$stmtPaciente->fetch();
$stmtPaciente->close();

// Se o CEP do paciente não for encontrado
if (!$cepPaciente) {
    echo json_encode(['ok' => false, 'mensagem' => 'CEP do paciente não encontrado.']);
    exit();
}

// 2. Consultar as agendas do especialista, incluindo o nome do médico
$sqlAgenda = "
    SELECT 
        v.id, 
        v.data, 
        v.horaInicio, 
        v.tempoAtend,
        v.idEspecialidade, 
        v.idMedico, 
        v.intervaloInicio, 
        v.intervaloFinal, 
        v.localId,
        em.Nome AS NomeMedico  -- Nome do médico obtido da tabela especialistas_Medico
    FROM medico_Agenda v
    LEFT JOIN especialistas_Medico em ON em.id = v.idMedico  -- JOIN para buscar o nome do médico
    WHERE v.idEspecialidade = ? AND v.ocupado = 0
";

$stmtAgenda = $conn->prepare($sqlAgenda);
$stmtAgenda->bind_param("i", $especialistaId);
$stmtAgenda->execute();
$stmtAgenda->bind_result($idAgenda, $data, $horaInicio, $tempoAtend, $idEspecialidade, $idMedico, $intervaloInicio, $intervaloFinal, $localId, $nomeMedico);

$agendas = []; // Array para armazenar as agendas

while ($stmtAgenda->fetch()) {
    // Adiciona os dados da agenda no array, incluindo o nome do médico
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
        'nomeMedico' => $nomeMedico  // Inclui o nome do médico no array
    ];
}

$stmtAgenda->close();

// Se não houver agendas
if (empty($agendas)) {
    echo json_encode(['ok' => false, 'mensagem' => 'Nenhuma agenda disponível para o especialista.']);
    exit();
}

// 3. Consultar os locais de atendimento para obter nome e CEP dos locais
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

    // Convertendo os CEPs de texto para números inteiros
    $cepPacienteInt = (int)$cepPaciente;  // Convertendo o CEP do paciente para número
    $cepLocalInt = (int)$cepLocal;        // Convertendo o CEP do local para número

    // Calcular a diferença absoluta entre os dois CEPs
    $distancia = abs($cepPacienteInt - $cepLocalInt);  // Diferença absoluta entre os CEPs

    // Definição do array com dados do local
    $dadosLocal = [
        'nome'     => $nomeLocal,          // Nome do local
        'cepLocal' => $cepLocal,            // CEP do local
        'distancia' => $distancia          // Distância entre os CEPs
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
    return $a['distancia'] - $b['distancia'];
});

// Retornar os 5 locais com menor distância
$locaisMaisProximos = array_slice($locaisComDistancia, 0, 5);

// Retornar os dados combinados (agenda + local + nome do médico) em formato JSON
echo json_encode([
    'ok' => true,
    'locaisComDistancia' => $locaisMaisProximos  // Retorna o array combinado de agendas e locais
]);

// Fechar a conexão com o banco
$conn->close();
?>
