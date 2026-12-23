package cl.codebridge.backend.dto;

import java.time.LocalDateTime;

public record FundamentoResponseDTO(
        Long id,
        String titulo,
        String descripcion,
        String contenidoHtml,
        String categoria,
        Boolean publicado,
        LocalDateTime fechaCreacion,
        LocalDateTime fechaActualizacion,
        String creadoPor,
        String modificadoPor,
        Long version,
        String analogia

) {}