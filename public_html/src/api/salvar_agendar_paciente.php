<?php
// Caminho: /src/api/salvar_agendar_paciente.php
include_once __DIR__ . '/../../config/db_connect.php';
session_start();

// Helper p/ resposta e encerramento
function fail_and_exit(mysqli $conn, string $msg, array $extra = []) {
    if ($conn->errno) {
        $extra['mysqli_errno'] = $conn->errno;
        $extra['mysqli_error'] = $conn->error;
    }
    echo json_encode(['ok' => false, 'mensagem' => $msg] + $extra);
    exit;
}

header('Content-Type: application/json; charset=utf-8');

// 1) Usuário autenticado
$usuarioId = $_SESSION['usuario'] ?? null;
if (!$usuarioId) {
    echo json_encode(['ok' => false, 'mensagem' => '❌ Usuário não autenticado.']);
    exit;
}

// 2) Entrada (JSON)
$raw = file_get_contents('php://input');
$payload = json_decode($raw, true);
$idAgenda = (int)($payload['idAgenda'] ?? 0);

if ($idAgenda <= 0) {
    echo json_encode(['ok' => false, 'mensagem' => '❌ idAgenda inválido.']);
    exit;
}

try {
    // 3) Inicia transação
    if (!$conn->begin_transaction()) {
        fail_and_exit($conn, '❌ Não foi possível iniciar transação');
    }

    // 4) Seleciona e bloqueia o slot para evitar corrida
    $checkSql = "SELECT id, idPaciente, ocupado, data, horaInicio, tempoAtend, localId, idMedico
                 FROM medico_Agenda
                 WHERE id = ?
                 FOR UPDATE";
    $check = $conn->prepare($checkSql);
    if (!$check) {
        $conn->rollback();
        fail_and_exit($conn, '❌ Erro ao preparar validação');
    }
    $check->bind_param('i', $idAgenda);
    if (!$check->execute()) {
        $conn->rollback();
        fail_and_exit($conn, '❌ Erro ao executar validação', ['detalhe' => $check->error]);
    }
    $res = $check->get_result();
    $registro = $res->fetch_assoc();
    $check->close();

    if (!$registro) {
        $conn->rollback();
        echo json_encode(['ok' => false, 'mensagem' => '⚠ Horário não encontrado.']);
        exit;
    }

    // 5) Verifica disponibilidade de forma explícita
    $ocupadoAtual     = (int)($registro['ocupado'] ?? 0);
    $idPacienteAtual  = (int)($registro['idPaciente'] ?? 0);

    if ($ocupadoAtual === 1 || $idPacienteAtual > 0) {
        $conn->rollback();
        echo json_encode(['ok' => false, 'mensagem' => '⚠ Horário já reservado.']);
        exit;
    }

    // 6) Marca como ocupado para este paciente
    $upd = $conn->prepare("
        UPDATE medico_Agenda
           SET idPaciente = ?, ocupado = 1
         WHERE id = ?
    ");
    if (!$upd) {
        $conn->rollback();
        fail_and_exit($conn, '❌ Erro ao preparar UPDATE');
    }
    $upd->bind_param('ii', $usuarioId, $idAgenda);
    if (!$upd->execute() || $upd->affected_rows !== 1) {
        $conn->rollback();
        fail_and_exit($conn, '⚠ Não foi possível reservar (concorrência ou inexistente).');
    }
    $upd->close();

    // 7) Dados para o INSERT em paciente_agenda (vindos do SELECT travado)
    $data        = $registro['data'];        // DATE
    $horaInicio  = $registro['horaInicio'];  // TIME (string "HH:MM:SS")
    $tempoAtend  = $registro['tempoAtend'];  // TIME (string "HH:MM:SS")
    $localId     = (int)$registro['localId'];
    $idMedico    = (int)$registro['idMedico'];

    // 7.1) Calcula horaLivre = horaInicio + tempoAtend (em PHP)
    //     (Se quiser em SQL, troque por SEC_TO_TIME(TIME_TO_SEC(?) + TIME_TO_SEC(?)) no INSERT)
    $hIni  = DateTime::createFromFormat('H:i:s', $horaInicio);
    $tAtd  = DateTime::createFromFormat('H:i:s', $tempoAtend);
    if (!$hIni || !$tAtd) {
        $conn->rollback();
        fail_and_exit($conn, '❌ Hora inválida no registro de agenda.');
    }
    // Converte tempoAtend para segundos e soma
    $base = DateTime::createFromFormat('H:i:s', '00:00:00');
    $segAtd = $tAtd->getTimestamp() - $base->getTimestamp(); // segundos do tempoAtend
    $hLivre = clone $hIni;
    $hLivre->modify("+{$segAtd} seconds");
    $horaLivre = $hLivre->format('H:i:s');

    // 8) Insere na agenda do paciente
    $ins = $conn->prepare("
        INSERT INTO paciente_agenda
            (data, idPaciente, horaOcupado, horaLivre, localOcupado, comOcupado)
        VALUES (?, ?, ?, ?, ?, ?)
    ");
    if (!$ins) {
        $conn->rollback();
        fail_and_exit($conn, '❌ Erro ao preparar INSERT na paciente_agenda');
    }
    // Tipos: s (data), i (idPaciente), s (horaOcupado), s (horaLivre), i (local), i (medico)
    $ins->bind_param('sissii', $data, $usuarioId, $horaInicio, $horaLivre, $localId, $idMedico);
    if (!$ins->execute()) {
        $det = $ins->error;
        $ins->close();
        $conn->rollback();
        fail_and_exit($conn, '❌ Erro ao inserir na paciente_agenda', ['detalhe' => $det]);
    }
    $ins->close();

    // 9) Tudo certo -> COMMIT
    if (!$conn->commit()) {
        $conn->rollback();
        fail_and_exit($conn, '❌ Falha ao confirmar transação');
    }

    echo json_encode([
        'ok' => true,
        'mensagem' => '✅ Horário agendado com sucesso.',
        'agendamento' => [
            'idAgenda'   => (int)$idAgenda,
            'idPaciente' => (int)$usuarioId,
            'ocupado'    => 1,
            'data'       => $data,
            'horaInicio' => $horaInicio,
            'horaLivre'  => $horaLivre,
            'localId'    => $localId,
            'idMedico'   => $idMedico
        ]
    ]);

} catch (Throwable $e) {
    // Erro inesperado -> rollback defensivo
    if ($conn->errno || $conn->error) {
        $conn->rollback();
    }
    echo json_encode([
        'ok' => false,
        'mensagem' => '❌ Erro inesperado ao agendar.',
        'detalhe' => $e->getMessage()
    ]);
}
