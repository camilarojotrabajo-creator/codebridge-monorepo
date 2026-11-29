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
import org.springframework.web.bind.annotation.*;

/**
 * Controlador REST que expone los endpoints paginados para la gestión y consulta de fundamentos.
 */
@RestController
@RequestMapping("/api/fundamentos")
@CrossOrigin(origins = "http://localhost:8443")
@RequiredArgsConstructor
public class FundamentoController {

    private final FundamentoService fundamentoService;

    /**
     * Lista los fundamentos publicados con filtros opcionales y paginación (vista estudiante).
     */
    @GetMapping
    public ResponseEntity<Page<FundamentoResponseDTO>> listarPublicados(
            @RequestParam(required = false) String categoria,
            @RequestParam(required = false) String busqueda,
            @PageableDefault(size = 9, sort = "fechaCreacion", direction = Sort.Direction.DESC) Pageable pageable) {
        return ResponseEntity.ok(fundamentoService.listarPublicados(categoria, busqueda, pageable));
    }

    /**
     * Lista todos los fundamentos incluyendo borradores/desactivados (panel docente).
     */
    @GetMapping("/todos")
    public ResponseEntity<Page<FundamentoResponseDTO>> listarTodos(
            @RequestParam(required = false) String categoria,
            @RequestParam(required = false) String busqueda,
            @PageableDefault(size = 10, sort = "fechaCreacion", direction = Sort.Direction.DESC) Pageable pageable) {
        return ResponseEntity.ok(fundamentoService.listarTodos(categoria, busqueda, pageable));
    }

    /**
     * Obtiene el detalle completo de un fundamento por su identificador.
     */
    @GetMapping("/{id}")
    public ResponseEntity<FundamentoResponseDTO> obtenerPorId(@PathVariable Long id) {
        return ResponseEntity.ok(fundamentoService.obtenerPorId(id));
    }

    /**
     * Crea un nuevo fundamento validando sus campos y evitando títulos duplicados.
     */
    @PostMapping
    public ResponseEntity<FundamentoResponseDTO> crear(@Valid @RequestBody FundamentoRequestDTO request) {
        FundamentoResponseDTO creado = fundamentoService.crear(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(creado);
    }

    /**
     * Actualiza un fundamento existente.
     */
    @PutMapping("/{id}")
    public ResponseEntity<FundamentoResponseDTO> actualizar(
            @PathVariable Long id,
            @Valid @RequestBody FundamentoRequestDTO request) {
        return ResponseEntity.ok(fundamentoService.actualizar(id, request));
    }

    /**
     * Alterna el estado de publicación (publicado / desactivado) de un fundamento.
     */
    @PatchMapping("/{id}/estado")
    public ResponseEntity<FundamentoResponseDTO> cambiarEstado(@PathVariable Long id) {
        return ResponseEntity.ok(fundamentoService.cambiarEstadoPublicacion(id));
    }

    /**
     * Elimina un fundamento por su identificador.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        fundamentoService.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}