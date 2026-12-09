package cl.codebridge.backend.controller;

import cl.codebridge.backend.dto.FundamentoRequestDTO;
import cl.codebridge.backend.dto.FundamentoResponseDTO;
import cl.codebridge.backend.service.FundamentoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;

@RestController
@RequestMapping("/api/fundamentos")
@CrossOrigin(origins = "http://localhost:8443")
@RequiredArgsConstructor
public class FundamentoController {

    private final FundamentoService fundamentoService;

    @GetMapping
    public ResponseEntity<Page<FundamentoResponseDTO>> listarPublicados(
            @RequestParam(required = false) String categoria,
            @RequestParam(required = false) String busqueda,
            @PageableDefault(size = 9, sort = "fechaCreacion", direction = Sort.Direction.DESC) Pageable pageable) {
        return ResponseEntity.ok(fundamentoService.listarPublicados(categoria, busqueda, pageable));
    }

    @GetMapping("/todos")
    @PreAuthorize("hasRole('DOCENTE')")
    public ResponseEntity<Page<FundamentoResponseDTO>> listarTodos(
            @RequestParam(required = false) String categoria,
            @RequestParam(required = false) String busqueda,
            @PageableDefault(size = 10, sort = "fechaCreacion", direction = Sort.Direction.DESC) Pageable pageable) {
        return ResponseEntity.ok(fundamentoService.listarTodos(categoria, busqueda, pageable));
    }

    @GetMapping("/{id}")
    public ResponseEntity<FundamentoResponseDTO> obtenerPorId(@PathVariable Long id) {
        return ResponseEntity.ok(fundamentoService.obtenerPorId(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('DOCENTE')")
    public ResponseEntity<FundamentoResponseDTO> crear(@Valid @RequestBody FundamentoRequestDTO request) {
        FundamentoResponseDTO creado = fundamentoService.crear(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(creado);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('DOCENTE')")
    public ResponseEntity<FundamentoResponseDTO> actualizar(
            @PathVariable Long id,
            @Valid @RequestBody FundamentoRequestDTO request) {
        return ResponseEntity.ok(fundamentoService.actualizar(id, request));
    }

    @PatchMapping("/{id}/estado")
    @PreAuthorize("hasRole('DOCENTE')")
    public ResponseEntity<FundamentoResponseDTO> cambiarEstado(@PathVariable Long id) {
        return ResponseEntity.ok(fundamentoService.cambiarEstadoPublicacion(id));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('DOCENTE')")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        fundamentoService.eliminar(id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/restaurar")
    @PreAuthorize("hasRole('DOCENTE')")
    public ResponseEntity<FundamentoResponseDTO> restaurar(@PathVariable Long id) {
        return ResponseEntity.ok(fundamentoService.restaurar(id));
    }
}