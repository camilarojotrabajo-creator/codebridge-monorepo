package cl.codebridge.backend.validation;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;

import java.lang.annotation.*;

@Documented
@Constraint(validatedBy = CorreoInstitucionalValidator.class)
@Target({ElementType.FIELD, ElementType.PARAMETER})
@Retention(RetentionPolicy.RUNTIME)
public @interface CorreoInstitucionalValido {
    String message() default "{usuario.email.invalido}";
    Class<?>[] groups() default {};
    Class<? extends Payload>[] payload() default {};
}