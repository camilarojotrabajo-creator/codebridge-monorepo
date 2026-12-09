package cl.codebridge.backend.dto;

import cl.codebridge.backend.model.Rol;
import java.time.LocalDateTime;

public record UsuarioResponseDTO(
        Long id,
        String nombreCompleto,
        String correo,
        Rol rol,
        LocalDateTime fechaRegistro,
        String token
) {
    public UsuarioResponseDTO(Long id, String nombreCompleto, String correo, Rol rol, LocalDateTime fechaRegistro) {
        this(id, nombreCompleto, correo, rol, fechaRegistro, null);
    }
}