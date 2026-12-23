package cl.codebridge.backend.service;

import cl.codebridge.backend.dto.FundamentoRequestDTO;
import cl.codebridge.backend.dto.FundamentoResponseDTO;
import cl.codebridge.backend.model.Fundamento;
import cl.codebridge.backend.repository.FundamentoRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class FundamentoServiceImplTest {

    @Mock
    private FundamentoRepository fundamentoRepository;

    @InjectMocks
    private FundamentoServiceImpl fundamentoService;

    private Fundamento fundamentoBase;

    @BeforeEach
    void setUp() {
        fundamentoBase = Fundamento.builder()
                .id(10L)
                .titulo("Patrón Repository")
                .descripcion("Abstrae acceso a datos")
                .contenidoHtml("<p>Contenido</p>")
                .categoria("Arquitectura")
                .publicado(true)
                .eliminado(false)
                .fechaCreacion(LocalDateTime.now())
                .build();
    }

    @Test
    void obtenerPorId_cuandoExiste_retornaResponse() {
        when(fundamentoRepository.findById(10L)).thenReturn(Optional.of(fundamentoBase));

        FundamentoResponseDTO dto = fundamentoService.obtenerPorId(10L);

        assertEquals(10L, dto.id());
        assertEquals("Patrón Repository", dto.titulo());
    }

    @Test
    void obtenerPorId_cuandoNoExiste_lanzaNotFound404() {
        when(fundamentoRepository.findById(99L)).thenReturn(Optional.empty());

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> fundamentoService.obtenerPorId(99L)
        );

        assertEquals(HttpStatus.NOT_FOUND, ex.getStatusCode());
    }

    @Test
    void crear_cuandoTituloNoExiste_guardaYRetornaResponse() {
        FundamentoRequestDTO request = new FundamentoRequestDTO(
                "Inyección de Dependencias",
                "Desacopla componentes",
                "<p>DI</p>",
                "Spring",
                true,
                "Como un enchufe universal: conectas distintos electrodomésticos sin recablear la casa"
        );

        when(fundamentoRepository.existsByTituloIgnoreCase("Inyección de Dependencias")).thenReturn(false);
        when(fundamentoRepository.save(any(Fundamento.class))).thenAnswer(inv -> {
            Fundamento f = inv.getArgument(0);
            f.setId(20L);
            return f;
        });

        FundamentoResponseDTO creada = fundamentoService.crear(request);

        assertEquals(20L, creada.id());
        assertEquals("Inyección de Dependencias", creada.titulo());
        verify(fundamentoRepository, times(1)).save(any(Fundamento.class));
    }

    @Test
    void eliminarYRestaurar_aplicaYRevierteBorradoLogico() {
        when(fundamentoRepository.findById(10L)).thenReturn(Optional.of(fundamentoBase));
        when(fundamentoRepository.save(any(Fundamento.class))).thenAnswer(inv -> inv.getArgument(0));

        fundamentoService.eliminar(10L);
        assertTrue(fundamentoBase.getEliminado());
        assertNotNull(fundamentoBase.getFechaEliminacion());

        FundamentoResponseDTO restaurado = fundamentoService.restaurar(10L);
        assertFalse(fundamentoBase.getEliminado());
        assertNull(fundamentoBase.getFechaEliminacion());
        assertEquals(10L, restaurado.id());
    }
}