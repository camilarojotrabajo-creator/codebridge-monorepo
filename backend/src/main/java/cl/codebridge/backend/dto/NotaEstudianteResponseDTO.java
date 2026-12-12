package cl.codebridge.backend.dto;

import java.time.LocalDateTime;

public record NotaEstudianteResponseDTO(
        Long id,
        String titulo,
        String contenido,
        Boolean comprendido,
        Long fundamentoId,
        String tituloFundamento,
        String correoEstudiante,
        LocalDateTime fechaCreacion,
        LocalDateTime fechaActualizacion
) {}