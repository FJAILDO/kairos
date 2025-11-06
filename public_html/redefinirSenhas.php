<?php
// validar usuario na sessão

?>

<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
    <meta name="description" content="Plataforma de agendamento médico do Kairos ESI. Informe seus sintomas e agende consultas com especialistas.">

    <title>Home do Paciente - Kairos ESI</title>
    <!-- Link para o CSS do Select2 -->
    <link href="https://cdn.jsdelivr.net/npm/select2@4.0.13/dist/css/select2.min.css" rel="stylesheet" />

    <!-- Outros links e scripts do projeto -->
    <script src="https://code.jquery.com/jquery-3.6.0.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/select2@4.0.13/dist/js/select2.min.js"></script>

    <!-- Seu CSS personalizado -->
    <link rel="stylesheet" href="assets/css/styles.css?v=1.0.1">
     <link rel="stylesheet" href="assets/css/home_paciente.css?v=1.0.1">
</head>
<body>

    <!-- Cabeçalho -->
    <div id="header"></div> <!-- Cabeçalho será carregado aqui -->

    <div class="container mt-5">
        <div class="card mx-auto shadow" style="max-width: 500px;">
            <div class="card-body">
                <h4 class="card-title text-center">Atualizar Senha</h4>
                <form method="POST" action="/src/api/redefinir_senha.php" id="cadastroSenhaForm">
                    <input type="hidden" name="usuario" value="<?= htmlspecialchars($usuario) ?>">

                    <div class="mb-3">
                        <label for="novaSenha" class="form-label">Nova Senha:</label>
                        <input type="password" class="form-control" name="novaSenha" required>
                    </div>

                    <div class="mb-3">
                        <label for="confirmarSenha" class="form-label">Confirmar Senha:</label>
                        <input type="password" class="form-control" name="confirmarSenha" required>
                            <small class="text-muted d-block mt-1">
                                A senha deve conter no mínimo <strong>8 caracteres</strong>, incluindo
                                <strong>letra minúscula</strong>, <strong>letra maiúscula</strong>,
                                <strong>número</strong> e <strong>caractere especial</strong>.
                            </small>
                    </div>

                    <input type="hidden" name="usuario" value="demo@kairos.app">


                    <button type="submit" class="btn btn-primary w-100">Atualizar</button>
                </form>
            </div>
        </div>
    </div>

    <!-- Rodapé -->
    <div id="footer"></div> <!-- Rodapé será carregado aqui -->


    <!-- ✅ Bootstrap CSS -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">

    <!-- ✅ SweetAlert2 -->
    <script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>

    <!-- ✅ Bootstrap JS -->
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>

    <!-- ✅ Scripts do sistema -->
    <script src="assets/js/app.js?v=1.0.5"></script>
    <script src="assets/js/alert.js"></script>
    <script src="assets/js/redefinirSenha.js?v=1.0.48"></script>


</body>
</html>
