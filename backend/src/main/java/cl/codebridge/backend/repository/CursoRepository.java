package cl.codebridge.backend.repository;

import cl.codebridge.backend.model.Curso;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CursoRepository extends JpaRepository<Curso, Long> {
    List<Curso> findByEliminadoFalse();
    Optional<Curso> findByIdAndEliminadoFalse(Long id);
    boolean existsByCodigoIgnoreCaseAndEliminadoFalse(String codigo);
}