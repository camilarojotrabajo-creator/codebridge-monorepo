package cl.codebridge.backend.service;

import cl.codebridge.backend.dto.FundamentoRequestDTO;
import cl.codebridge.backend.dto.FundamentoResponseDTO;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

/**
 * Contrato de negocio para la gestión de fundamentos conceptuales.
 */
public interface FundamentoService {

    Page<FundamentoResponseDTO> listarPublicados(String categoria, String busqueda, Pageable pageable);

    Page<FundamentoResponseDTO> listarTodos(String categoria, String busqueda, Pageable pageable);

    FundamentoResponseDTO obtenerPorId(Long id);

    FundamentoResponseDTO crear(FundamentoRequestDTO request);

    FundamentoResponseDTO actualizar(Long id, FundamentoRequestDTO request);

    FundamentoResponseDTO cambiarEstadoPublicacion(Long id);

    void eliminar(Long id);
}