package cl.codebridge.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record NotaEstudianteRequestDTO(
        @NotBlank(message = "El título del apunte es obligatorio")
        @Size(max = 150, message = "El título no puede superar los 150 caracteres")
        String titulo,

        @NotBlank(message = "El contenido del apunte es obligatorio")
        String contenido,

        @NotNull(message = "El fundamento es obligatorio")
        Long fundamentoId,

        Boolean comprendido
) {}