package cl.codebridge.backend.service;

import cl.codebridge.backend.dto.NotaEstudianteRequestDTO;
import cl.codebridge.backend.dto.NotaEstudianteResponseDTO;

import java.util.List;

public interface NotaEstudianteService {

    List<NotaEstudianteResponseDTO> listarMias(String correoEstudiante);

    NotaEstudianteResponseDTO obtenerMiaPorId(Long id, String correoEstudiante);

    NotaEstudianteResponseDTO crearMia(String correoEstudiante, NotaEstudianteRequestDTO request);

    NotaEstudianteResponseDTO actualizarMia(Long id, String correoEstudiante, NotaEstudianteRequestDTO request);

    void eliminarMia(Long id, String correoEstudiante);

    NotaEstudianteResponseDTO crearParaEstudiante(String correoEstudianteDestino, NotaEstudianteRequestDTO request);
}