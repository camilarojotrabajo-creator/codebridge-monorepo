package cl.codebridge.backend.service;

import cl.codebridge.backend.dto.NotaEstudianteRequestDTO;
import cl.codebridge.backend.dto.NotaEstudianteResponseDTO;
import cl.codebridge.backend.model.Estudiante;
import cl.codebridge.backend.model.Fundamento;
import cl.codebridge.backend.model.NotaEstudiante;
import cl.codebridge.backend.model.Usuario;
import cl.codebridge.backend.repository.FundamentoRepository;
import cl.codebridge.backend.repository.InscripcionRepository;
import cl.codebridge.backend.repository.NotaEstudianteRepository;
import cl.codebridge.backend.repository.UsuarioRepository;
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
public class NotaEstudianteServiceImpl implements NotaEstudianteService {

    private final NotaEstudianteRepository notaEstudianteRepository;
    private final UsuarioRepository usuarioRepository;
    private final FundamentoRepository fundamentoRepository;
    private final InscripcionRepository inscripcionRepository;

    @Override
    public List<NotaEstudianteResponseDTO> listarMias(String correoEstudiante) {
        String correoLimpio = normalizarCorreo(correoEstudiante);
        return notaEstudianteRepository.findByEstudianteCorreoIgnoreCaseAndEliminadoFalse(correoLimpio)
                .stream()
                .map(this::mapearAResponse)
                .toList();
    }

    @Override
    public NotaEstudianteResponseDTO obtenerMiaPorId(Long id, String correoEstudiante) {
        NotaEstudiante nota = buscarNotaActiva(id);
        verificarPropietario(nota, correoEstudiante);
        return mapearAResponse(nota);
    }

    @Override
    @Transactional
    public NotaEstudianteResponseDTO crearMia(String correoEstudiante, NotaEstudianteRequestDTO request) {
        Estudiante estudiante = buscarEstudiantePorCorreo(correoEstudiante);
        Fundamento fundamento = buscarFundamentoActivo(request.fundamentoId());

        NotaEstudiante nueva = NotaEstudiante.builder()
                .titulo(request.titulo().trim())
                .contenido(request.contenido().trim())
                .comprendido(Boolean.TRUE.equals(request.comprendido()))
                .estudiante(estudiante)
                .fundamento(fundamento)
                .eliminado(false)
                .build();

        NotaEstudiante guardada = notaEstudianteRepository.save(nueva);
        actualizarAvanceInscripcion(estudiante, fundamento, guardada.getComprendido());
        return mapearAResponse(guardada);
    }

    @Override
    @Transactional
    public NotaEstudianteResponseDTO actualizarMia(Long id, String correoEstudiante, NotaEstudianteRequestDTO request) {
        NotaEstudiante nota = buscarNotaActiva(id);
        verificarPropietario(nota, correoEstudiante);

        Fundamento fundamento = buscarFundamentoActivo(request.fundamentoId());

        nota.setTitulo(request.titulo().trim());
        nota.setContenido(request.contenido().trim());
        nota.setFundamento(fundamento);
        if (request.comprendido() != null) {
            nota.setComprendido(request.comprendido());
        }

        NotaEstudiante guardada = notaEstudianteRepository.save(nota);
        actualizarAvanceInscripcion(nota.getEstudiante(), fundamento, guardada.getComprendido());
        return mapearAResponse(guardada);
    }

    @Override
    @Transactional
    public void eliminarMia(Long id, String correoEstudiante) {
        NotaEstudiante nota = buscarNotaActiva(id);
        verificarPropietario(nota, correoEstudiante);

        nota.setEliminado(true);
        nota.setFechaEliminacion(LocalDateTime.now());
        notaEstudianteRepository.save(nota);
    }

