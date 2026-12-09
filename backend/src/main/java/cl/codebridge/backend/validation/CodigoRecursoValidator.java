package cl.codebridge.backend.validation;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

public class CodigoRecursoValidator implements ConstraintValidator<CodigoRecursoValido, String> {

    @Override
    public boolean isValid(String value, ConstraintValidatorContext context) {
        if (value == null || value.isBlank()) {
            return true;
        }
        return value.trim().matches("^CB-[0-9]{3}$");
    }
}