package cl.codebridge.backend.repository;
import java.util.List;
import cl.codebridge.backend.model.Rol;
import cl.codebridge.backend.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {
    Optional<Usuario> findByCorreoIgnoreCase(String correo);
    boolean existsByCorreoIgnoreCase(String correo);
    List<Usuario> findByRolAndActivoTrue(Rol rol);
}