    @Override
    @Transactional
    public NotaEstudianteResponseDTO crearParaEstudiante(String correoEstudianteDestino, NotaEstudianteRequestDTO request) {
        Estudiante estudiante = buscarEstudiantePorCorreo(correoEstudianteDestino);
        Fundamento fundamento = buscarFundamentoActivo(request.fundamentoId());

        NotaEstudiante nueva = NotaEstudiante.builder()
                .titulo(request.titulo().trim())
                .contenido(request.contenido().trim())
                .comprendido(Boolean.TRUE.equals(request.comprendido()))
                .estudiante(estudiante)
                .fundamento(fundamento)
                .eliminado(false)
                .build();

        NotaEstudiante guardada = notaEstudianteRepository.save(nueva);
        actualizarAvanceInscripcion(estudiante, fundamento, guardada.getComprendido());
        return mapearAResponse(guardada);
    }

    private void actualizarAvanceInscripcion(Estudiante estudiante, Fundamento fundamento, Boolean comprendido) {
        if (!Boolean.TRUE.equals(comprendido) || fundamento.getCurso() == null || estudiante.getId() == null) {
            return;
        }
        Long cursoId = fundamento.getCurso().getId();
        if (cursoId == null) {
            return;
        }
        inscripcionRepository.findByEstudianteIdAndCursoId(estudiante.getId(), cursoId)
                .ifPresent(inscripcion -> {
                    double avanceActual = inscripcion.getPorcentajeAvance() != null ? inscripcion.getPorcentajeAvance() : 0.0;
                    double nuevoAvance = Math.min(100.0, avanceActual + 10.0);
                    inscripcion.setPorcentajeAvance(nuevoAvance);
                    inscripcionRepository.save(inscripcion);
                });
    }

    private void verificarPropietario(NotaEstudiante nota, String correoAutenticado) {
        String correoSolicitante = normalizarCorreo(correoAutenticado);
        String correoDueno = (nota.getEstudiante() != null && nota.getEstudiante().getCorreo() != null)
                ? nota.getEstudiante().getCorreo().trim().toLowerCase()
                : "";

        if (!correoDueno.equals(correoSolicitante)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "No tienes permiso para acceder o modificar un recurso de otro estudiante"
            );
        }
    }

    private NotaEstudiante buscarNotaActiva(Long id) {
        return notaEstudianteRepository.findByIdAndEliminadoFalse(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Apunte no encontrado con ID: " + id
                ));
    }

    private Estudiante buscarEstudiantePorCorreo(String correo) {
        String correoLimpio = normalizarCorreo(correo);
        Usuario usuario = usuarioRepository.findByCorreoIgnoreCase(correoLimpio)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Usuario no encontrado con correo: " + correoLimpio
                ));

        if (!(usuario instanceof Estudiante estudiante)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "El usuario indicado no corresponde a un perfil Estudiante: " + correoLimpio
            );
        }
        return estudiante;
    }

    private Fundamento buscarFundamentoActivo(Long fundamentoId) {
        Fundamento fundamento = fundamentoRepository.findById(fundamentoId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Fundamento no encontrado con ID: " + fundamentoId
                ));
        if (Boolean.TRUE.equals(fundamento.getEliminado())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "El fundamento seleccionado está eliminado"
            );
        }
        return fundamento;
    }

    private String normalizarCorreo(String correo) {
        if (correo == null || correo.isBlank()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Usuario no autenticado");
        }
        return correo.trim().toLowerCase();
    }

    private NotaEstudianteResponseDTO mapearAResponse(NotaEstudiante n) {
        Long fundamentoId = n.getFundamento() != null ? n.getFundamento().getId() : null;
        String tituloFundamento = n.getFundamento() != null ? n.getFundamento().getTitulo() : null;
        String correoEstudiante = n.getEstudiante() != null ? n.getEstudiante().getCorreo() : null;

        return new NotaEstudianteResponseDTO(
                n.getId(),
                n.getTitulo(),
                n.getContenido(),
                n.getComprendido(),
                fundamentoId,
                tituloFundamento,
                correoEstudiante,
                n.getFechaCreacion(),
                n.getFechaActualizacion()
        );
    }
}