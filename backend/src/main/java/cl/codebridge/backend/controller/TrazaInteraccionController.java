package cl.codebridge.backend.controller;

import cl.codebridge.backend.document.TrazaInteraccion;
import cl.codebridge.backend.repository.TrazaInteraccionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/trazas")
@CrossOrigin(origins = "http://localhost:8443")
@RequiredArgsConstructor
public class TrazaInteraccionController {

    private final TrazaInteraccionRepository trazaInteraccionRepository;

    public record TrazaRequestDTO(
            Long fundamentoId,
            String tipoEvento,
            String detalle,
            Integer segundosDedicados
    ) {}

    @PostMapping
    public ResponseEntity<TrazaInteraccion> registrar(
            @RequestBody TrazaRequestDTO request,
            Authentication authentication) {
        if (authentication == null || authentication.getName() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Usuario no autenticado");
        }

        TrazaInteraccion traza = TrazaInteraccion.builder()
                .correoUsuario(authentication.getName().trim().toLowerCase())
                .fundamentoId(request.fundamentoId())
                .tipoEvento(request.tipoEvento() != null ? request.tipoEvento().trim() : "VISUALIZACION")
                .detalle(request.detalle())
                .segundosDedicados(request.segundosDedicados() != null ? request.segundosDedicados() : 0)
                .fechaEvento(LocalDateTime.now())
                .build();

        return ResponseEntity.status(HttpStatus.CREATED).body(trazaInteraccionRepository.save(traza));
    }

    @GetMapping("/mias")
    public ResponseEntity<List<TrazaInteraccion>> mias(Authentication authentication) {
        if (authentication == null || authentication.getName() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Usuario no autenticado");
        }
        String correo = authentication.getName().trim().toLowerCase();
        return ResponseEntity.ok(trazaInteraccionRepository.findByCorreoUsuarioOrderByFechaEventoDesc(correo));
    }

    @GetMapping
    @PreAuthorize("hasRole('DOCENTE')")
    public ResponseEntity<List<TrazaInteraccion>> listarRecientes() {
        return ResponseEntity.ok(trazaInteraccionRepository.findTop50ByOrderByFechaEventoDesc());
    }
}