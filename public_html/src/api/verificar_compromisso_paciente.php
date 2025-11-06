<?php
// Caminho: /src/api/verificar_compromisso_paciente.php

// Exibir erros durante o desenvolvimento
ini_set('display_errors', 1);
error_reporting(E_ALL);

include_once __DIR__ . '/../../config/db_connect.php';

// Iniciar a sessão
session_start();

// Receber os dados do POST
$raw = file_get_contents('php://input');
$payload = json_decode($raw, true);

// Extrair dados da sessão e do payload
$usuarioId   = $_SESSION['usuario'] ?? null;
$data        = $payload['data'] ?? null;
$horaInicio  = $payload['horaInicio'] ?? null;
$tempoAtend  = $payload['tempoAtend'] ?? null;

// Verificar se os dados estão completos
if (!$usuarioId || !$data || !$horaInicio || !$tempoAtend) {
    echo json_encode([
        'ok' => false,
        'mensagem' => 'Dados incompletos',
        'debug' => [
            'usuarioId' => $usuarioId,
            'data' => $data,
            'horaInicio' => $horaInicio,
            'tempoAtend' => $tempoAtend
        ]
    ]);
    exit;
}

// Função para somar minutos a uma hora
function somarHoras($horaInicio, $tempoAtend) {
    list($hora, $minuto) = explode(':', $horaInicio);
    $hora = (int)$hora;
    $minuto = (int)$minuto;

    $totalMinutos = $hora * 60 + $minuto + $tempoAtend;
    $novaHora = floor($totalMinutos / 60);
    $novoMinuto = $totalMinutos % 60;

    return str_pad($novaHora, 2, '0', STR_PAD_LEFT) . ':' . str_pad($novoMinuto, 2, '0', STR_PAD_LEFT) . ':00';
}

// Calcular horaFinal
$horaFinal = somarHoras($horaInicio, $tempoAtend);

// Consulta SQL para verificar conflito de horário
$sql = "
    SELECT id FROM paciente_agenda
    WHERE idPaciente = ? 
    AND data = ? 
    AND (
        TIME(?) BETWEEN TIME(horaOcupado) AND TIME(horaLivre)
        OR
        TIME(?) BETWEEN TIME(horaOcupado) AND TIME(horaLivre)
    )
    LIMIT 1
";

$stmt = $conn->prepare($sql);
if (!$stmt) {
    echo json_encode([
        'ok' => false,
        'mensagem' => 'Erro ao preparar consulta',
        'debug' => $conn->error
    ]);
    exit;
}

$stmt->bind_param('isss', $usuarioId, $data, $horaFinal, $horaInicio);
$stmt->execute();
$stmt->store_result();

// Montar resposta
$response = [
    'data' => $data,
    'horaInicio' => $horaInicio,
    'tempoAtend' => $tempoAtend,
    'horaFinal' => $horaFinal,
    'intervaloTestado' => [
        'inicio' => $horaInicio,
        'fim' => $horaFinal
    ],
    'compromissoDetectado' => $stmt->num_rows > 0,
    'mensagem' => $stmt->num_rows > 0
        ? 'Já há compromisso para este horário'
        : 'Sem compromissos para este horário',
    'ok' => $stmt->num_rows > 0
];

// Enviar JSON para o front-end
header('Content-Type: application/json');
echo json_encode($response);