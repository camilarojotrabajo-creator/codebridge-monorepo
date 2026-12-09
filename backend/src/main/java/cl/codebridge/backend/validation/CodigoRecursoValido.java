package cl.codebridge.backend.validation;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;
import java.lang.annotation.*;

@Documented
@Constraint(validatedBy = CodigoRecursoValidator.class)
@Target({ElementType.FIELD, ElementType.PARAMETER})
@Retention(RetentionPolicy.RUNTIME)
public @interface CodigoRecursoValido {
    String message() default "{recurso.codigo.invalido}";
    Class<?>[] groups() default {};
    Class<? extends Payload>[] payload() default {};
}