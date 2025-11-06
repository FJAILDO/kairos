<?php
// Caminho: /src/api/get_agenda_paciente.php
require_once __DIR__ . '/../../config/db_connect.php';

// Iniciar a sessão
session_start();

// Verificar se a sessão está ativa e se o usuário está autenticado
if (!isset($_SESSION['usuario'])) {
    echo json_encode(['ok' => false, 'mensagem' => 'Usuário não autenticado.']);
    exit();
}

// Obter o ID do paciente da sessão
$idPaciente = $_SESSION['usuario'];  // Considerando que o ID do paciente está armazenado na sessão

// Captura a opção de filtro (Hoje ou Todos)
$opcao = isset($_GET['opcao']) ? $_GET['opcao'] : 'hoje';  // Default para 'hoje'

// Consulta SQL para pegar a agenda do paciente a partir da view
if ($opcao == 'hoje') {
    // Filtra para mostrar apenas os compromissos do dia atual
    $sql = "
        SELECT 
            data,
            horaOcupado,
            horaLivre,
            localOcupado,
            Especialidade,
            LocalAtendimento,
            ComQuem,
            Nome
        FROM view_agenda_paciente
        WHERE idPaciente = ? AND data = CURDATE()  -- Filtra pelo dia de hoje
        ORDER BY horaOcupado ASC
    ";
} else {
    // Filtra para mostrar todos os compromissos a partir de hoje
    $sql = "
        SELECT 
            data,
            horaOcupado,
            horaLivre,
            localOcupado,
            Especialidade,
            LocalAtendimento,
            ComQuem,
            Nome
        FROM view_agenda_paciente
        WHERE idPaciente = ? AND data >= CURDATE()  -- Filtra para mostrar compromissos a partir de hoje
        ORDER BY data ASC, horaOcupado ASC
    ";
}

// Preparar a consulta
$stmt = $conn->prepare($sql);

// Verificar se houve erro na preparação
if (!$stmt) {
    echo json_encode(['ok' => false, 'mensagem' => 'Erro ao preparar a consulta.']);
    exit();
}

// Vincular o parâmetro (ID do paciente)
$stmt->bind_param('i', $idPaciente);

// Executar a consulta
$stmt->execute();

// Obter o resultado
$result = $stmt->get_result();

// Verificar se há registros
if ($result->num_rows > 0) {
    $agenda = [];
    while ($row = $result->fetch_assoc()) {
        $agenda[] = $row;
    }

    // Retornar os dados em formato JSON
    echo json_encode(['ok' => true, 'agenda' => $agenda]);
} else {
    // Se não houver compromissos agendados, retornar mensagem informativa
    echo json_encode(['ok' => true, 'mensagem' => 'Não há compromissos agendados']);
}

$stmt->close();
$conn->close();
?>
