<?php
session_start();
header('Content-Type: application/json; charset=utf-8');

// Evita vazar HTML e garante log
ini_set('display_errors', '0');
ini_set('log_errors', '1');

// ✅ 1️⃣ Verifica se sessão está ativa
if (!isset($_SESSION['usuario'])) {
    echo json_encode(['erro' => '❌ Sessão expirada']);
    exit;
}

// ✅ 2️⃣ Verifica expiração por inatividade (15 minutos)
$tempoLimite = 900; // segundos
if (isset($_SESSION['ultimo_acesso']) && time() - $_SESSION['ultimo_acesso'] > $tempoLimite) {
    session_unset();
    session_destroy();
    echo json_encode(['erro' => '❌ Sessão expirada por inatividade']);
    exit;
}
$_SESSION['ultimo_acesso'] = time(); // atualiza carimbo de tempo

// ✅ 3️⃣ Verifica IP e User-Agent para segurança da sessão
if (
    !isset($_SESSION['ip']) || $_SESSION['ip'] !== $_SERVER['REMOTE_ADDR'] ||
    !isset($_SESSION['user_agent']) || $_SESSION['user_agent'] !== $_SERVER['HTTP_USER_AGENT']
) {
    session_unset();
    session_destroy();
    echo json_encode(['erro' => '❌ Sessão inválida ou possivelmente sequestrada']);
    exit;
}

// ✅ 4️⃣ Verifica origem/referer (protege contra requisições externas)
$origemPermitida = 'https://www.gestorjtbd.com.br';
$referer = $_SERVER['HTTP_REFERER'] ?? '';
$origin  = $_SERVER['HTTP_ORIGIN'] ?? '';

if (
    (stripos($referer, $origemPermitida) !== 0) &&
    (stripos($origin, $origemPermitida) !== 0)
) {
    echo json_encode(['erro' => '❌ Origem não permitida']);
    exit;
}

// ✅ 5️⃣ Carrega conexão com banco
require_once __DIR__ . '/../../config/db_connect.php';
