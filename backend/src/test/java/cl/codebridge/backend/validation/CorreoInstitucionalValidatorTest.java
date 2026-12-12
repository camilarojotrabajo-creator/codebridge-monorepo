package cl.codebridge.backend.validation;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class CorreoInstitucionalValidatorTest {

    private CorreoInstitucionalValidator validator;

    @BeforeEach
    void setUp() {
        validator = new CorreoInstitucionalValidator();
    }

    @Test
    void isValid_cuandoCorreoValido_retornaTrue() {
        assertTrue(validator.isValid("camila.roja@codebridge.cl", null));
        assertTrue(validator.isValid("  docente@instituto.edu.cl  ", null));
    }

    @Test
    void isValid_cuandoNuloOEnBlanco_retornaTrueParaNoDuplicarNotBlank() {
        assertTrue(validator.isValid(null, null));
        assertTrue(validator.isValid("   ", null));
    }

    @Test
    void isValid_cuandoFormatoInvalido_retornaFalse() {
        assertFalse(validator.isValid("correo-sin-arroba", null));
        assertFalse(validator.isValid("usuario@dominio", null));
    }
}