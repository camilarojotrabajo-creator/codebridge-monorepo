package cl.codebridge.backend.service;

import cl.codebridge.backend.controller.TrazaInteraccionController.TrazaRequestDTO;
import cl.codebridge.backend.document.TrazaInteraccion;
import cl.codebridge.backend.repository.TrazaInteraccionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class TrazaInteraccionServiceImpl implements TrazaInteraccionService {

    private final TrazaInteraccionRepository trazaInteraccionRepository;

    @Override
    @Transactional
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

        return trazaInteraccionRepository.save(traza);
    }

    @Override
    public List<TrazaInteraccion> listarPorUsuario(String correoUsuario) {
        if (correoUsuario == null || correoUsuario.isBlank()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Usuario no autenticado");
        }
        return trazaInteraccionRepository.findByCorreoUsuarioOrderByFechaEventoDesc(correoUsuario.trim().toLowerCase());
    }

    @Override
    public List<TrazaInteraccion> listarRecientesDocente() {
        return trazaInteraccionRepository.findTop50ByOrderByFechaEventoDesc();
    }
}