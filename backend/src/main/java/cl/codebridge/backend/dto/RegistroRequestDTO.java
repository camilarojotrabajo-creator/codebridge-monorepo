package cl.codebridge.backend.dto;

import cl.codebridge.backend.model.Rol;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record RegistroRequestDTO(
        @NotBlank(message = "El nombre completo es obligatorio")
        @Size(max = 120)
        String nombreCompleto,

        @NotBlank(message = "El correo es obligatorio")
        @Email(message = "Formato de correo inválido")
        String correo,

        @NotBlank(message = "La contraseña es obligatoria")
        @Size(min = 4, max = 100, message = "La contraseña debe tener al menos 4 caracteres")
        String password,

        @NotNull(message = "El rol es obligatorio")
        Rol rol
) {}