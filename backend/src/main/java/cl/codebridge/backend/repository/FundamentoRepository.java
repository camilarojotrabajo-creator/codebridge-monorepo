package cl.codebridge.backend.repository;

import cl.codebridge.backend.model.Fundamento;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface FundamentoRepository extends JpaRepository<Fundamento, Long> {

    // Consultas derivadas para evitar duplicados al crear o editar
    boolean existsByTituloIgnoreCase(String titulo);
    boolean existsByTituloIgnoreCaseAndIdNot(String titulo, Long id);

    // 1. Consulta JPQL paginada para vista estudiante (solo publicados, con filtro opcional)
    @Query("""
           SELECT f FROM Fundamento f
           WHERE f.publicado = true
             AND (:categoria IS NULL OR :categoria = '' OR LOWER(f.categoria) = LOWER(:categoria))
             AND (:busqueda IS NULL OR :busqueda = ''
                  OR LOWER(f.titulo) LIKE LOWER(CONCAT('%', :busqueda, '%'))
                  OR LOWER(f.descripcion) LIKE LOWER(CONCAT('%', :busqueda, '%')))
           """)
    Page<Fundamento> buscarPublicadosConFiltros(
            @Param("categoria") String categoria,
            @Param("busqueda") String busqueda,
            Pageable pageable
    );

    // 2. Consulta JPQL paginada para panel docente (todos los estados, con filtro opcional)
    @Query("""
           SELECT f FROM Fundamento f
           WHERE (:categoria IS NULL OR :categoria = '' OR LOWER(f.categoria) = LOWER(:categoria))
             AND (:busqueda IS NULL OR :busqueda = ''
                  OR LOWER(f.titulo) LIKE LOWER(CONCAT('%', :busqueda, '%'))
                  OR LOWER(f.descripcion) LIKE LOWER(CONCAT('%', :busqueda, '%')))
           """)
    Page<Fundamento> buscarTodosConFiltros(
            @Param("categoria") String categoria,
            @Param("busqueda") String busqueda,
            Pageable pageable
    );
}