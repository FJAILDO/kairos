<?php
// Caminho: /public_html/login.php
session_start();

// Se o usuário já estiver logado, redireciona para a página principal
if (isset($_SESSION['usuario'])) {
    header("Location: home_paciente.html");
    exit();
}
?>

<!doctype html>
<html lang="pt-br">
<head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Login - Kairós ESI</title>
    <link rel="icon" href="/assets/icons/favicon.png" sizes="32x32">
    <link rel="apple-touch-icon" href="/assets/icons/apple-touch-icon.png">
    <link rel="manifest" href="/site.webmanifest">
        
    <!-- Estilo específico do login -->
    <link rel="stylesheet" href="/assets/css/login.css?v=1.0.61" /> 
</head>
<body>
    <main class="login-container">
        <section class="login-box">
            <div class="logo">
                <img src="/assets/icons/kairos_ESI2.png" alt="Kairos Logo">
            </div>
            <h2 class="text-center">Entrar na Plataforma</h2>

            <!-- Formulário de Login -->
            <form id="loginForm" method="POST" action="src/api/login_autentica.php"  class="login-form">
                <div class="mb-3">
                    <label for="username" class="form-label">Usuário</label>
                    <input type="text" id="username" class="form-control" name="username" placeholder="Digite seu usuário" required />
                </div>

                <div class="mb-3">
                    <label for="password" class="form-label">Senha</label>
                    <input type="password" id="password" class="form-control" name="password" placeholder="Digite sua senha" required />
                </div>

                <!-- Botão para testar a conexão com o banco (agora com o ID 'btnEntrar') -->
                <button type="submit" id="btnEntrar" class="btn btn-primary">Entrar</button>

                <div id="mensagemLogin" class="login-msg" style="margin-top: 12px;"></div>

                <p class="text-center mt-3">
                    <a href="#" id="linkNovaSenha">Cadastrar nova senha</a>
                </p>
            </form>
        </section>
    </main>

    <!-- Referência ao script login.js -->
    <script src="assets/js/alert.js?v=1.0.1"></script>
    <script src="assets/js/login.js?v=1.0.75" defer></script>
</body>
</html>

<?php
// Caminho para o rodapé
include('footer.html');
?>
