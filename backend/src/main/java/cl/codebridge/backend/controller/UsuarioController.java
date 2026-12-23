package cl.codebridge.backend.controller;

import cl.codebridge.backend.dto.UsuarioResponseDTO;
import cl.codebridge.backend.model.Rol;
import cl.codebridge.backend.repository.UsuarioRepository;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/usuarios")
@CrossOrigin(origins = "http://localhost:8443")
@RequiredArgsConstructor
@Tag(name = "Usuarios", description = "Listado de estudiantes para asignación de recursos")
public class UsuarioController {

    private final UsuarioRepository usuarioRepository;

    @GetMapping("/estudiantes")
    public List<UsuarioResponseDTO> listarEstudiantes() {
        return usuarioRepository.findByRolAndActivoTrue(Rol.ESTUDIANTE)
                .stream()
                .map(u -> new UsuarioResponseDTO(
                        u.getId(),
                        u.getNombreCompleto(),
                        u.getCorreo(),
                        u.getRol(),
                        u.getFechaRegistro(),
                        null // nunca devolver token en listados
                ))
                .toList();
    }
}