package cl.codebridge.backend.service;

import cl.codebridge.backend.controller.TrazaInteraccionController.TrazaRequestDTO;
import cl.codebridge.backend.document.TrazaInteraccion;
import cl.codebridge.backend.repository.TrazaInteraccionRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.dao.DataAccessResourceFailureException;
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
    void registrarTraza_cuandoDatosValidos_guardaEnMongo() {
        TrazaRequestDTO request = new TrazaRequestDTO(10L, "lectura", "Completó cápsula", 120);
        when(trazaInteraccionRepository.save(any(TrazaInteraccion.class))).thenAnswer(inv -> {
            TrazaInteraccion t = inv.getArgument(0);
            t.setId("mongo-1");
            return t;
        });

        TrazaInteraccion guardada = trazaInteraccionService.registrarTraza("Estudiante1@CodeBridge.cl", request);

        assertEquals("mongo-1", guardada.getId());
        assertEquals("estudiante1@codebridge.cl", guardada.getCorreoUsuario());
        assertEquals("LECTURA", guardada.getTipoEvento());
        assertEquals(120, guardada.getSegundosDedicados());
    }

    @Test
    void registrarTraza_cuandoMongoCaido_lanzaServiceUnavailable503SinCaidaTotal() {
        TrazaRequestDTO request = new TrazaRequestDTO(10L, "VISUALIZACION", "Intento con Mongo caído", 30);
        when(trazaInteraccionRepository.save(any(TrazaInteraccion.class)))
                .thenThrow(new DataAccessResourceFailureException("Connection refused: localhost:27017"));

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> trazaInteraccionService.registrarTraza("estudiante1@codebridge.cl", request)
        );

        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, ex.getStatusCode());
        assertTrue(ex.getReason().contains("MongoDB"));
    }

    @Test
    void listarPorUsuario_cuandoUsuarioValido_retornaTrazas() {
        TrazaInteraccion t = TrazaInteraccion.builder()
                .id("m1")
                .correoUsuario("estudiante1@codebridge.cl")
                .tipoEvento("VISUALIZACION")
                .build();
        when(trazaInteraccionRepository.findByCorreoUsuarioOrderByFechaEventoDesc("estudiante1@codebridge.cl"))
                .thenReturn(List.of(t));

        List<TrazaInteraccion> resultado = trazaInteraccionService.listarPorUsuario("estudiante1@codebridge.cl");

        assertEquals(1, resultado.size());
        assertEquals("m1", resultado.get(0).getId());
    }
}