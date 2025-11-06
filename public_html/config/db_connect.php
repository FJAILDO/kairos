<?php
// Caminho: /public_html/config/db_connect.php
declare(strict_types=1);

// Sempre retorne JSON limpo (sem HTML de erros)
header('Content-Type: application/json; charset=utf-8');
ini_set('display_errors', '0');          // Não imprimir erros na saída
ini_set('display_startup_errors', '0');
mysqli_report(MYSQLI_REPORT_OFF);        // Não lançar exceções automáticas

// Credenciais do banco de dados
$servername = "10.132.36.3";  // Ou "localhost" se o MySQL estiver no mesmo host
$username   = "kaairoos1d299af1_fjaKairos";
$password   = "f.3xkkN4mbJBQopr";  
$dbname     = "kaairoos1d299af1_kairos";

// Conexão com o banco de dados
$conn = @new mysqli($servername, $username, $password, $dbname);
if ($conn->connect_errno) {
    echo json_encode([
        'ok'    => false,
        'erro'  => 'Falha na conexão',
        'cod'   => $conn->connect_errno,
        'msg'   => $conn->connect_error,
        'host'  => $servername,
        'db'    => $dbname,
        'user'  => $username
    ]);
    exit;  // Garante que o código pare aqui e retorne o erro
}

$conn->set_charset('utf8mb4');
