package cl.codebridge.backend.service;

import cl.codebridge.backend.controller.TrazaInteraccionController.TrazaRequestDTO;
import cl.codebridge.backend.document.TrazaInteraccion;
import cl.codebridge.backend.repository.TrazaInteraccionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataAccessException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class TrazaInteraccionServiceImpl implements TrazaInteraccionService {

    private final TrazaInteraccionRepository trazaInteraccionRepository;

    @Override
    public TrazaInteraccion registrarTraza(String correoUsuario, TrazaRequestDTO request) {
        if (correoUsuario == null || correoUsuario.isBlank()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Usuario no autenticado");
        }
        if (request == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El cuerpo de la traza es obligatorio");
        }

        int segundos = request.segundosDedicados() != null ? request.segundosDedicados() : 0;
        if (segundos < 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Los segundos dedicados no pueden ser negativos");
        }

        String tipoEvento = (request.tipoEvento() != null && !request.tipoEvento().isBlank())
                ? request.tipoEvento().trim().toUpperCase()
                : "VISUALIZACION";

        TrazaInteraccion traza = TrazaInteraccion.builder()
                .correoUsuario(correoUsuario.trim().toLowerCase())
                .fundamentoId(request.fundamentoId())
                .tipoEvento(tipoEvento)
                .detalle(request.detalle() != null ? request.detalle().trim() : null)
                .segundosDedicados(segundos)
                .fechaEvento(LocalDateTime.now())
                .build();

        try {
            return trazaInteraccionRepository.save(traza);
        } catch (DataAccessException ex) {
            log.warn("MongoDB no disponible al registrar traza para {}: {}", correoUsuario, ex.getMessage());
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "El servicio de historial NoSQL (MongoDB) no está disponible temporalmente. El resto de la plataforma sigue operativo."
            );
        }
    }

    @Override
    public List<TrazaInteraccion> listarPorUsuario(String correoUsuario) {
        if (correoUsuario == null || correoUsuario.isBlank()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Usuario no autenticado");
        }
        try {
            return trazaInteraccionRepository.findByCorreoUsuarioOrderByFechaEventoDesc(correoUsuario.trim().toLowerCase());
        } catch (DataAccessException ex) {
            log.warn("MongoDB no disponible al consultar trazas de {}: {}", correoUsuario, ex.getMessage());
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "El servicio de historial NoSQL (MongoDB) no está disponible temporalmente."
            );
        }
    }

    @Override
    public List<TrazaInteraccion> listarRecientesDocente() {
        try {
            return trazaInteraccionRepository.findTop50ByOrderByFechaEventoDesc();
        } catch (DataAccessException ex) {
            log.warn("MongoDB no disponible al listar trazas recientes: {}", ex.getMessage());
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "El servicio de historial NoSQL (MongoDB) no está disponible temporalmente."
            );
        }
    }
}