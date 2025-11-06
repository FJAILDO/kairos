<?php
// Caminho: /public_html/src/api/get_sintomas.php
declare(strict_types=1);

/*
 * Usa o header/erros da conexão centralizada (db_connect.php)
 * e mantém compatível com o uso atual do autocomplete (?search=).
 * Novidades:
 *   - ?all=1 => ignora 'search' e retorna todos até 'limit'
 *   - ?limit=500 (padrão 10 quando não for all=1)
 */

include_once '../../config/db_connect.php';

// Parâmetros
$search = isset($_GET['search']) ? trim((string)$_GET['search']) : '';
$all    = isset($_GET['all']) ? (int)$_GET['all'] : 0;

// Limite (seguro)
$limitParam = isset($_GET['limit']) ? (int)$_GET['limit'] : 500;
$limit = max(1, min($limitParam, 1000)); // 1..1000

// Quando all=1, ignora 'search'
$like = $all === 1 ? '%' : '%' . $search . '%';

// No fluxo autocomplete antigo, se não informar limit, mantém 10
if ($all !== 1 && !isset($_GET['limit'])) {
    $limit = 10;
}

$sql = "SELECT id, sintoma, idEspecialista
        FROM sintomas
        WHERE sintoma LIKE ?
        ORDER BY sintoma ASC
        LIMIT $limit"; // LIMIT precisa ser literal já sanitizado

$stmt = $conn->prepare($sql);
if ($stmt === false) {
    echo json_encode(['ok' => false, 'mensagem' => 'Falha ao preparar consulta.']);
    exit;
}

$stmt->bind_param('s', $like);
$stmt->execute();
$res = $stmt->get_result();

$out = [];
while ($row = $res->fetch_assoc()) {
    $out[] = [
        'id'             => (int)$row['id'],
        'sintoma'        => (string)$row['sintoma'],
        'idEspecialista' => isset($row['idEspecialista']) ? (int)$row['idEspecialista'] : null,
    ];
}

echo json_encode($out);
$stmt->close();
$conn->close();
