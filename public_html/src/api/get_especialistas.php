<?php
// Caminho: /src/api/get_especialistas.php

include_once __DIR__ . '/../../config/db_connect.php';

// Consultar especialistas no banco de dados
$sql = "SELECT id, especialista FROM especialistas ORDER BY especialista";
$result = $conn->query($sql);

if ($result->num_rows > 0) {
    $especialistas = [];
    
    // Coletar os dados dos especialistas
    while ($row = $result->fetch_assoc()) {
        $especialistas[] = $row;
    }
    
    // Retornar os dados em formato JSON
    echo json_encode(['ok' => true, 'especialistas' => $especialistas]);
} else {
    echo json_encode(['ok' => false, 'mensagem' => 'Nenhum especialista encontrado']);
}

$conn->close();
?>
