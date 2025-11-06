<?php
session_start();
header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../../config/db_connect.php';

$username = $_POST['username'] ?? '';
$password = $_POST['password'] ?? '';

if (empty($username) || empty($password)) {
    echo json_encode(['erro' => '❌ Usuário e senha são obrigatórios.']);
    exit;
}

$sql = "SELECT * FROM usuarios WHERE email = ?";
$stmt = $conn->prepare($sql);
$stmt->bind_param("s", $username);
$stmt->execute();
$result = $stmt->get_result();

if ($row = $result->fetch_assoc()) {
    if (password_verify($password, $row['senha'])) {
        // 🔐 Dados da sessão
        $_SESSION['usuario'] = $row['id'];
        $_SESSION['tipo'] = $row['tipo'];

        // 🛡️ Segurança adicional da sessão
        $_SESSION['ip'] = $_SERVER['REMOTE_ADDR'] ?? '';
        $_SESSION['user_agent'] = $_SERVER['HTTP_USER_AGENT'] ?? '';
        $_SESSION['ultimo_acesso'] = time();

        echo json_encode([
            'success' => true,
            'message' => '✅ Login realizado com sucesso.',
            'tipo' => $_SESSION['tipo']  // Envia o tipo de usuário para o frontend
        ]);

    } else {
        echo json_encode(['erro' => '❌ Senha incorreta.']);
    }
} else {
    echo json_encode(['erro' => '❌ Usuário não encontrado.']);
}



