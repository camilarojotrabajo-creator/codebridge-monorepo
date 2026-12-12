package cl.codebridge.backend.validation;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

import java.util.regex.Pattern;

public class CorreoInstitucionalValidator implements ConstraintValidator<CorreoInstitucionalValido, String> {

    private static final Pattern PATRON_CORREO = Pattern.compile("^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$");

    @Override
    public boolean isValid(String value, ConstraintValidatorContext context) {
        if (value == null || value.isBlank()) {
            return true; // Dejar que @NotBlank/@NotNull validen obligatoriedad si aplica
        }
        return PATRON_CORREO.matcher(value.trim()).matches();
    }
}