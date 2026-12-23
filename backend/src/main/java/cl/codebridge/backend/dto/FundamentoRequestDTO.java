package cl.codebridge.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record FundamentoRequestDTO(
        @NotBlank(message = "El título es obligatorio")
        @Size(max = 255, message = "El título no puede superar los 255 caracteres")
        String titulo,

        @Size(max = 500, message = "La descripción no puede superar los 500 caracteres")
        String descripcion,

        @NotBlank(message = "El contenido HTML es obligatorio")
        String contenidoHtml,

        @NotBlank(message = "La categoría es obligatoria")
        String categoria,

        Boolean publicado,

        @Size(max = 600, message = "La analogía no puede superar los 600 caracteres")
        String analogia
) {}