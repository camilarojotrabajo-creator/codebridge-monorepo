package cl.codebridge.backend.document;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Document(collection = "trazas_interaccion")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TrazaInteraccion {

    @Id
    private String id;

    @Indexed
    private String correoUsuario;

    @Indexed
    private Long fundamentoId;

    private String tipoEvento;

    private String detalle;

    private Integer segundosDedicados;

    @Builder.Default
    private LocalDateTime fechaEvento = LocalDateTime.now();
}