package cl.codebridge.backend.controller;

import cl.codebridge.backend.dto.LoginRequestDTO;
import cl.codebridge.backend.dto.RegistroRequestDTO;
import cl.codebridge.backend.dto.UsuarioResponseDTO;
import cl.codebridge.backend.model.Docente;
import cl.codebridge.backend.model.Estudiante;
import cl.codebridge.backend.model.Rol;
import cl.codebridge.backend.model.Usuario;
import cl.codebridge.backend.repository.UsuarioRepository;
import cl.codebridge.backend.security.JwtService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:8443")
@RequiredArgsConstructor
@Tag(name = "Autenticación", description = "Registro e inicio de sesión de estudiantes y docentes")
public class AuthController {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    @PostMapping("/register")
    public ResponseEntity<UsuarioResponseDTO> registrar(@Valid @RequestBody RegistroRequestDTO request) {
        String correoLimpio = request.correo().trim().toLowerCase();
        if (usuarioRepository.existsByCorreoIgnoreCase(correoLimpio)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "El correo ya está registrado: " + correoLimpio);
        }

        Rol rolAsignado = request.rol() != null ? request.rol() : Rol.ESTUDIANTE;
        String nombreLimpio = request.nombreCompleto().trim();
        String passwordHash = passwordEncoder.encode(request.password());

        Usuario nuevo;
        if (rolAsignado == Rol.DOCENTE) {
            nuevo = Docente.builder()
                    .nombreCompleto(nombreLimpio)
                    .correo(correoLimpio)
                    .password(passwordHash)
                    .rol(Rol.DOCENTE)
                    .activo(true)
                    .build();
        } else {
            rolAsignado = Rol.ESTUDIANTE;
            nuevo = Estudiante.builder()
                    .nombreCompleto(nombreLimpio)
                    .correo(correoLimpio)
                    .password(passwordHash)
                    .rol(Rol.ESTUDIANTE)
                    .activo(true)
                    .build();
        }

        Usuario guardado = usuarioRepository.save(nuevo);
        String token = jwtService.generarToken(guardado.getCorreo(), guardado.getRol().name());
        return ResponseEntity.status(HttpStatus.CREATED).body(mapear(guardado, token));
    }

    @PostMapping("/login")
    public ResponseEntity<UsuarioResponseDTO> login(@Valid @RequestBody LoginRequestDTO request) {
        Usuario usuario = usuarioRepository.findByCorreoIgnoreCase(request.correo().trim().toLowerCase())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Credenciales inválidas"));

        if (!Boolean.TRUE.equals(usuario.getActivo()) || !passwordEncoder.matches(request.password(), usuario.getPassword())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Credenciales inválidas");
        }

        String rolNombre = usuario.getRol() != null ? usuario.getRol().name() : Rol.ESTUDIANTE.name();
        String token = jwtService.generarToken(usuario.getCorreo(), rolNombre);
        return ResponseEntity.ok(mapear(usuario, token));
    }

    private UsuarioResponseDTO mapear(Usuario u, String token) {
        return new UsuarioResponseDTO(
                u.getId(),
                u.getNombreCompleto(),
                u.getCorreo(),
                u.getRol(),
                u.getFechaRegistro(),
                token
        );
    }
}