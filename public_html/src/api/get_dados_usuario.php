<?php
// Caminho: /public_html/src/api/get_dados_paciente.php

session_start();

// Verificar se o usuário está autenticado
if (!isset($_SESSION['usuario'])) {
    echo json_encode(['ok' => false, 'mensagem' => 'Usuário não autenticado.']);
    error_log('Erro: Usuário não autenticado.');
    exit();
}

// Obter o ID do usuário da sessão
$usuarioId = $_SESSION['usuario'];

// Incluir o arquivo de conexão com o banco
include_once __DIR__ . '/../../config/db_connect.php';

// Verificar se a conexão foi bem-sucedida
if ($conn->connect_errno) {
    echo json_encode(['ok' => false, 'mensagem' => 'Erro na conexão com o banco de dados.']);
    error_log('Erro na conexão com o banco: ' . $conn->connect_error);
    exit();
}

// Consultar os dados do paciente com base no ID do usuário
$sql = "SELECT * FROM usuarios WHERE id = ?";
$stmt = $conn->prepare($sql);

// Verificar se a consulta foi preparada corretamente
if ($stmt === false) {
    echo json_encode(['ok' => false, 'mensagem' => 'Erro ao preparar a consulta.']);
    error_log('Erro ao preparar a consulta: ' . $conn->error);
    exit();
}

// Vincular o parâmetro à consulta
$stmt->bind_param("i", $usuarioId);

// Executar a consulta
if (!$stmt->execute()) {
    echo json_encode(['ok' => false, 'mensagem' => 'Erro ao executar a consulta.']);
    error_log('Erro ao executar a consulta: ' . $stmt->error);
    exit();
}

$result = $stmt->get_result();

// Verificar se o paciente foi encontrado
if ($result->num_rows === 0) {
    echo json_encode(['ok' => false, 'mensagem' => 'Paciente não encontrado.']);
    error_log('Paciente não encontrado para o ID: ' . $usuarioId);
    exit();
}

// Retornar os dados do paciente como JSON
$dadosPaciente = $result->fetch_assoc();
echo json_encode(['ok' => true, 'paciente' => $dadosPaciente]);

// Fechar a consulta
$stmt->close();
?>
