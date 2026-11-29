package cl.codebridge.backend.controller;

import cl.codebridge.backend.dto.LoginRequestDTO;
import cl.codebridge.backend.dto.RegistroRequestDTO;
import cl.codebridge.backend.dto.UsuarioResponseDTO;
import cl.codebridge.backend.model.Usuario;
import cl.codebridge.backend.repository.UsuarioRepository;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:8443")
@RequiredArgsConstructor
@Tag(name = "Autenticación", description = "Registro e inicio de sesión de estudiantes y docentes")
public class AuthController {

    private final UsuarioRepository usuarioRepository;

    @PostMapping("/register")
    public ResponseEntity<UsuarioResponseDTO> registrar(@Valid @RequestBody RegistroRequestDTO request) {
        String correoLimpio = request.correo().trim().toLowerCase();
        if (usuarioRepository.existsByCorreoIgnoreCase(correoLimpio)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "El correo ya está registrado: " + correoLimpio);
        }

        Usuario nuevo = Usuario.builder()
                .nombreCompleto(request.nombreCompleto().trim())
                .correo(correoLimpio)
                .password(request.password())
                .rol(request.rol())
                .build();

        Usuario guardado = usuarioRepository.save(nuevo);
        return ResponseEntity.status(HttpStatus.CREATED).body(mapear(guardado));
    }

    @PostMapping("/login")
    public ResponseEntity<UsuarioResponseDTO> login(@Valid @RequestBody LoginRequestDTO request) {
        Usuario usuario = usuarioRepository.findByCorreoIgnoreCase(request.correo().trim())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Credenciales inválidas"));

        if (!usuario.getPassword().equals(request.password())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Credenciales inválidas");
        }

        return ResponseEntity.ok(mapear(usuario));
    }

    private UsuarioResponseDTO mapear(Usuario u) {
        return new UsuarioResponseDTO(
                u.getId(),
                u.getNombreCompleto(),
                u.getCorreo(),
                u.getRol(),
                u.getFechaRegistro()
        );
    }
}