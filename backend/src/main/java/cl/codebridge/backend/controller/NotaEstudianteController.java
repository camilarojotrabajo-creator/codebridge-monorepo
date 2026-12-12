package cl.codebridge.backend.controller;

import cl.codebridge.backend.dto.NotaEstudianteRequestDTO;
import cl.codebridge.backend.dto.NotaEstudianteResponseDTO;
import cl.codebridge.backend.service.NotaEstudianteService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/notas")
@CrossOrigin(origins = "http://localhost:8443")
@RequiredArgsConstructor
public class NotaEstudianteController {

    private final NotaEstudianteService notaEstudianteService;

    @GetMapping("/mias")
    @PreAuthorize("hasRole('ESTUDIANTE')")
    public ResponseEntity<List<NotaEstudianteResponseDTO>> listarMias(Authentication authentication) {
        return ResponseEntity.ok(notaEstudianteService.listarMias(obtenerCorreo(authentication)));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ESTUDIANTE')")
    public ResponseEntity<NotaEstudianteResponseDTO> obtenerPorId(
            @PathVariable Long id,
            Authentication authentication) {
        return ResponseEntity.ok(notaEstudianteService.obtenerMiaPorId(id, obtenerCorreo(authentication)));
    }

    @PostMapping
    @PreAuthorize("hasRole('ESTUDIANTE')")
    public ResponseEntity<NotaEstudianteResponseDTO> crear(
            @Valid @RequestBody NotaEstudianteRequestDTO request,
            Authentication authentication) {
        NotaEstudianteResponseDTO creada = notaEstudianteService.crearMia(obtenerCorreo(authentication), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(creada);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ESTUDIANTE')")
    public ResponseEntity<NotaEstudianteResponseDTO> actualizar(
            @PathVariable Long id,
            @Valid @RequestBody NotaEstudianteRequestDTO request,
            Authentication authentication) {
        return ResponseEntity.ok(notaEstudianteService.actualizarMia(id, obtenerCorreo(authentication), request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ESTUDIANTE')")
    public ResponseEntity<Void> eliminar(
            @PathVariable Long id,
            Authentication authentication) {
        notaEstudianteService.eliminarMia(id, obtenerCorreo(authentication));
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/docente")
    @PreAuthorize("hasRole('DOCENTE')")
    public ResponseEntity<NotaEstudianteResponseDTO> crearParaEstudiante(
            @RequestParam String correoEstudiante,
            @Valid @RequestBody NotaEstudianteRequestDTO request) {
        NotaEstudianteResponseDTO creada = notaEstudianteService.crearParaEstudiante(correoEstudiante, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(creada);
    }

    private String obtenerCorreo(Authentication authentication) {
        if (authentication == null || authentication.getName() == null || authentication.getName().isBlank()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Usuario no autenticado");
        }
        return authentication.getName();
    }
}