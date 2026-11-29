package cl.codebridge.backend.dto;

import cl.codebridge.backend.model.Rol;
import java.time.LocalDateTime;

public record UsuarioResponseDTO(
        Long id,
        String nombreCompleto,
        String correo,
        Rol rol,
        LocalDateTime fechaRegistro
) {}