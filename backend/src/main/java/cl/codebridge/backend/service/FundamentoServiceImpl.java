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

import java.time.LocalDateTime;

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
                .analogia(request.analogia())
                .eliminado(false)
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
        existente.setAnalogia(request.analogia());
        if (request.publicado() != null) {
            existente.setPublicado(request.publicado());
        }

        return mapearAResponse(fundamentoRepository.save(existente));
    }

    @Override
    @Transactional
    public FundamentoResponseDTO cambiarEstadoPublicacion(Long id) {
        Fundamento existente = buscarEntidadPorId(id);
        existente.setPublicado(!Boolean.TRUE.equals(existente.getPublicado()));
        return mapearAResponse(fundamentoRepository.save(existente));
    }

    @Override
    @Transactional
    public void eliminar(Long id) {
        Fundamento existente = buscarEntidadPorId(id);
        existente.setEliminado(true);
        existente.setFechaEliminacion(LocalDateTime.now());
        fundamentoRepository.save(existente);
    }

    @Override
    @Transactional
    public FundamentoResponseDTO restaurar(Long id) {
        Fundamento existente = buscarEntidadPorId(id);
        existente.setEliminado(false);
        existente.setFechaEliminacion(null);
        return mapearAResponse(fundamentoRepository.save(existente));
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
                f.getFechaCreacion(),
                f.getFechaActualizacion(),
                f.getCreadoPor(),
                f.getModificadoPor(),
                f.getVersion(),
                f.getAnalogia()
        );
    }
}