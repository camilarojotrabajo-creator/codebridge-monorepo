package cl.codebridge.backend.service;

import cl.codebridge.backend.controller.TrazaInteraccionController.TrazaRequestDTO;
import cl.codebridge.backend.document.TrazaInteraccion;
import cl.codebridge.backend.repository.TrazaInteraccionRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TrazaInteraccionServiceImplTest {

    @Mock
    private TrazaInteraccionRepository trazaInteraccionRepository;

    @InjectMocks
    private TrazaInteraccionServiceImpl trazaInteraccionService;

    @Test
    void registrarTraza_cuandoDatosValidos_normalizaYGuarda() {
        TrazaRequestDTO request = new TrazaRequestDTO(
                5L,
                "lectura",
                "Leyendo fundamento JPA",
                120
        );

        when(trazaInteraccionRepository.save(any(TrazaInteraccion.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        TrazaInteraccion resultado = trazaInteraccionService.registrarTraza("  Estudiante@CodeBridge.cl ", request);

        assertEquals("estudiante@codebridge.cl", resultado.getCorreoUsuario());
        assertEquals("LECTURA", resultado.getTipoEvento());
        assertEquals(120, resultado.getSegundosDedicados());
        assertNotNull(resultado.getFechaEvento());
        verify(trazaInteraccionRepository, times(1)).save(any(TrazaInteraccion.class));
    }

    @Test
    void registrarTraza_cuandoSegundosNegativos_lanzaBadRequest400() {
        TrazaRequestDTO request = new TrazaRequestDTO(5L, "LECTURA", "Detalle", -10);

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> trazaInteraccionService.registrarTraza("estudiante@codebridge.cl", request)
        );

        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatusCode());
        verify(trazaInteraccionRepository, never()).save(any());
    }

    @Test
    void listarPorUsuario_retornaTrazasDelCorreoNormalizado() {
        TrazaInteraccion t1 = TrazaInteraccion.builder().correoUsuario("estudiante@codebridge.cl").build();
        when(trazaInteraccionRepository.findByCorreoUsuarioOrderByFechaEventoDesc("estudiante@codebridge.cl"))
                .thenReturn(List.of(t1));

        List<TrazaInteraccion> trazas = trazaInteraccionService.listarPorUsuario("ESTUDIANTE@CODEBRIDGE.CL");

        assertEquals(1, trazas.size());
        verify(trazaInteraccionRepository, times(1))
                .findByCorreoUsuarioOrderByFechaEventoDesc("estudiante@codebridge.cl");
    }
}