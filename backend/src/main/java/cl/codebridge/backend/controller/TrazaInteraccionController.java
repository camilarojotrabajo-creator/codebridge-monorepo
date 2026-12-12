package cl.codebridge.backend.controller;

import cl.codebridge.backend.document.TrazaInteraccion;
import cl.codebridge.backend.service.TrazaInteraccionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/trazas")
@CrossOrigin(origins = "http://localhost:8443")
@RequiredArgsConstructor
public class TrazaInteraccionController {

    private final TrazaInteraccionService trazaInteraccionService;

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
        String correo = (authentication != null) ? authentication.getName() : null;
        if (correo == null || correo.isBlank()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Usuario no autenticado");
        }
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(trazaInteraccionService.registrarTraza(correo, request));
    }

    @GetMapping("/mias")
    public ResponseEntity<List<TrazaInteraccion>> mias(Authentication authentication) {
        String correo = (authentication != null) ? authentication.getName() : null;
        if (correo == null || correo.isBlank()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Usuario no autenticado");
        }
        return ResponseEntity.ok(trazaInteraccionService.listarPorUsuario(correo));
    }

    @GetMapping
    @PreAuthorize("hasRole('DOCENTE')")
    public ResponseEntity<List<TrazaInteraccion>> listarRecientes() {
        return ResponseEntity.ok(trazaInteraccionService.listarRecientesDocente());
    }
}