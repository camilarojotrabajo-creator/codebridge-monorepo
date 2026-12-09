package cl.codebridge.backend.repository;

import cl.codebridge.backend.model.NotaEstudiante;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface NotaEstudianteRepository extends JpaRepository<NotaEstudiante, Long> {
    List<NotaEstudiante> findByEstudianteCorreoIgnoreCaseAndEliminadoFalse(String correo);
    Optional<NotaEstudiante> findByIdAndEliminadoFalse(Long id);
}