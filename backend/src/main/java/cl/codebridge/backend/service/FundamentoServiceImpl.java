package cl.codebridge.backend.service;

import cl.codebridge.backend.dto.FundamentoRequestDTO;
import cl.codebridge.backend.dto.FundamentoResponseDTO;
import cl.codebridge.backend.model.Fundamento;
import cl.codebridge.backend.repository.FundamentoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

/**
 * Implementación de reglas de negocio para los fundamentos de aprendizaje.
 */
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class FundamentoServiceImpl implements FundamentoService {

    private final FundamentoRepository fundamentoRepository;

    @Override
    public Page<FundamentoResponseDTO> listarPublicados(String categoria, String busqueda, Pageable pageable) {
        return fundamentoRepository.buscarPublicadosConFiltros(categoria, busqueda, pageable)
                .map(this::mapearAResponse);
    }

    @Override
    public Page<FundamentoResponseDTO> listarTodos(String categoria, String busqueda, Pageable pageable) {
        return fundamentoRepository.buscarTodosConFiltros(categoria, busqueda, pageable)
                .map(this::mapearAResponse);
    }

    @Override
    public FundamentoResponseDTO obtenerPorId(Long id) {
        Fundamento fundamento = buscarEntidadPorId(id);
        return mapearAResponse(fundamento);
    }

    @Override
    @Transactional
    public FundamentoResponseDTO crear(FundamentoRequestDTO request) {
        String tituloLimpio = request.titulo().trim();
        if (fundamentoRepository.existsByTituloIgnoreCase(tituloLimpio)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ya existe un fundamento con el título: " + tituloLimpio);
        }

        Fundamento nuevo = Fundamento.builder()
                .titulo(tituloLimpio)
                .descripcion(request.descripcion())
                .contenidoHtml(request.contenidoHtml())
                .categoria(request.categoria().trim())
                .publicado(request.publicado() != null ? request.publicado() : true)
                .build();

        return mapearAResponse(fundamentoRepository.save(nuevo));
    }

    @Override
    @Transactional
    public FundamentoResponseDTO actualizar(Long id, FundamentoRequestDTO request) {
        Fundamento existente = buscarEntidadPorId(id);
        String tituloLimpio = request.titulo().trim();

        if (fundamentoRepository.existsByTituloIgnoreCaseAndIdNot(tituloLimpio, id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ya existe otro fundamento con el título: " + tituloLimpio);
        }

        existente.setTitulo(tituloLimpio);
        existente.setDescripcion(request.descripcion());
        existente.setContenidoHtml(request.contenidoHtml());
        existente.setCategoria(request.categoria().trim());
        if (request.publicado() != null) {
            existente.setPublicado(request.publicado());
        }

        return mapearAResponse(fundamentoRepository.save(existente));
    }

    @Override
    @Transactional
    public FundamentoResponseDTO cambiarEstadoPublicacion(Long id) {
        Fundamento existente = buscarEntidadPorId(id);
        existente.setPublicado(!existente.getPublicado());
        return mapearAResponse(fundamentoRepository.save(existente));
    }

    @Override
    @Transactional
    public void eliminar(Long id) {
        if (!fundamentoRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Fundamento no encontrado con ID: " + id);
        }
        fundamentoRepository.deleteById(id);
    }

    private Fundamento buscarEntidadPorId(Long id) {
        return fundamentoRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Fundamento no encontrado con ID: " + id));
    }

    private FundamentoResponseDTO mapearAResponse(Fundamento f) {
        return new FundamentoResponseDTO(
                f.getId(),
                f.getTitulo(),
                f.getDescripcion(),
                f.getContenidoHtml(),
                f.getCategoria(),
                f.getPublicado(),
                f.getFechaCreacion()
        );
    }
}