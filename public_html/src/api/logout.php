<?php
// logout.php
session_start();
session_destroy(); // Destrói todas as variáveis de sessão
header("Location: /index.html"); // Redireciona para a página inicial
exit();
?>
