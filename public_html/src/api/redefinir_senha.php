<?php
require_once __DIR__ . '/../../config/db_connect.php';

header('Content-Type: application/json; charset=utf-8');

// 🟦 Entrada segura: Captura os dados do formulário
$usuario        = $_POST['usuario'] ?? '';  // Usuário vindo do formulário
$novaSenha      = $_POST['novaSenha'] ?? ''; // Nova senha
$confirmarSenha = $_POST['confirmarSenha'] ?? ''; // Confirmar senha

// 🟥 Validações obrigatórias
if (empty($usuario) || empty($novaSenha) || empty($confirmarSenha)) {
    echo json_encode(['erro' => '❌ Dados incompletos.']);
    exit;
}

// Verifique também se a senha confirmada é igual à nova senha
if ($novaSenha !== $confirmarSenha) {
    echo json_encode(['erro' => '❌ As senhas não coincidem.']);
    exit;
}

// 🟨 Validação de senha forte
$senhaForteRegex = '/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/';
if (!preg_match($senhaForteRegex, $novaSenha)) {
    echo json_encode(['erro' => '❌ A senha deve ter no mínimo 8 caracteres, incluindo letra minúscula, maiúscula, número e caractere especial.']);
    exit;
}

// 🔒 Gera hash seguro da senha
$hash = password_hash($novaSenha, PASSWORD_DEFAULT);

// 🔁 Atualiza no banco
$stmt = $conn->prepare("UPDATE usuarios SET senha = ? WHERE email = ?");
if (!$stmt) {
    echo json_encode(['erro' => '❌ Erro na preparação da query: ' . $conn->error]);
    exit;
}

// 📝 Bindando o valor do hash e do email (usuário)
$stmt->bind_param("ss", $hash, $usuario);

// 🧑‍💻 Executando a query para atualizar a senha
if ($stmt->execute()) {
    echo json_encode(['sucesso' => true]);
} else {
    echo json_encode(['erro' => '❌ Erro ao atualizar senha: ' . $stmt->error]);
}
?>
