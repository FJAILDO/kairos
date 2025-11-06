<?php
// Caminho: /src/api/get_cancelamento_agenda.php
require_once __DIR__ . '/../../config/db_connect.php';

// Iniciar a sessão
session_start();

// Verificar se a sessão está ativa e se o usuário está autenticado
if (!isset($_SESSION['usuario'])) {
    echo json_encode(['ok' => false, 'mensagem' => 'Usuário não autenticado.']);
    exit();
}

// Obtém o ID do paciente da sessão (usuário autenticado)
$idPaciente = $_SESSION['usuario']; // A variável da sessão que contém o ID do paciente

// Recebe os dados enviados pela requisição POST
$data = $_POST['data'] ?? null;
$horaOcupado = $_POST['horaOcupado'] ?? null;
$tempoAtend = $_POST['tempoAtend'] ?? null;  // Novo parâmetro para o tempo de atendimento

// Verifica se os dados foram recebidos corretamente
if (!$data || !$horaOcupado || !$tempoAtend || !$idPaciente) {
    echo json_encode(['ok' => false, 'mensagem' => 'Dados inválidos']);
    exit();
}

echo json_encode([
    'ok' => true,
    'mensagem' => 'Dados recebidos: ' . json_encode($_POST)
]);

// Calcula horaLivre = horaOcupado + tempoAtend (em PHP)
// Convertendo horaOcupado para um objeto DateTime
$hIni  = DateTime::createFromFormat('H:i:s', $horaOcupado);
$tAtd  = DateTime::createFromFormat('H:i:s', $tempoAtend);

if (!$hIni || !$tAtd) {
    echo json_encode(['ok' => false, 'mensagem' => 'Formato de horário inválido']);
    exit();
}

// Calcula a horaLivre somando o tempo de atendimento ao horário ocupado
$base = DateTime::createFromFormat('H:i:s', '00:00:00');
$segAtd = $tAtd->getTimestamp() - $base->getTimestamp(); // Obtém o tempo de atendimento em segundos
$hLivre = clone $hIni;
$hLivre->modify("+{$segAtd} seconds");  // Soma os segundos ao horário de início
$horaLivre = $hLivre->format('H:i:s');  // Formata para o formato H:i:s

// Consultar se há algum compromisso no intervalo entre horaOcupado e horaLivre
$sql = "
    SELECT * FROM view_agenda_paciente
    WHERE idPaciente = ? 
    AND data = ? 
    AND (
        (horaOcupado < ? AND horaLivre > ?)  -- Novo compromisso começa antes e termina depois
        OR 
        (horaOcupado < ? AND horaLivre > ?)  -- Novo compromisso começa depois e termina antes
        OR 
        (horaOcupado >= ? AND horaLivre <= ?) -- Novo compromisso está completamente dentro de um horário ocupado
    )
    LIMIT 1
";

$stmt = $conn->prepare($sql);
$stmt->bind_param('issssssss', $idPaciente, $data, $horaOcupado, $horaOcupado, $horaLivre, $horaLivre, $horaOcupado, $horaLivre);  // Bind dos parâmetros
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows > 0) {
    $agenda = $result->fetch_assoc(); // Obtém os dados da agenda
    echo json_encode(['ok' => true, 'agenda' => $agenda]); // Retorna os dados
} else {
    echo json_encode(['ok' => false, 'mensagem' => 'Agenda não encontrada ou horário disponível']);
}

$stmt->close();
$conn->close();
?>
