package cl.codebridge.backend.config;

import cl.codebridge.backend.model.Fundamento;
import cl.codebridge.backend.model.Rol;
import cl.codebridge.backend.model.Usuario;
import cl.codebridge.backend.repository.FundamentoRepository;
import cl.codebridge.backend.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final FundamentoRepository fundamentoRepository;
    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (usuarioRepository.count() == 0) {
            Usuario docenteDemo = Usuario.builder()
                    .nombreCompleto("Docente CodeBridge")
                    .correo("docente@codebridge.cl")
                    .password(passwordEncoder.encode("Docente123*"))
                    .rol(Rol.DOCENTE)
                    .activo(true)
                    .build();

            Usuario estudianteDemo = Usuario.builder()
                    .nombreCompleto("Estudiante CodeBridge")
                    .correo("estudiante@codebridge.cl")
                    .password(passwordEncoder.encode("Estudiante123*"))
                    .rol(Rol.ESTUDIANTE)
                    .activo(true)
                    .build();

            usuarioRepository.saveAll(List.of(docenteDemo, estudianteDemo));
        }

        if (fundamentoRepository.count() == 0) {
            List<Fundamento> iniciales = List.of(
                    Fundamento.builder()
                            .titulo("Variables y Tipos de Datos Primitivos")
                            .descripcion("Comprende cómo se almacenan enteros, decimales, booleanos y texto en memoria.")
                            .contenidoHtml("<h3>¿Qué es una variable?</h3><p>Es un espacio reservado en memoria con un nombre y un tipo de dato definido.</p><ul><li><strong>int / long:</strong> Números enteros.</li><li><strong>boolean:</strong> Valores lógicos <code>true</code> o <code>false</code>.</li></ul>")
                            .categoria("Lógica Básica")
                            .publicado(true)
                            .build(),
                    Fundamento.builder()
                            .titulo("Estructuras Condicionales (if / else / switch)")
                            .descripcion("Toma de decisiones en el flujo de ejecución según expresiones booleanas.")
                            .contenidoHtml("<h3>Control de flujo condicional</h3><p>Permite ejecutar distintos bloques de código según se cumpla o no una condición lógica.</p><pre><code>if (nota >= 4.0) {\n    System.out.println(\"Aprobado\");\n}</code></pre>")
                            .categoria("Control de Flujo")
                            .publicado(true)
                            .build(),
                    Fundamento.builder()
                            .titulo("Introducción a Arquitectura en Capas (MVC)")
                            .descripcion("Borrador interno sobre separación entre Controller, Service y Repository.")
                            .contenidoHtml("<h3>Separación de responsabilidades</h3><p>Este recurso está en borrador y solo debe verse en el panel docente hasta ser publicado.</p>")
                            .categoria("Arquitectura")
                            .publicado(false)
                            .build()
            );
            fundamentoRepository.saveAll(iniciales);
        }
    }
}