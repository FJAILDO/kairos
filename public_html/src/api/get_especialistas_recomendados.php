<?php
// Caminho: /src/api/get_especialistas_recomendados.php
include_once '../../config/db_connect.php';

// Recebe os sintomas selecionados como parâmetro da URL
$sintomas = $_GET['sintomas'] ?? '';  // Sintomas em formato de string, separados por vírgula

// Verifica se a lista de sintomas foi fornecida
if (empty($sintomas)) {
    echo json_encode([]);
    exit;
}

// Transforma a string de sintomas em um array
$sintomasArray = explode(',', $sintomas);  // Exemplo: '1,2,3' => [1, 2, 3]

// Prepara a consulta para buscar especialistas com base nos sintomas selecionados
$sql = "
    SELECT 
        e.id AS especialista_id, 
        e.especialista,  -- Nome do especialista
        COUNT(s.id) AS quantidadeSintomas  -- Conta os sintomas tratados por cada especialista
    FROM 
        especialistas e
    JOIN 
        sintomas s ON e.id = s.idEspecialista  -- Faz o JOIN entre especialistas e sintomas
    WHERE 
        s.id IN (" . implode(',', array_map('intval', $sintomasArray)) . ")  -- Filtra pelos sintomas selecionados
    GROUP BY 
        e.id  -- Agrupa os resultados por especialista
    ORDER BY 
        quantidadeSintomas DESC  -- Ordena pelo número de sintomas tratados (do maior para o menor)
";

// Executa a consulta no banco de dados
$result = $conn->query($sql);

// Inicializa um array para armazenar os especialistas
$especialistas = [];

// Verifica se há resultados
if ($result->num_rows > 0) {
    // Preenche o array com os dados dos especialistas
    while ($row = $result->fetch_assoc()) {
        $especialistas[] = [
            'especialista_id'    => (int)$row['especialista_id'], // <-- adicionado
            'especialista' => $row['especialista'],  // Nome do especialista
            'quantidadeSintomas' => $row['quantidadeSintomas']  // Quantidade de sintomas que o especialista trata
        ];
    }
}

// Retorna os dados dos especialistas em formato JSON
echo json_encode($especialistas);

// Fecha a conexão com o banco de dados
$conn->close();
?>
