package cl.codebridge.backend.service;

import cl.codebridge.backend.dto.NotaEstudianteRequestDTO;
import cl.codebridge.backend.dto.NotaEstudianteResponseDTO;
import cl.codebridge.backend.model.Estudiante;
import cl.codebridge.backend.model.Fundamento;
import cl.codebridge.backend.model.NotaEstudiante;
import cl.codebridge.backend.repository.FundamentoRepository;
import cl.codebridge.backend.repository.InscripcionRepository;
import cl.codebridge.backend.repository.NotaEstudianteRepository;
import cl.codebridge.backend.repository.UsuarioRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class NotaEstudianteServiceImplTest {

    @Mock
    private NotaEstudianteRepository notaEstudianteRepository;

    @Mock
    private UsuarioRepository usuarioRepository;

    @Mock
    private FundamentoRepository fundamentoRepository;

    @Mock
    private InscripcionRepository inscripcionRepository;

    @InjectMocks
    private NotaEstudianteServiceImpl notaEstudianteService;

    private Estudiante dueno;
    private Fundamento fundamento;
    private NotaEstudiante notaExistente;

    @BeforeEach
    void setUp() {
        dueno = Estudiante.builder()
                .id(1L)
                .nombreCompleto("Camila Estudiante")
                .correo("estudiante1@codebridge.cl")
                .activo(true)
                .build();

        fundamento = Fundamento.builder()
                .id(10L)
                .titulo("Patrón Repository")
                .eliminado(false)
                .build();

        notaExistente = NotaEstudiante.builder()
                .id(100L)
                .titulo("Resumen JPA")
                .contenido("Separar repositorio y servicio")
                .comprendido(false)
                .estudiante(dueno)
                .fundamento(fundamento)
                .eliminado(false)
                .build();
    }

    @Test
    void obtenerMiaPorId_cuandoEsDueno_retornaNota() {
        when(notaEstudianteRepository.findByIdAndEliminadoFalse(100L))
                .thenReturn(Optional.of(notaExistente));

        NotaEstudianteResponseDTO response = notaEstudianteService.obtenerMiaPorId(100L, "estudiante1@codebridge.cl");

        assertNotNull(response);
        assertEquals(100L, response.id());
        assertEquals("Resumen JPA", response.titulo());
        assertEquals("estudiante1@codebridge.cl", response.correoEstudiante());
    }

    @Test
    void obtenerMiaPorId_cuandoNoEsDueno_lanzaForbidden403() {
        when(notaEstudianteRepository.findByIdAndEliminadoFalse(100L))
                .thenReturn(Optional.of(notaExistente));

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> notaEstudianteService.obtenerMiaPorId(100L, "otro.estudiante@codebridge.cl")
        );

        assertEquals(HttpStatus.FORBIDDEN, ex.getStatusCode());
    }

    @Test
    void crearMia_cuandoDatosValidos_guardaYRetornaResponse() {
        NotaEstudianteRequestDTO request = new NotaEstudianteRequestDTO(
                "Nueva nota",
                "Contenido de prueba",
                10L,
                false
        );

        when(usuarioRepository.findByCorreoIgnoreCase("estudiante1@codebridge.cl"))
                .thenReturn(Optional.of(dueno));
        when(fundamentoRepository.findById(10L))
                .thenReturn(Optional.of(fundamento));
        when(notaEstudianteRepository.save(any(NotaEstudiante.class)))
                .thenAnswer(invocation -> {
                    NotaEstudiante n = invocation.getArgument(0);
                    n.setId(101L);
                    return n;
                });

        NotaEstudianteResponseDTO creada = notaEstudianteService.crearMia("estudiante1@codebridge.cl", request);

        assertEquals(101L, creada.id());
        assertEquals("Nueva nota", creada.titulo());
        verify(notaEstudianteRepository, times(1)).save(any(NotaEstudiante.class));
    }

    @Test
    void listarMias_cuandoExistenNotas_retornaListaMapeada() {
        when(notaEstudianteRepository.findByEstudianteCorreoIgnoreCaseAndEliminadoFalse("estudiante1@codebridge.cl"))
                .thenReturn(List.of(notaExistente));

        List<NotaEstudianteResponseDTO> lista = notaEstudianteService.listarMias("estudiante1@codebridge.cl");

        assertEquals(1, lista.size());
        assertEquals(100L, lista.get(0).id());
        assertEquals("Resumen JPA", lista.get(0).titulo());
    }

    @Test
    void actualizarMia_cuandoEsDuenoYDatosValidos_actualizaYRetornaNota() {
        NotaEstudianteRequestDTO request = new NotaEstudianteRequestDTO(
                "Resumen JPA actualizado",
                "Contenido actualizado",
                10L,
                true
        );

        when(notaEstudianteRepository.findByIdAndEliminadoFalse(100L))
                .thenReturn(Optional.of(notaExistente));
        when(fundamentoRepository.findById(10L))
                .thenReturn(Optional.of(fundamento));
        when(notaEstudianteRepository.save(any(NotaEstudiante.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        NotaEstudianteResponseDTO actualizada = notaEstudianteService.actualizarMia(
                100L,
                "estudiante1@codebridge.cl",
                request
        );

        assertEquals("Resumen JPA actualizado", actualizada.titulo());
        assertEquals("Contenido actualizado", actualizada.contenido());
        assertTrue(actualizada.comprendido());
        verify(notaEstudianteRepository, times(1)).save(notaExistente);
    }

    @Test
    void eliminarMia_cuandoEsDueno_aplicaBorradoLogico() {
        when(notaEstudianteRepository.findByIdAndEliminadoFalse(100L))
                .thenReturn(Optional.of(notaExistente));
        when(notaEstudianteRepository.save(any(NotaEstudiante.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        notaEstudianteService.eliminarMia(100L, "estudiante1@codebridge.cl");

        assertTrue(notaExistente.getEliminado());
        assertNotNull(notaExistente.getFechaEliminacion());
        verify(notaEstudianteRepository, times(1)).save(notaExistente);
    }
}