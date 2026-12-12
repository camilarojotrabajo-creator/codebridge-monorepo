package cl.codebridge.backend.service;

import cl.codebridge.backend.controller.TrazaInteraccionController.TrazaRequestDTO;
import cl.codebridge.backend.document.TrazaInteraccion;

import java.util.List;

public interface TrazaInteraccionService {

    TrazaInteraccion registrarTraza(String correoUsuario, TrazaRequestDTO request);

    List<TrazaInteraccion> listarPorUsuario(String correoUsuario);

    List<TrazaInteraccion> listarRecientesDocente();
}