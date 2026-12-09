package cl.codebridge.backend.repository;

import cl.codebridge.backend.document.TrazaInteraccion;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface TrazaInteraccionRepository extends MongoRepository<TrazaInteraccion, String> {
    List<TrazaInteraccion> findByCorreoUsuarioOrderByFechaEventoDesc(String correoUsuario);
    List<TrazaInteraccion> findTop50ByOrderByFechaEventoDesc();
}